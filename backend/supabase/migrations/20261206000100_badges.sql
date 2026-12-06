-- Badges, a member leaderboard and admin-awarded event badges.
-- Streak badges are earned automatically by record_activity and are kept even if a streak breaks.
-- Event and special badges are created by admins and awarded to an event's registered members
-- or to one member by email.

create type public.badge_kind as enum ('streak', 'event', 'special');

create table public.badges (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name text not null check (char_length(name) between 2 and 60),
  description text not null default '' check (char_length(description) <= 300),
  kind public.badge_kind not null,
  streak_days int check (streak_days is null or streak_days > 0),
  event_id uuid references public.events (id) on delete set null,
  color text not null default '#ff5d3a' check (color ~ '^#[0-9a-fA-F]{6}$'),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  constraint badges_streak_days_match_kind check ((kind = 'streak') = (streak_days is not null))
);
create index badges_event_idx on public.badges (event_id);

create table public.user_badges (
  user_id uuid not null references auth.users (id) on delete cascade,
  badge_slug text not null references public.badges (slug) on delete cascade on update cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_slug)
);
create index user_badges_badge_idx on public.user_badges (badge_slug);

-- Members choose whether they appear on the public leaderboard.
alter table public.profiles add column show_on_leaderboard boolean not null default true;

-- RLS -------------------------------------------------------------------------
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;

create policy "badges: read" on public.badges for select to anon, authenticated using (true);
create policy "badges: admin insert" on public.badges for insert to authenticated with check ((select private.is_admin()));
create policy "badges: admin update" on public.badges for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "badges: admin delete" on public.badges for delete to authenticated using ((select private.is_admin()));

-- Awards are written by functions; members read their own, admins read and revoke.
create policy "user_badges: own or admin read" on public.user_badges for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "user_badges: admin delete" on public.user_badges for delete to authenticated using ((select private.is_admin()));

-- The streak ladder --------------------------------------------------------------
insert into public.badges (slug, name, description, kind, streak_days, color, sort_order) values
  ('streak-3', 'Warmed up', 'Three days of practice in a row. Starting is the hardest part.', 'streak', 3, '#ff5d3a', 1),
  ('streak-7', 'One week', 'A full week of practice in a row.', 'streak', 7, '#1f5fd6', 2),
  ('streak-14', 'Fortnight', 'Two weeks of practice in a row.', 'streak', 14, '#172100', 3),
  ('streak-21', 'Certified habit', 'Three weeks in a row. Comes with a certificate.', 'streak', 21, '#e3242b', 4),
  ('streak-45', 'Steady voice', 'Six and a half weeks of practice in a row.', 'streak', 45, '#7a3cff', 5),
  ('streak-90', 'Stage regular', 'Three months of practice in a row.', 'streak', 90, '#0e8a5f', 6)
on conflict (slug) do nothing;

-- Awarding ------------------------------------------------------------------------
create or replace function private.award_streak_badges(p_user uuid, p_streak int)
returns text[]
language sql
security definer
set search_path = ''
as $$
  with awarded as (
    insert into public.user_badges (user_id, badge_slug)
    select p_user, b.slug from public.badges b
    where b.kind = 'streak' and b.streak_days <= p_streak
    on conflict do nothing
    returning badge_slug
  )
  select coalesce(array_agg(a.badge_slug), '{}') from awarded a;
$$;

-- record_activity gains the badges earned by this call. Changing the return type means
-- dropping the public wrapper and the private body first.
drop function public.record_activity(public.activity_kind);
drop function private.record_activity(public.activity_kind);

create function private.record_activity(p_kind public.activity_kind)
returns table (streak_days int, certificate_code text, new_badges text[])
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_today date := private.today_ist();
  v_streak int;
  v_code text;
  v_badges text[];
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;

  if p_kind = 'speak' and not exists (
    select 1 from public.speak_attempts s
    where s.user_id = v_uid and (s.created_at at time zone 'Asia/Kolkata')::date = v_today
  ) then
    raise exception 'no speak attempt today' using errcode = 'P0001';
  elsif p_kind = 'quiz' and not exists (
    select 1 from public.quiz_results q
    where q.user_id = v_uid and (q.created_at at time zone 'Asia/Kolkata')::date = v_today
  ) then
    raise exception 'no quiz result today' using errcode = 'P0001';
  elsif p_kind = 'event' and not exists (
    select 1 from public.event_registrations r where r.user_id = v_uid
      and (r.created_at at time zone 'Asia/Kolkata')::date = v_today
  ) then
    raise exception 'no registration today' using errcode = 'P0001';
  end if;

  insert into public.activity_log (user_id, activity_date, kind)
  values (v_uid, v_today, p_kind)
  on conflict do nothing;

  v_streak := private.current_streak(v_uid);
  if v_streak > 0 and v_streak % 21 = 0 then
    v_code := private.issue_certificate(v_uid, v_streak);
  end if;
  v_badges := private.award_streak_badges(v_uid, v_streak);

  return query select v_streak, v_code, v_badges;
