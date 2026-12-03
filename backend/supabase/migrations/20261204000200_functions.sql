-- Functions and triggers. Every security definer function pins search_path to '' and
-- schema-qualifies every reference. Internal helpers live in the unexposed `private` schema.

-- Helpers -----------------------------------------------------------------
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role = 'admin'
  );
$$;

create or replace function private.today_ist()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Kolkata')::date;
$$;

-- Consecutive days with any activity, ending today or yesterday (IST).
create or replace function private.current_streak(p_user uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  with days as (
    select distinct a.activity_date as d
    from public.activity_log a
    where a.user_id = p_user
  ),
  anchor as (
    select max(d) as d from days
  ),
  ranked as (
    select d, d + (row_number() over (order by d desc))::int as grp from days
  )
  select case
    when (select d from anchor) is null
      or (select d from anchor) < private.today_ist() - 1 then 0
    else (select count(*)::int from ranked where grp = (select d from anchor) + 1)
  end;
$$;

create or replace function private.updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function private.updated_at();
create trigger events_updated_at before update on public.events
  for each row execute function private.updated_at();

-- New auth user: profile row plus the member role.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 80), ''))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  values (new.id, 'member')
  on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Rate limit ----------------------------------------------------------------
-- Fixed window counter. Returns true when the call is allowed.
create or replace function public.check_rate_limit(p_key text, p_max int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz;
  v_count int;
begin
  if p_key is null or char_length(p_key) > 200 or p_max < 1 or p_window_seconds < 1 or p_window_seconds > 86400 then
    return false;
  end if;
  v_window := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);

  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;

  -- Housekeeping: drop this key's old windows.
  delete from public.rate_limits
  where key = p_key and window_start < now() - interval '1 day';

  return v_count <= p_max;
end;
$$;

