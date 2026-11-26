export const MAX_HP = 6;
export const MAX_SATIETY = 6;
export const HAND_LIMIT = 6;
export const TURN_MS = 15000;

export type CardId = 'sha' | 'shan' | 'fang';

export interface Card {
  uid: string;
  id: CardId;
  name: string;
  type: 'basic';
  suit: '♠' | '♥' | '♣' | '♦';
  rankLabel: string;
  point: number;
}

export interface Player {
  id: string;
  accountId: string;
  name: string;
  seat: number;
  hp: number;
  satiety: number;
  hand: Card[];
  alive: boolean;
  drawsUsed: number;
  duelsUsed: number;
  dueled: number[];
  placement: number | null;
}

export interface Duel {
  lead: number;
  follow: number;
  attack: Card;
  reply: Card | null;
}

export interface Pending {
  type: 'respond' | 'discard';
  player: number;
}

export interface GameLog {
  at: string;
  text: string;
}

export interface GameState {
  mode: 'basic';
  players: Player[];
  deck: Card[];
  discard: Card[];
  turn: number;
  round: number;
  phase: 'play' | 'respond' | 'discard' | 'over';
  duel: Duel | null;
  pending: Pending | null;
  deadline: string | null;
  log: GameLog[];
  winnerId: string | null;
  startedAt: string;
}

export interface Move {
  type: 'heal' | 'draw' | 'duel' | 'respond' | 'discard' | 'end' | 'timeout';
  cardUid?: string;
  cardUids?: string[];
  targetSeat?: number;
}

const RANKS = [
  ['A', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7],
  ['8', 8], ['9', 9], ['10', 10], ['J', 11], ['Q', 12], ['K', 13]
] as const;

const SUITS: Array<['♠' | '♥' | '♣' | '♦', CardId, string]> = [
  ['♠', 'sha', '杀'],
  ['♥', 'shan', '闪'],
  ['♣', 'sha', '杀'],
  ['♦', 'fang', '防']
];

export function damageForPoint(point: number): number {
  if (point <= 5) return 1;
  if (point <= 10) return 2;
  return 3;
}

function nowIso(): string {
  return new Date().toISOString();
}

function deadlineIso(): string {
  return new Date(Date.now() + TURN_MS).toISOString();
}

