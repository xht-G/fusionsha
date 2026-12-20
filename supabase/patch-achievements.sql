-- 融合杀 · 成就系统补丁
-- 在 Supabase Dashboard → SQL Editor 中整段执行（已有库升级用；全新安装直接跑 schema.sql 即可）。

-- ------------------------------------------------------------
-- 成就表（只由 Edge Function / service role 写入）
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

-- ------------------------------------------------------------
-- 个人主页展示的成就（最多 6 个，按顺序第一个在排行榜与匹配中展示）
-- ------------------------------------------------------------
alter table public.profiles add column if not exists pinned_achievements text[] not null default '{}';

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

-- ------------------------------------------------------------
-- 公开排行榜附带展示用成就
-- ------------------------------------------------------------
create or replace view public.leaderboard as
  select id, game_name, avatar_url, elo, games, wins, pinned_achievements
  from public.profiles
  where status = 'approved'
  order by elo desc, wins desc, games asc;

grant select on public.leaderboard to anon, authenticated;
grant select on public.profiles to authenticated;
