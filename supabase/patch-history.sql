-- 融合杀 · 历史对局保留补丁
-- 在 Supabase Dashboard → SQL Editor 中整段执行，可重复执行。
-- 解决：房间最后一名玩家离开时级联删除 games / matches，导致对局记录消失、无法回看。

-- 一个房间允许多局对局记录（原唯一约束会阻止同房间第二局写入）
alter table public.games drop constraint if exists games_room_id_key;
create index if not exists idx_games_room_created on public.games (room_id, created_at desc);

-- 有对局记录的房间不随玩家离开而删除，保留为历史房间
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
-- ------------------------------------------------------------
-- 房间人机补丁（可重复执行）
-- ------------------------------------------------------------
create table if not exists public.room_bots (
  room_id uuid not null references public.rooms(id) on delete cascade,
  seat integer not null check (seat between 0 and 7),
  name text not null check (char_length(name) between 1 and 12),
  created_at timestamptz not null default now(),
  primary key (room_id, seat)
);

create index if not exists idx_room_bots_room on public.room_bots (room_id);

alter table public.room_bots enable row level security;

drop policy if exists "room_bots read" on public.room_bots;
create policy "room_bots read"
  on public.room_bots for select to authenticated
  using (public.is_approved());

grant select on public.room_bots to authenticated;
grant all on public.room_bots to service_role;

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

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'room_bots'
  ) then
    alter publication supabase_realtime add table public.room_bots;
  end if;
exception when others then
  raise notice 'Realtime publication skipped: %', sqlerrm;
end;
$$;