function shuffle<T>(input: T[]): T[] {
  const list = input.slice();
  const random = new Uint32Array(1);
  for (let i = list.length - 1; i > 0; i -= 1) {
    crypto.getRandomValues(random);
    const j = random[0] % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function buildDeck(): Card[] {
  const cards: Card[] = [];
  for (const [suit, id, name] of SUITS) {
    for (const [rankLabel, point] of RANKS) {
      cards.push({
        uid: `${suit}-${rankLabel}-${id}`,
        id,
        name,
        type: 'basic',
        suit,
        rankLabel,
        point
      });
    }
  }
  return shuffle(cards);
}

function log(state: GameState, text: string): void {
  state.log.push({ at: nowIso(), text });
  if (state.log.length > 160) state.log.shift();
}

function playerAt(state: GameState, seat: number): Player | undefined {
  return state.players.find((p) => p.seat === seat);
}

function playerById(state: GameState, id: string): Player | undefined {
  return state.players.find((p) => p.id === id);
}

function aliveCount(state: GameState): number {
  return state.players.filter((p) => p.alive).length;
}

function drawCards(state: GameState, player: Player, count: number): number {
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    if (!state.deck.length) {
      if (!state.discard.length) break;
      state.deck = shuffle(state.discard);
      state.discard = [];
      log(state, '基本牌弃牌洗回牌堆。');
    }
    const card = state.deck.pop();
    if (!card) break;
    player.hand.push(card);
    drawn += 1;
  }
  return drawn;
}

function takeCard(player: Player, uid: string): Card | null {
  const index = player.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return null;
  return player.hand.splice(index, 1)[0] || null;
}

function nextAliveSeat(state: GameState, from: number): number {
  const total = state.players.length;
  for (let step = 1; step <= total; step += 1) {
    const seat = (from + step) % total;
    const p = playerAt(state, seat);
    if (p && p.alive) return seat;
  }
  return from;
}

function finishGame(state: GameState): void {
  const alive = state.players.filter((p) => p.alive);
  if (alive.length > 1) return;
  const winner = alive[0] || null;
  if (winner) winner.placement = 1;
  state.phase = 'over';
  state.deadline = null;
  state.duel = null;
  state.pending = null;
  state.winnerId = winner ? winner.id : null;
  log(state, winner ? `${winner.name} 成为最后的存活者。` : '对局结束。');
}

function eliminate(state: GameState, player: Player): void {
  if (!player.alive) return;
  player.alive = false;
  player.hp = 0;
  const remaining = state.players.filter((p) => p.alive).length;
  player.placement = remaining + 1;
  log(state, `${player.name} 被淘汰，获得第 ${player.placement} 名。`);
  finishGame(state);
}

function beginTurn(state: GameState, seat: number): void {
  if (state.phase === 'over') return;
  const player = playerAt(state, seat);
  if (!player || !player.alive) {
    beginTurn(state, nextAliveSeat(state, seat));
    return;
  }
  if (state.turn >= 0 && seat <= state.turn && state.round > 0 && state.players.some((p) => p.alive)) {
    state.round += 1;
  }
  state.turn = seat;
  state.phase = 'play';
  state.duel = null;
  state.pending = null;
  player.drawsUsed = 0;
  player.duelsUsed = 0;
  player.dueled = [];
  const before = player.satiety;
  player.satiety = Math.min(MAX_SATIETY, player.satiety + 2);
  const gain = player.satiety - before;
  const drawn = drawCards(state, player, 2);
  state.deadline = deadlineIso();
  log(state, `—— 第 ${state.round} 轮 · ${player.name} 的回合 ——`);
  if (gain > 0) log(state, `${player.name} 回复 ${gain} 点饱食度。`);
  log(state, `${player.name} 摸了 ${drawn} 张基本牌。`);
}

function advanceTurn(state: GameState): void {
  if (state.phase === 'over') return;
  if (aliveCount(state) <= 1) {
    finishGame(state);
    return;
  }
  beginTurn(state, nextAliveSeat(state, state.turn));
}

function enterDiscard(state: GameState): void {
  const player = playerAt(state, state.turn);
  if (!player) return;
  state.phase = 'discard';
  state.pending = { type: 'discard', player: player.seat };
  state.deadline = deadlineIso();
  log(state, `${player.name} 需要在弃牌阶段弃置 ${player.hand.length - HAND_LIMIT} 张牌。`);
}

function endPlay(state: GameState): void {
  const player = playerAt(state, state.turn);
  if (!player) return;
  if (player.hand.length > HAND_LIMIT) {
    enterDiscard(state);
    return;
  }
  advanceTurn(state);
}

function applyDamage(state: GameState, target: Player, amount: number, sourceLabel: string): void {
  target.hp = Math.max(0, target.hp - amount);
  log(state, `${target.name} 受到 ${amount} 点伤害（${sourceLabel}），剩余 ${target.hp} 点血量。`);
  if (target.hp <= 0) eliminate(state, target);
}

function assertTurn(state: GameState, userId: string): Player {
  const player = playerById(state, userId);
  if (!player) throw new Error('NOT_IN_GAME');
  if (!player.alive) throw new Error('PLAYER_DEAD');
  if (state.phase === 'over') throw new Error('GAME_OVER');
  if (state.turn !== player.seat) throw new Error('NOT_YOUR_TURN');
  if (state.phase === 'discard') throw new Error('DISCARD_REQUIRED');
  if (state.phase !== 'play') throw new Error('NOT_PLAY_PHASE');
  return player;
}

function actionAllowed(state: GameState, userId: string): Player {
  const player = playerById(state, userId);
  if (!player) throw new Error('NOT_IN_GAME');
  if (state.phase === 'over') throw new Error('GAME_OVER');
  if (state.phase === 'respond') {
    if (!state.pending || state.pending.player !== player.seat) throw new Error('NOT_YOUR_RESPONSE');
    return player;
  }
  if (state.phase === 'discard') {
    if (!state.pending || state.pending.player !== player.seat) throw new Error('NOT_YOUR_DISCARD');
    return player;
  }
  return assertTurn(state, userId);
}

function resolveDuelDecline(state: GameState, move: Move): void {
  const duel = state.duel;
  if (!duel) return;
  const target = playerAt(state, duel.follow);
  const attacker = playerAt(state, duel.lead);
  if (!target || !attacker) {
    state.duel = null;
    state.phase = 'play';
    state.pending = null;
    state.deadline = deadlineIso();
    return;
  }

  if (move.type === 'timeout') {
    log(state, `${target.name} 超时，未能接牌。`);
  } else {
    log(state, `${target.name} 放弃接牌。`);
  }
  const amount = damageForPoint(duel.attack.point);
  state.duel = null;
  state.pending = null;
  applyDamage(state, target, amount, `【杀】${duel.attack.point} 点`);
  if (state.phase === 'over') return;
  state.phase = 'play';
  state.deadline = deadlineIso();
}

function applyMove(state: GameState, userId: string, move: Move): GameState {
  if (!move || typeof move.type !== 'string') throw new Error('INVALID_MOVE');

  if (move.type === 'timeout') {
    if (!state.deadline || Date.now() < new Date(state.deadline).getTime() - 300) {
      throw new Error('TIMER_NOT_EXPIRED');
    }
    if (state.phase === 'play') {
      const player = playerAt(state, state.turn);
      if (player && player.hand.length > HAND_LIMIT) {
        const excess = player.hand.length - HAND_LIMIT;
        const sorted = player.hand.slice().sort((a, b) => a.point - b.point);
        const removed = sorted.slice(0, excess);
        player.hand = player.hand.filter((c) => !removed.some((r) => r.uid === c.uid));
        state.discard.push(...removed);
        log(state, `${player.name} 超时，自动弃置了 ${excess} 张牌。`);
      } else if (player) {
        log(state, `${player.name} 超时，行动阶段结束。`);
      }
      if (state.phase !== 'over') endPlay(state);
      return state;
    }
    if (state.phase === 'respond') {
      resolveDuelDecline(state, move);
      return state;
    }
    if (state.phase === 'discard') {
      const player = playerAt(state, state.turn);
      if (player) {
        const excess = Math.max(0, player.hand.length - HAND_LIMIT);
        const sorted = player.hand.slice().sort((a, b) => a.point - b.point);
        const removed = sorted.slice(0, excess);
        player.hand = player.hand.filter((c) => !removed.some((r) => r.uid === c.uid));
        state.discard.push(...removed);
        log(state, `${player.name} 超时，自动弃置 ${excess} 张牌。`);
      }
      state.pending = null;
      state.phase = 'play';
      advanceTurn(state);
      return state;
    }
    throw new Error('NOTHING_TO_TIMEOUT');
  }

  const actor = actionAllowed(state, userId);

  if (move.type === 'respond') {
    if (state.phase !== 'respond' || !state.duel) throw new Error('NOT_RESPONDING');
    const duel = state.duel;
    if (!move.cardUid) {
      resolveDuelDecline(state, move);
      return state;
    }
    const card = takeCard(actor, move.cardUid);
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.id !== 'shan' && card.id !== 'fang') throw new Error('WRONG_RESPONSE_CARD');
    if (card.point <= duel.attack.point) throw new Error('POINT_TOO_LOW');
    state.discard.push(card);
    state.duel = { ...duel, reply: card };
    log(state, `${actor.name} 打出【${card.name}】${card.point} 点，抵消了这次拼点伤害。`);
    state.duel = null;
    state.pending = null;
    state.phase = 'play';
    state.deadline = deadlineIso();
    return state;
  }

  if (move.type === 'discard') {
    if (state.phase !== 'discard') throw new Error('NOT_DISCARD_PHASE');
    const excess = actor.hand.length - HAND_LIMIT;
    const uids = Array.isArray(move.cardUids) ? [...new Set(move.cardUids)] : [];
    if (excess <= 0) throw new Error('NO_DISCARD_NEEDED');
    if (uids.length !== excess) throw new Error('WRONG_DISCARD_COUNT');
    const cards: Card[] = [];
    for (const uid of uids) {
      const card = takeCard(actor, uid);
      if (!card) throw new Error('CARD_NOT_FOUND');
      cards.push(card);
    }
    state.discard.push(...cards);
    log(state, `${actor.name} 弃置了 ${cards.length} 张牌。`);
    state.pending = null;
    state.phase = 'play';
    advanceTurn(state);
    return state;
  }

  if (move.type === 'end') {
    log(state, `${actor.name} 结束了行动阶段。`);
    endPlay(state);
    return state;
  }

  if (move.type === 'heal') {
    if (actor.satiety < 1) throw new Error('NO_SATIETY');
    if (actor.hp >= MAX_HP) throw new Error('HP_FULL');
    actor.satiety -= 1;
    actor.hp = Math.min(MAX_HP, actor.hp + 1);
    log(state, `${actor.name} 消耗 1 点饱食度，回复 1 点血量。`);
    state.deadline = deadlineIso();
    return state;
  }

  if (move.type === 'draw') {
    if (actor.satiety < 1) throw new Error('NO_SATIETY');
    if (actor.drawsUsed >= 2) throw new Error('DRAW_LIMIT');
    actor.satiety -= 1;
    actor.drawsUsed += 1;
    const count = drawCards(state, actor, 2);
    log(state, `${actor.name} 消耗 1 点饱食度，摸了 ${count} 张基本牌（本回合第 ${actor.drawsUsed}/2 次）。`);
    state.deadline = deadlineIso();
    return state;
  }

  if (move.type === 'duel') {
    if (typeof move.targetSeat !== 'number') throw new Error('TARGET_REQUIRED');
    if (actor.duelsUsed >= 3) throw new Error('DUEL_LIMIT');
    if (actor.dueled.includes(move.targetSeat)) throw new Error('TARGET_ALREADY_DUELED');
    const target = playerAt(state, move.targetSeat);
    if (!target || !target.alive) throw new Error('TARGET_INVALID');
    if (target.seat === actor.seat) throw new Error('TARGET_INVALID');
    const card = takeCard(actor, move.cardUid || '');
    if (!card) throw new Error('CARD_NOT_FOUND');
    if (card.id !== 'sha') throw new Error('NOT_SHA');
    state.discard.push(card);
    actor.dueled.push(target.seat);
    actor.duelsUsed += 1;
    state.duel = { lead: actor.seat, follow: target.seat, attack: card, reply: null };
    state.phase = 'respond';
    state.pending = { type: 'respond', player: target.seat };
    state.deadline = deadlineIso();
    log(state, `${actor.name} 对 ${target.name} 发起拼点，打出【杀】${card.point} 点。`);
    log(state, `${target.name} 正在决定是否接牌。`);
    return state;
  }

  throw new Error('UNKNOWN_MOVE');
}

