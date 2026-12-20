-- 融合杀 · Supabase schema
-- 在 Supabase Dashboard → SQL Editor 中整段执行。
-- 前置：Authentication → Providers → Email 开启；关闭 Confirm email（否则注册后没有会话）。

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 账号资料
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  account_id text not null unique check (account_id ~ '^[A-Za-z0-9_]{3,20}$'),
  game_name text not null check (char_length(game_name) between 1 and 12),
  bio text not null default '' check (char_length(bio) <= 200),
  avatar_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_admin boolean not null default false,
  elo integer not null default 1000,
  games integer not null default 0,
  wins integer not null default 0,
  losses integer not null default 0,
  pinned_achievements text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_approved()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_account text := coalesce(new.raw_user_meta_data ->> 'account_id', '');
  v_name text := coalesce(nullif(new.raw_user_meta_data ->> 'game_name', ''), '');
begin
  if v_account !~ '^[A-Za-z0-9_]{3,20}$' then
    v_account := split_part(coalesce(new.email, ''), '@', 1);
  end if;
  if v_account !~ '^[A-Za-z0-9_]{3,20}$' then
    raise exception 'INVALID_ACCOUNT_ID';
  end if;
  if v_name = '' then
    v_name := v_account;
  end if;
  insert into public.profiles (id, account_id, game_name, status)
  values (new.id, v_account, left(v_name, 12), 'pending');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- 成就（只由 Edge Function / service role 写入）
-- ------------------------------------------------------------
create table if not exists public.player_achievements (
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id text not null check (achievement_id in ('chuchu', 'chaoyue', 'yimiao', 'heidong', 'diyu', 'nianzhang')),
  achieved_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

alter table public.player_achievements enable row level security;

drop policy if exists "player_achievements read" on public.player_achievements;
create policy "player_achievements read"
  on public.player_achievements for select to authenticated
  using (public.is_approved());

grant select on public.player_achievements to authenticated;
grant all on public.player_achievements to service_role;

-- 普通用户只能改游戏名、简介、头像与展示成就；审核状态、管理员、ELO、战绩不可自改。
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at := now();
  if auth.uid() is null then
    return new;
  end if;
  if auth.uid() = old.id and not public.is_admin() then
    new.account_id := old.account_id;
    new.status := old.status;
    new.is_admin := old.is_admin;
    new.elo := old.elo;
    new.games := old.games;
    new.wins := old.wins;
    new.losses := old.losses;
    new.created_at := old.created_at;
    new.pinned_achievements := coalesce(new.pinned_achievements, old.pinned_achievements, '{}'::text[]);
    if cardinality(new.pinned_achievements) > 6 then
      raise exception 'PINNED_LIMIT';
    end if;
    if (select count(distinct x) from unnest(new.pinned_achievements) x) <> cardinality(new.pinned_achievements) then
      raise exception 'PINNED_DUPLICATE';
    end if;
    if exists (
      select 1 from unnest(new.pinned_achievements) x
      where not exists (
        select 1 from public.player_achievements pa
        where pa.user_id = old.id and pa.achievement_id = x
      )
    ) then
      raise exception 'ACHIEVEMENT_NOT_OWNED';
    end if;
  elsif auth.uid() <> old.id and not public.is_admin() then
    raise exception 'PROFILE_UPDATE_FORBIDDEN';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_fields on public.profiles;
create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

alter table public.profiles enable row level security;

drop policy if exists "profiles read approved or own" on public.profiles;
create policy "profiles read approved or own"
  on public.profiles for select to authenticated
  using (status = 'approved' or id = auth.uid() or public.is_admin());

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- 公开排行榜只暴露展示字段；不暴露账户 ID、简介、审核状态。
create or replace view public.leaderboard as
  select id, game_name, avatar_url, elo, games, wins, pinned_achievements
  from public.profiles
  where status = 'approved'
  order by elo desc, wins desc, games asc;

grant select on public.leaderboard to anon, authenticated;

-- ------------------------------------------------------------
-- 房间
-- ------------------------------------------------------------
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text check (name is null or char_length(name) <= 24),
  host_id uuid not null references public.profiles(id) on delete cascade,
  max_players integer not null default 4 check (max_players between 2 and 8),
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  current_game_id uuid,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create table if not exists public.room_players (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  seat integer not null check (seat between 0 and 7),
  ready boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id),
  unique (room_id, seat)
);

-- 房主放入的人机，开局后由服务端驱动
create table if not exists public.room_bots (
  room_id uuid not null references public.rooms(id) on delete cascade,
  seat integer not null check (seat between 0 and 7),
  name text not null check (char_length(name) between 1 and 12),
  created_at timestamptz not null default now(),
  primary key (room_id, seat)
);

