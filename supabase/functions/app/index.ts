import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  applyGameMove,
  createGame,
  hasBotActor,
  runBotTurns,
  toGameView,
  type GameState,
  type Move
} from './engine.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

function fail(code: string, status = 400): Response {
  return json({ error: code }, status);
}

function serviceClient() {
  const url = Deno.env.get('SUPABASE_URL') || '';
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function userClient(authHeader: string) {
  const url = Deno.env.get('SUPABASE_URL') || '';
  const key = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_PUBLISHABLE_KEY') || '';
  return createClient(url, key, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

interface ProfileRow {
  id: string;
  account_id: string;
  game_name: string;
  status: string;
  elo: number;
  games: number;
  wins: number;
  losses: number;
  is_admin: boolean;
}

async function getProfile(admin: ReturnType<typeof serviceClient>, userId: string): Promise<ProfileRow | null> {
  const { data } = await admin
    .from('profiles')
    .select('id, account_id, game_name, status, elo, games, wins, losses, is_admin')
    .eq('id', userId)
    .maybeSingle();
  return (data as ProfileRow | null) || null;
}

async function isMember(admin: ReturnType<typeof serviceClient>, roomId: string, userId: string): Promise<boolean> {
  const { data } = await admin
    .from('room_players')
    .select('user_id')
    .eq('room_id', roomId)
    .eq('user_id', userId)
    .maybeSingle();
  return !!data;
}

interface MemberRow {
  user_id: string;
  seat: number;
  ready: boolean;
  profiles:
    | { game_name: string; account_id: string; avatar_url?: string | null }
    | Array<{ game_name: string; account_id: string; avatar_url?: string | null }>
    | null;
}

function profileOf(member: MemberRow): { game_name: string; account_id: string; avatar_url?: string | null } {
  const raw = Array.isArray(member.profiles) ? member.profiles[0] : member.profiles;
  return raw || { game_name: '玩家', account_id: '', avatar_url: null };
}

function humanWinnerId(state: GameState): string | null {
  const winner = state.players.find((p) => p.id === state.winnerId && !p.isBot);
  return winner ? winner.id : null;
}

async function finalizeGame(
  admin: ReturnType<typeof serviceClient>,
  gameId: string,
  roomId: string,
  state: GameState
): Promise<void> {
  if (!state.winnerId) return;
  const players = state.players.filter((p) => !p.isBot).sort((a, b) => a.placement! - b.placement!);
  const { data: profileRows } = await admin
    .from('profiles')
    .select('id, elo, games, wins, losses')
    .in('id', players.map((p) => p.id));
  const profiles = new Map<string, { id: string; elo: number; games: number; wins: number; losses: number }>();
  for (const row of profileRows || []) profiles.set(row.id, row as { id: string; elo: number; games: number; wins: number; losses: number });

  const n = players.length;
  const updates: Array<PromiseLike<unknown>> = [];
  const matchRows: Array<Record<string, unknown>> = [];
  const K = 32;

  for (const player of players) {
    const me = profiles.get(player.id);
    if (!me) continue;
    let actualSum = 0;
    let expectedSum = 0;
    for (const other of players) {
      if (other.id === player.id) continue;
      const opp = profiles.get(other.id);
      if (!opp) continue;
      const expected = 1 / (1 + Math.pow(10, (opp.elo - me.elo) / 400));
      const actual = player.placement! < other.placement! ? 1 : 0;
      expectedSum += expected;
      actualSum += actual;
    }
    const delta = n > 1 ? Math.round((K * (actualSum - expectedSum)) / (n - 1)) : 0;
    const after = Math.max(100, me.elo + delta);
    updates.push(
      admin.from('profiles').update({
        elo: after,
        games: me.games + 1,
        wins: me.wins + (player.placement === 1 ? 1 : 0),
        losses: me.losses + (player.placement === 1 ? 0 : 1)
      }).eq('id', player.id)
    );
    matchRows.push({
      room_id: roomId,
      game_id: gameId,
      user_id: player.id,
      placement: player.placement,
      player_count: n,
      elo_before: me.elo,
      elo_delta: after - me.elo,
      elo_after: after
    });
  }

  updates.push(admin.from('matches').insert(matchRows));
  updates.push(admin.from('rooms').update({
    status: 'finished',
    finished_at: new Date().toISOString()
  }).eq('id', roomId));
  await Promise.all(updates);

  const achievementRows: Array<{ user_id: string; achievement_id: string }> = [];
  for (const player of players) {
    const earned = new Set<string>(['chuchu']);
    for (const id of (Array.isArray(player.achievements) ? player.achievements : [])) earned.add(id);
    for (const id of earned) achievementRows.push({ user_id: player.id, achievement_id: id });
  }
  if (achievementRows.length) {
    try {
      const { error } = await admin
        .from('player_achievements')
        .upsert(achievementRows, { onConflict: 'user_id,achievement_id', ignoreDuplicates: true });
      if (error) console.error('achievement upsert failed', error);
    } catch (err) {
      console.error('achievement upsert failed', err);
    }
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return fail('METHOD_NOT_ALLOWED', 405);

  const authHeader = req.headers.get('Authorization') || '';
  if (!authHeader) return fail('UNAUTHORIZED', 401);

  const caller = userClient(authHeader);
  const { data: userData, error: userError } = await caller.auth.getUser();
  const user = userData?.user;
  if (userError || !user) return fail('UNAUTHORIZED', 401);

  const admin = serviceClient();
  const profile = await getProfile(admin, user.id);
  if (!profile) return fail('PROFILE_NOT_FOUND', 403);
  if (profile.status !== 'approved') return fail('ACCOUNT_NOT_APPROVED', 403);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail('INVALID_JSON');
  }

  const action = String(body.action || '');

  if (action === 'start') {
    const roomId = String(body.roomId || '');
    const { data: room } = await admin.from('rooms').select('*').eq('id', roomId).maybeSingle();
    if (!room) return fail('ROOM_NOT_FOUND', 404);
    if (room.host_id !== user.id) return fail('HOST_ONLY', 403);
    if (room.status !== 'waiting') return fail('ROOM_NOT_WAITING');

    const { data: memberRows } = await admin
      .from('room_players')
      .select('user_id, seat, ready, profiles!room_players_user_id_fkey(game_name, account_id, avatar_url)')
      .eq('room_id', roomId)
      .order('seat');
    const members = (memberRows || []) as unknown as MemberRow[];
    const { data: botRows } = await admin
      .from('room_bots')
      .select('seat, name')
      .eq('room_id', roomId)
      .order('seat');
    const bots = (botRows || []) as Array<{ seat: number; name: string }>;
    const totalCount = members.length + bots.length;
    if (totalCount < 2 || totalCount > 8) return fail('INVALID_PLAYER_COUNT');
    if (!members.length || members.some((m) => !m.ready)) return fail('NOT_ALL_READY');

    const naturalEvents = body.naturalEvents === true || body.naturalEvents === 'true';
    const chanceRaw = Number(body.eventChance);
    const eventChance = Number.isFinite(chanceRaw) ? Math.min(1, Math.max(0, chanceRaw)) : 0.03;
    const truce = body.truce === true || body.truce === 'true';
    const truceRoundsRaw = Number(body.truceRounds);
    const truceRounds = Number.isFinite(truceRoundsRaw) ? Math.min(9, Math.max(1, Math.round(truceRoundsRaw))) : 1;
    const seats: Array<{ seat: number; member: { id: string; accountId: string; name: string; isBot: boolean; avatarUrl: string | null } }> = [];
    for (const m of members) {
      const p = profileOf(m);
      seats.push({ seat: m.seat, member: { id: m.user_id, accountId: p.account_id, name: p.game_name, isBot: false, avatarUrl: p.avatar_url || null } });
    }
    for (const b of bots) {
      seats.push({ seat: b.seat, member: { id: 'bot-' + b.seat, accountId: 'bot', name: b.name, isBot: true, avatarUrl: null } });
    }
    seats.sort((a, b) => a.seat - b.seat);
    const state = createGame(seats.map((s) => s.member), { naturalEvents, eventChance, truce, truceRounds });
    runBotTurns(state);

    const { data: game, error: gameError } = await admin
      .from('games')
      .insert({
        room_id: roomId,
        state,
        deadline: state.deadline,
        version: 1
      })
      .select('id')
      .single();
    if (gameError || !game) return fail('GAME_CREATE_FAILED', 500);

    const { error: roomError } = await admin
      .from('rooms')
      .update({
        status: 'playing',
        current_game_id: game.id,
        started_at: new Date().toISOString()
      })
      .eq('id', roomId)
      .eq('status', 'waiting');
    if (roomError) {
      await admin.from('games').delete().eq('id', game.id);
      return fail('ROOM_START_FAILED', 500);
    }

    return json({ gameId: game.id });
  }

  if (action === 'view') {
    const gameId = String(body.gameId || '');
    const { data: game } = await admin
      .from('games')
      .select('id, room_id, state, version, status')
      .eq('id', gameId)
      .maybeSingle();
    if (!game) return fail('GAME_NOT_FOUND', 404);
    let state = game.state as GameState;
    let version = game.version as number;
    let status = game.status as string;
    if (status === 'active' && hasBotActor(state)) {
      const acted = runBotTurns(state);
      if (acted) {
        const nextStatus = state.phase === 'over' ? 'finished' : 'active';
        const { data: updated } = await admin
          .from('games')
          .update({
            state,
            version: version + 1,
            status: nextStatus,
            winner_id: humanWinnerId(state),
            deadline: state.deadline,
            updated_at: new Date().toISOString()
          })
          .eq('id', gameId)
          .eq('version', version)
          .eq('status', 'active')
          .select('id')
          .maybeSingle();
        if (updated) {
          version += 1;
          status = nextStatus;
          if (nextStatus === 'finished') {
            await admin.from('rooms').update({
              status: 'finished',
              finished_at: new Date().toISOString()
            }).eq('id', game.room_id).eq('status', 'playing');
            try {
              await finalizeGame(admin, gameId, game.room_id, state);
            } catch (err) {
              console.error('finalize failed', err);
            }
          }
        } else {
          const { data: fresh } = await admin
            .from('games')
            .select('id, room_id, state, version, status')
            .eq('id', gameId)
            .maybeSingle();
          if (fresh) {
            state = fresh.state as GameState;
            version = fresh.version as number;
            status = fresh.status as string;
          }
        }
      }
    }
    return json({
      game: toGameView(state, gameId, version, status, game.room_id, user.id),
      serverNow: Date.now()
    });
  }

  if (action === 'move') {
    const gameId = String(body.gameId || '');
    const move = body.move as Move;
    if (!move || typeof move !== 'object') return fail('INVALID_MOVE');

    const { data: game } = await admin
      .from('games')
      .select('id, room_id, state, version, status')
      .eq('id', gameId)
      .maybeSingle();
    if (!game) return fail('GAME_NOT_FOUND', 404);
    if (game.status !== 'active') return fail('GAME_FINISHED');
    if (!(await isMember(admin, game.room_id, user.id))) return fail('NOT_IN_GAME', 403);

    let next: GameState;
    try {
      next = applyGameMove(game.state as GameState, user.id, move);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'INVALID_MOVE';
      return fail(code, 409);
    }
    runBotTurns(next);

    const nextStatus = next.phase === 'over' ? 'finished' : 'active';
    const { data: updated, error: updateError } = await admin
      .from('games')
      .update({
        state: next,
        version: game.version + 1,
        status: nextStatus,
        winner_id: humanWinnerId(next),
        deadline: next.deadline,
        updated_at: new Date().toISOString()
      })
      .eq('id', gameId)
      .eq('version', game.version)
      .eq('status', 'active')
      .select('id')
      .maybeSingle();
    if (updateError) return fail('MOVE_WRITE_FAILED', 500);
    if (!updated) return fail('VERSION_CONFLICT', 409);

    if (next.phase === 'over') {
      await admin.from('rooms').update({
        status: 'finished',
        finished_at: new Date().toISOString()
      }).eq('id', game.room_id).eq('status', 'playing');
      try {
        await finalizeGame(admin, gameId, game.room_id, next);
      } catch (err) {
        console.error('finalize failed', err);
      }
    }

    return json({
      game: toGameView(next, gameId, game.version + 1, nextStatus, game.room_id, user.id),
      serverNow: Date.now()
    });
  }

  return fail('UNKNOWN_ACTION');
});