export function createGame(
  members: Array<{ id: string; accountId: string; name: string }>
): GameState {
  if (members.length < 2 || members.length > 8) throw new Error('INVALID_PLAYER_COUNT');
  const state: GameState = {
    mode: 'basic',
    players: members.map((m, index) => ({
      id: m.id,
      accountId: m.accountId,
      name: m.name,
      seat: index,
      hp: MAX_HP,
      satiety: MAX_SATIETY,
      hand: [],
      alive: true,
      drawsUsed: 0,
      duelsUsed: 0,
      dueled: [],
      placement: null
    })),
    deck: buildDeck(),
    discard: [],
    turn: -1,
    round: 1,
    phase: 'play',
    duel: null,
    pending: null,
    deadline: null,
    log: [],
    winnerId: null,
    startedAt: nowIso()
  };
  for (const player of state.players) drawCards(state, player, 4);
  log(state, `${members.length} 人基础牌乱斗开局：6 点血量、6 点饱食度、4 张起始手牌。`);
  beginTurn(state, 0);
  return state;
}

export function applyGameMove(state: GameState, userId: string, move: Move): GameState {
  return applyMove(state, userId, move);
}

export interface PublicCard {
  uid: string;
  id: CardId;
  name: string;
  suit: string;
  rankLabel: string;
  point: number;
}