-- Public forms ---------------------------------------------------------------
-- Inserts go through these functions (not table policies) so the per-email and global
-- limits apply even when someone calls the API directly with the publishable key.
create or replace function public.submit_inquiry(
  p_type public.inquiry_type,
  p_name text,
  p_email text,
  p_org text,
  p_message text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.check_rate_limit('inquiry:email:' || lower(trim(p_email)), 5, 3600)
     or not public.check_rate_limit('inquiry:global', 300, 3600) then
    return 'rate_limited';
  end if;
  insert into public.inquiries (user_id, type, name, email, org, message)
  values ((select auth.uid()), p_type, trim(p_name), lower(trim(p_email)), trim(coalesce(p_org, '')), trim(p_message));
  return 'ok';
end;
$$;

create or replace function public.submit_pitch(
  p_name text,
  p_email text,
  p_title text,
  p_summary text,
  p_stage public.pitch_stage,
  p_looking_for public.pitch_need
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.check_rate_limit('pitch:email:' || lower(trim(p_email)), 5, 3600)
     or not public.check_rate_limit('pitch:global', 300, 3600) then
    return 'rate_limited';
  end if;
  insert into public.pitches (user_id, name, email, title, summary, stage, looking_for)
  values ((select auth.uid()), trim(p_name), lower(trim(p_email)), trim(p_title), trim(p_summary), p_stage, p_looking_for);
  return 'ok';
end;
$$;

-- Event registration with capacity ------------------------------------------
-- Returns: registered | duplicate | full | closed | not_found | rate_limited
create or replace function public.register_for_event(
  p_slug text,
  p_name text,
  p_email text,
  p_college text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events%rowtype;
  v_taken int;
  v_uid uuid := (select auth.uid());
begin
  if not public.check_rate_limit('rsvp:email:' || lower(trim(p_email)), 10, 3600)
     or not public.check_rate_limit('rsvp:global', 600, 3600) then
    return 'rate_limited';
  end if;

  -- Row lock serialises concurrent registrations for the same event.
  select * into v_event from public.events e where e.slug = p_slug for update;
  if not found or v_event.status <> 'published' then
    return 'not_found';
  end if;
  if v_event.starts_at < now() then
    return 'closed';
  end if;

  if exists (
    select 1 from public.event_registrations r
    where r.event_id = v_event.id
      and (lower(r.email) = lower(trim(p_email)) or (v_uid is not null and r.user_id = v_uid))
  ) then
    return 'duplicate';
  end if;

  if v_event.capacity is not null then
    select count(*) into v_taken from public.event_registrations r where r.event_id = v_event.id;
    if v_taken >= v_event.capacity then
      return 'full';
    end if;
  end if;

  insert into public.event_registrations (event_id, user_id, name, email, college)
  values (v_event.id, v_uid, trim(p_name), lower(trim(p_email)), trim(coalesce(p_college, '')));

  if v_uid is not null then
    insert into public.activity_log (user_id, activity_date, kind)
    values (v_uid, private.today_ist(), 'event')
    on conflict do nothing;
  end if;

  return 'registered';
end;
$$;

-- Activity, streak and certificate -------------------------------------------
create or replace function private.issue_certificate(p_user uuid, p_streak int)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
  v_name text;
  v_hex text;
begin
  -- One certificate per 21-day milestone within the current run.
  if exists (
    select 1 from public.certificates c
    where c.user_id = p_user
      and c.streak_days = p_streak
      and (c.issued_at at time zone 'Asia/Kolkata')::date > private.today_ist() - p_streak
  ) then
    return null;
  end if;

  select nullif(trim(p.full_name), '') into v_name from public.profiles p where p.id = p_user;
  loop
    v_hex := upper(replace(gen_random_uuid()::text, '-', ''));
    v_code := 'IU-' || substr(v_hex, 1, 4) || '-' || substr(v_hex, 5, 4);
    exit when not exists (select 1 from public.certificates c where c.code = v_code);
  end loop;

  insert into public.certificates (code, user_id, holder_name, title, streak_days)
  values (v_code, p_user, coalesce(v_name, 'InteractUp member'), p_streak || '-day speaking streak', p_streak);
  return v_code;
end;
$$;

-- Records today's activity for the signed-in user, returns the streak and a new
-- certificate code when a 21-day milestone is reached. The activity must be backed
-- by a row the user wrote today, so the streak cannot be bumped with an empty call.
create or replace function public.record_activity(p_kind public.activity_kind)
returns table (streak_days int, certificate_code text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_today date := private.today_ist();
  v_streak int;
  v_code text;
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

  return query select v_streak, v_code;
end;
$$;

-- Current streak for the signed-in user (0 for guests).
create or replace function public.my_streak()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select case when (select auth.uid()) is null then 0 else private.current_streak((select auth.uid())) end;
$$;

-- Public certificate check: holder name, title, streak length and date only.
create or replace function public.verify_certificate(p_code text)
returns table (holder_name text, title text, streak_days int, issued_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select c.holder_name, c.title, c.streak_days, c.issued_at
  from public.certificates c
  where c.code = upper(trim(p_code));
$$;

-- Privileges ---------------------------------------------------------------
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;
grant execute on function private.today_ist() to anon, authenticated;

revoke all on function public.check_rate_limit(text, int, int) from public, anon, authenticated;
revoke all on function public.submit_inquiry(public.inquiry_type, text, text, text, text) from public, anon, authenticated;
revoke all on function public.submit_pitch(text, text, text, text, public.pitch_stage, public.pitch_need) from public, anon, authenticated;
revoke all on function public.register_for_event(text, text, text, text) from public, anon, authenticated;
revoke all on function public.record_activity(public.activity_kind) from public, anon, authenticated;
revoke all on function public.my_streak() from public, anon, authenticated;
revoke all on function public.verify_certificate(text) from public, anon, authenticated;

grant execute on function public.check_rate_limit(text, int, int) to anon, authenticated;
grant execute on function public.submit_inquiry(public.inquiry_type, text, text, text, text) to anon, authenticated;
grant execute on function public.submit_pitch(text, text, text, text, public.pitch_stage, public.pitch_need) to anon, authenticated;
grant execute on function public.register_for_event(text, text, text, text) to anon, authenticated;
grant execute on function public.record_activity(public.activity_kind) to authenticated;
grant execute on function public.my_streak() to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;