end;
$$;

create function public.record_activity(p_kind public.activity_kind)
returns table (streak_days int, certificate_code text, new_badges text[]) language sql security invoker set search_path = ''
as $$ select * from private.record_activity(p_kind); $$;

-- Admin: give a badge to every signed-in member registered for its event. Returns the count of new awards.
create or replace function private.award_event_badge(p_badge text)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event uuid;
  v_count int;
begin
  if not private.is_admin() then
    raise exception 'admins only' using errcode = '42501';
  end if;
  select b.event_id into v_event from public.badges b where b.slug = p_badge and b.kind <> 'streak';
  if v_event is null then
    raise exception 'badge has no event' using errcode = 'P0001';
  end if;
  insert into public.user_badges (user_id, badge_slug)
  select distinct r.user_id, p_badge from public.event_registrations r
  where r.event_id = v_event and r.user_id is not null
  on conflict do nothing;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- Admin: give a badge to one member by the email they signed up with. Returns true if newly awarded.
create or replace function private.award_badge_by_email(p_badge text, p_email text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_count int;
begin
  if not private.is_admin() then
    raise exception 'admins only' using errcode = '42501';
  end if;
  if not exists (select 1 from public.badges b where b.slug = p_badge and b.kind <> 'streak') then
    raise exception 'unknown badge' using errcode = 'P0001';
  end if;
  select u.id into v_user from auth.users u where lower(u.email) = lower(trim(p_email));
  if v_user is null then
    raise exception 'no member with that email' using errcode = 'P0002';
  end if;
  insert into public.user_badges (user_id, badge_slug) values (v_user, p_badge) on conflict do nothing;
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

-- Leaderboard: members who opted in and hold at least one badge. Shows first name and last
-- initial only, plus college, badge count and current streak.
create or replace function private.leaderboard(p_limit int default 50)
returns table (rank int, display_name text, college text, badges int, streak int, is_me boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with counts as (
    select ub.user_id, count(*)::int as n, max(ub.awarded_at) as last_award
    from public.user_badges ub
    group by ub.user_id
  ),
  people as (
    select
      c.user_id,
      c.n,
      c.last_award,
      private.current_streak(c.user_id) as streak,
      nullif(trim(p.full_name), '') as full_name,
      nullif(trim(p.college), '') as college
    from counts c
    join public.profiles p on p.id = c.user_id
    where p.show_on_leaderboard
  )
  select
    (rank() over (order by x.n desc, x.streak desc))::int,
    coalesce(
      split_part(x.full_name, ' ', 1)
        || case when position(' ' in x.full_name) > 0 then ' ' || upper(left(split_part(x.full_name, ' ', array_length(string_to_array(x.full_name, ' '), 1)), 1)) || '.' else '' end,
      'Member'
    ),
    x.college,
    x.n,
    x.streak,
    x.user_id = (select auth.uid())
  from people x
  order by x.n desc, x.streak desc, x.last_award asc
  limit least(greatest(coalesce(p_limit, 50), 1), 200);
$$;

create function public.award_event_badge(p_badge text)
returns int language sql security invoker set search_path = ''
as $$ select private.award_event_badge(p_badge); $$;

create function public.award_badge_by_email(p_badge text, p_email text)
returns boolean language sql security invoker set search_path = ''
as $$ select private.award_badge_by_email(p_badge, p_email); $$;

create function public.leaderboard(p_limit int default 50)
returns table (rank int, display_name text, college text, badges int, streak int, is_me boolean) language sql stable security invoker set search_path = ''
as $$ select * from private.leaderboard(p_limit); $$;

-- Grants: private bodies are reachable only through the public wrappers.
revoke all on function private.award_streak_badges(uuid, int) from public, anon, authenticated;
revoke all on function private.record_activity(public.activity_kind) from public, anon, authenticated;
revoke all on function private.award_event_badge(text) from public, anon, authenticated;
revoke all on function private.award_badge_by_email(text, text) from public, anon, authenticated;
revoke all on function private.leaderboard(int) from public, anon, authenticated;
grant execute on function private.record_activity(public.activity_kind) to authenticated;
grant execute on function private.award_event_badge(text) to authenticated;
grant execute on function private.award_badge_by_email(text, text) to authenticated;
grant execute on function private.leaderboard(int) to anon, authenticated;

revoke all on function public.record_activity(public.activity_kind) from public, anon, authenticated;
revoke all on function public.award_event_badge(text) from public, anon, authenticated;
revoke all on function public.award_badge_by_email(text, text) from public, anon, authenticated;
revoke all on function public.leaderboard(int) from public, anon, authenticated;
grant execute on function public.record_activity(public.activity_kind) to authenticated;
grant execute on function public.award_event_badge(text) to authenticated;
grant execute on function public.award_badge_by_email(text, text) to authenticated;
grant execute on function public.leaderboard(int) to anon, authenticated;