export interface PublicPlayer {
  id: string;
  name: string;
  seat: number;
  hp: number;
  satiety: number;
  handCount: number;
  alive: boolean;
  isTurn: boolean;
  drawsUsed: number;
  duelsUsed: number;
  placement: number | null;
}

export interface GameView {
  id: string;
  version: number;
  status: string;
  roomId: string;
  phase: string;
  turn: number;
  round: number;
  deadline: string | null;
  players: PublicPlayer[];
  you: { id: string; seat: number; hand: PublicCard[]; canAct: boolean };
  duel: { lead: number; follow: number; attack: PublicCard; reply: PublicCard | null } | null;
  pending: { type: 'respond' | 'discard'; player: number } | null;
  deckCount: number;
  discardCount: number;
  log: GameLog[];
  winnerId: string | null;
}

function publicCard(card: Card): PublicCard {
  return {
    uid: card.uid,
    id: card.id,
    name: card.name,
    suit: card.suit,
    rankLabel: card.rankLabel,
    point: card.point
  };
}

export function toGameView(
  state: GameState,
  gameId: string,
  version: number,
  status: string,
  roomId: string,
  viewerId: string
): GameView {
  const viewer = playerById(state, viewerId);
  const canAct = !!viewer && viewer.alive && state.phase !== 'over' && (
    (state.phase === 'play' && state.turn === viewer.seat) ||
    (state.pending !== null && state.pending.player === viewer.seat)
  );
  return {
    id: gameId,
    version,
    status,
    roomId,
    phase: state.phase,
    turn: state.turn,
    round: state.round,
    deadline: state.deadline,
    players: state.players.map((p) => ({
      id: p.id,
      name: p.name,
      seat: p.seat,
      hp: p.hp,
      satiety: p.satiety,
      handCount: p.hand.length,
      alive: p.alive,
      isTurn: state.turn === p.seat && state.phase !== 'over',
      drawsUsed: p.drawsUsed,
      duelsUsed: p.duelsUsed,
      placement: p.placement
    })),
    you: {
      id: viewerId,
      seat: viewer ? viewer.seat : -1,
      hand: viewer ? viewer.hand.map(publicCard) : [],
      canAct
    },
    duel: state.duel ? {
      lead: state.duel.lead,
      follow: state.duel.follow,
      attack: publicCard(state.duel.attack),
      reply: state.duel.reply ? publicCard(state.duel.reply) : null
    } : null,
    pending: state.pending ? { type: state.pending.type, player: state.pending.player } : null,
    deckCount: state.deck.length,
    discardCount: state.discard.length,
    log: state.log.slice(-80),
    winnerId: state.winnerId
  };
}