create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  room_id uuid references public.rooms(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  account_id text not null default '',
  game_name text not null default '',
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_room_time on public.chat_messages (room_id, created_at desc);
create index if not exists idx_room_players_room on public.room_players (room_id);
create index if not exists idx_room_bots_room on public.room_bots (room_id);
create index if not exists idx_rooms_status_time on public.rooms (status, created_at desc);

create or replace function public.fill_chat_identity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.profiles;
begin
  select * into me from public.profiles
  where id = auth.uid() and status = 'approved';
  if not found then
    raise exception 'CHAT_NOT_ALLOWED';
  end if;
  new.user_id := me.id;
  new.account_id := me.account_id;
  new.game_name := me.game_name;
  new.body := left(trim(new.body), 300);
  if new.body = '' then
    raise exception 'CHAT_EMPTY';
  end if;
  return new;
end;
$$;

drop trigger if exists chat_fill_identity on public.chat_messages;
create trigger chat_fill_identity
  before insert on public.chat_messages
  for each row execute function public.fill_chat_identity();

alter table public.rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.room_bots enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "rooms read" on public.rooms;
create policy "rooms read"
  on public.rooms for select to authenticated
  using (public.is_approved());

drop policy if exists "room_players read" on public.room_players;
create policy "room_players read"
  on public.room_players for select to authenticated
  using (public.is_approved());

drop policy if exists "room_bots read" on public.room_bots;
create policy "room_bots read"
  on public.room_bots for select to authenticated
  using (public.is_approved());

drop policy if exists "chat read" on public.chat_messages;
create policy "chat read"
  on public.chat_messages for select to authenticated
  using (
    public.is_approved()
    and (
      room_id is null
      or exists (
        select 1 from public.room_players rp
        where rp.room_id = chat_messages.room_id and rp.user_id = auth.uid()
      )
    )
  );

drop policy if exists "chat insert" on public.chat_messages;
create policy "chat insert"
  on public.chat_messages for insert to authenticated
  with check (
    public.is_approved()
    and user_id = auth.uid()
    and char_length(body) between 1 and 300
    and (
      room_id is null
      or exists (
        select 1 from public.room_players rp
        where rp.room_id = chat_messages.room_id and rp.user_id = auth.uid()
      )
    )
  );

-- ------------------------------------------------------------
-- 对局与战绩（只由 Edge Function / service role 写入）
-- ------------------------------------------------------------
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'finished')),
  state jsonb not null,
  version integer not null default 1,
  winner_id uuid references public.profiles(id) on delete set null,
  deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  placement integer not null,
  player_count integer not null,
  elo_before integer not null,
  elo_delta integer not null,
  elo_after integer not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_matches_user_time on public.matches (user_id, created_at desc);
create index if not exists idx_games_room_created on public.games (room_id, created_at desc);

alter table public.games enable row level security;
alter table public.matches enable row level security;

drop policy if exists "matches read" on public.matches;
create policy "matches read"
  on public.matches for select to authenticated
  using (public.is_approved());

-- ------------------------------------------------------------
-- 房间 RPC
-- ------------------------------------------------------------
create or replace function public.create_room(p_name text default null, p_max_players integer default 4)
returns public.rooms
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.profiles;
  v_code text;
  room public.rooms;
begin
  select * into me from public.profiles where id = auth.uid() and status = 'approved';
  if not found then
    raise exception 'ACCOUNT_NOT_APPROVED';
  end if;
  if p_max_players < 2 or p_max_players > 8 then
    raise exception 'INVALID_MAX_PLAYERS';
  end if;

  for i in 1..12 loop
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    begin
      insert into public.rooms (code, name, host_id, max_players)
      values (v_code, nullif(trim(coalesce(p_name, '')), ''), me.id, p_max_players)
      returning * into room;
      exit;
    exception when unique_violation then
      room := null;
    end;
  end loop;
  if room.id is null then
    raise exception 'ROOM_CODE_FAILED';
  end if;

  insert into public.room_players (room_id, user_id, seat, ready)
  values (room.id, me.id, 0, false);
  return room;
end;
$$;

