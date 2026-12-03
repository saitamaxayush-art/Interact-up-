-- Security advisor follow-up: keep every SECURITY DEFINER body in the unexposed `private`
-- schema and expose thin SECURITY INVOKER wrappers in `public` as the API surface.
-- Callers keep the same RPC names and arguments.

alter function public.check_rate_limit(text, int, int) set schema private;
alter function public.submit_inquiry(public.inquiry_type, text, text, text, text) set schema private;
alter function public.submit_pitch(text, text, text, text, public.pitch_stage, public.pitch_need) set schema private;
alter function public.register_for_event(text, text, text, text) set schema private;
alter function public.record_activity(public.activity_kind) set schema private;
alter function public.my_streak() set schema private;
alter function public.verify_certificate(text) set schema private;

-- The moved bodies call the rate limiter through public.check_rate_limit, which is now the
-- wrapper below, so nothing else changes.

create function public.check_rate_limit(p_key text, p_max int, p_window_seconds int)
returns boolean language sql security invoker set search_path = ''
as $$ select private.check_rate_limit(p_key, p_max, p_window_seconds); $$;

create function public.submit_inquiry(p_type public.inquiry_type, p_name text, p_email text, p_org text, p_message text)
returns text language sql security invoker set search_path = ''
as $$ select private.submit_inquiry(p_type, p_name, p_email, p_org, p_message); $$;

create function public.submit_pitch(p_name text, p_email text, p_title text, p_summary text, p_stage public.pitch_stage, p_looking_for public.pitch_need)
returns text language sql security invoker set search_path = ''
as $$ select private.submit_pitch(p_name, p_email, p_title, p_summary, p_stage, p_looking_for); $$;

create function public.register_for_event(p_slug text, p_name text, p_email text, p_college text)
returns text language sql security invoker set search_path = ''
as $$ select private.register_for_event(p_slug, p_name, p_email, p_college); $$;

create function public.record_activity(p_kind public.activity_kind)
returns table (streak_days int, certificate_code text) language sql security invoker set search_path = ''
as $$ select * from private.record_activity(p_kind); $$;

create function public.my_streak()
returns int language sql stable security invoker set search_path = ''
as $$ select private.my_streak(); $$;

create function public.verify_certificate(p_code text)
returns table (holder_name text, title text, streak_days int, issued_at timestamptz) language sql stable security invoker set search_path = ''
as $$ select * from private.verify_certificate(p_code); $$;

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

-- rate_limits: explicit deny so the intent is visible (functions bypass RLS as owner).
create policy "rate_limits: no direct access" on public.rate_limits
  as restrictive for all to anon, authenticated using (false) with check (false);
