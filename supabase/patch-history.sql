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