create or replace function public.join_room(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.profiles;
  room public.rooms;
  v_count integer;
  v_seat integer;
begin
  select * into me from public.profiles where id = auth.uid() and status = 'approved';
  if not found then
    raise exception 'ACCOUNT_NOT_APPROVED';
  end if;

  select * into room from public.rooms where code = upper(trim(p_code)) for update;
  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if exists (select 1 from public.room_players where room_id = room.id and user_id = me.id) then
    return room.id;
  end if;
  if room.status <> 'waiting' then
    raise exception 'ROOM_NOT_WAITING';
  end if;

  select (select count(*) from public.room_players where room_id = room.id)
       + (select count(*) from public.room_bots where room_id = room.id)
    into v_count;
  if v_count >= room.max_players then
    raise exception 'ROOM_FULL';
  end if;

  select s into v_seat
  from generate_series(0, room.max_players - 1) s
  where not exists (
    select 1 from public.room_players rp where rp.room_id = room.id and rp.seat = s
  ) and not exists (
    select 1 from public.room_bots rb where rb.room_id = room.id and rb.seat = s
  )
  order by s
  limit 1;

  insert into public.room_players (room_id, user_id, seat, ready)
  values (room.id, me.id, v_seat, false);
  return room.id;
end;
$$;

create or replace function public.leave_room(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  room public.rooms;
  v_next uuid;
begin
  select * into room from public.rooms where id = p_room_id for update;
  if not found then
    return;
  end if;
  if room.status = 'playing' then
    raise exception 'ROOM_PLAYING';
  end if;

  delete from public.room_players where room_id = p_room_id and user_id = auth.uid();

  if room.host_id = auth.uid() then
    select user_id into v_next
    from public.room_players
    where room_id = p_room_id
    order by joined_at
    limit 1;
    if v_next is null then
      -- 有对局记录的房间留作历史，不随最后一名玩家离开而删除
      if exists (select 1 from public.games where room_id = p_room_id) then
        return;
      end if;
      delete from public.rooms where id = p_room_id;
      return;
    end if;
    update public.rooms set host_id = v_next where id = p_room_id;
  end if;
end;
$$;

create or replace function public.set_room_ready(p_room_id uuid, p_ready boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_approved() then
    raise exception 'ACCOUNT_NOT_APPROVED';
  end if;
  if exists (
    select 1 from public.rooms where id = p_room_id and status = 'playing'
  ) then
    raise exception 'ROOM_PLAYING';
  end if;
  update public.room_players
  set ready = p_ready
  where room_id = p_room_id and user_id = auth.uid();
end;
$$;

create or replace function public.add_room_bot(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  room public.rooms;
  v_count integer;
  v_seat integer;
  v_n integer := 1;
begin
  select * into room from public.rooms where id = p_room_id for update;
  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if room.host_id <> auth.uid() then
    raise exception 'HOST_ONLY';
  end if;
  if room.status <> 'waiting' then
    raise exception 'ROOM_NOT_WAITING';
  end if;

  select (select count(*) from public.room_players where room_id = room.id)
       + (select count(*) from public.room_bots where room_id = room.id)
    into v_count;
  if v_count >= room.max_players then
    raise exception 'ROOM_FULL';
  end if;

  select s into v_seat
  from generate_series(0, room.max_players - 1) s
  where not exists (
    select 1 from public.room_players rp where rp.room_id = room.id and rp.seat = s
  ) and not exists (
    select 1 from public.room_bots rb where rb.room_id = room.id and rb.seat = s
  )
  order by s
  limit 1;
  if v_seat is null then
    raise exception 'ROOM_FULL';
  end if;

  while exists (
    select 1 from public.room_bots where room_id = room.id and name = '人机' || v_n
  ) loop
    v_n := v_n + 1;
  end loop;

  insert into public.room_bots (room_id, seat, name)
  values (room.id, v_seat, '人机' || v_n);
end;
$$;

create or replace function public.remove_room_bot(p_room_id uuid, p_seat integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  room public.rooms;
begin
  select * into room from public.rooms where id = p_room_id for update;
  if not found then
    return;
  end if;
  if room.host_id <> auth.uid() then
    raise exception 'HOST_ONLY';
  end if;
  if room.status <> 'waiting' then
    raise exception 'ROOM_NOT_WAITING';
  end if;
  delete from public.room_bots where room_id = p_room_id and seat = p_seat;
end;
$$;

create or replace function public.admin_set_account_status(p_user_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'ADMIN_ONLY';
  end if;
  if p_status not in ('pending', 'approved', 'rejected') then
    raise exception 'INVALID_STATUS';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'CANNOT_REVIEW_SELF';
  end if;
  update public.profiles set status = p_status where id = p_user_id;
end;
$$;

-- ------------------------------------------------------------
-- 头像存储
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars public read" on storage.objects;
create policy "avatars public read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars insert own" on storage.objects;
create policy "avatars insert own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars update own" on storage.objects;
create policy "avatars update own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars delete own" on storage.objects;
create policy "avatars delete own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ------------------------------------------------------------
-- Data API 权限（新版项目不保证 public 表的默认授权）
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant select, update on public.profiles to authenticated;
grant select on public.rooms to authenticated;
grant select on public.room_players to authenticated;
grant select on public.room_bots to authenticated;
grant all on public.room_bots to service_role;
grant select, insert on public.chat_messages to authenticated;
grant select on public.matches to authenticated;
grant select on public.player_achievements to authenticated;
grant all on public.player_achievements to service_role;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- ------------------------------------------------------------
-- Realtime
-- ------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rooms'
  ) then
    alter publication supabase_realtime add table public.rooms;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'room_players'
  ) then
    alter publication supabase_realtime add table public.room_players;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'room_bots'
  ) then
    alter publication supabase_realtime add table public.room_bots;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_messages'
  ) then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
exception when others then
  raise notice 'Realtime publication skipped: %', sqlerrm;
end;
$$;
