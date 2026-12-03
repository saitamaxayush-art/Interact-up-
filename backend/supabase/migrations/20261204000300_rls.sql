-- Row Level Security. Policies are split per command (no FOR ALL) so each role/command
-- pair has one permissive policy, and auth calls are wrapped in a subselect so Postgres
-- evaluates them once per statement.

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.circles enable row level security;
alter table public.events enable row level security;
alter table public.media enable row level security;
alter table public.announcements enable row level security;
alter table public.speak_prompts enable row level security;
alter table public.impact_stats enable row level security;
alter table public.quiz_results enable row level security;
alter table public.event_registrations enable row level security;
alter table public.speak_attempts enable row level security;
alter table public.activity_log enable row level security;
alter table public.certificates enable row level security;
alter table public.pitches enable row level security;
alter table public.inquiries enable row level security;
alter table public.rate_limits enable row level security;

-- Public content: everyone reads, admins write -------------------------------
create policy "circles: read" on public.circles for select to anon, authenticated using (true);
create policy "circles: admin insert" on public.circles for insert to authenticated with check ((select private.is_admin()));
create policy "circles: admin update" on public.circles for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "circles: admin delete" on public.circles for delete to authenticated using ((select private.is_admin()));

create policy "speak_prompts: read" on public.speak_prompts for select to anon, authenticated using (active or (select private.is_admin()));
create policy "speak_prompts: admin insert" on public.speak_prompts for insert to authenticated with check ((select private.is_admin()));
create policy "speak_prompts: admin update" on public.speak_prompts for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "speak_prompts: admin delete" on public.speak_prompts for delete to authenticated using ((select private.is_admin()));

create policy "impact_stats: read" on public.impact_stats for select to anon, authenticated using (true);
create policy "impact_stats: admin insert" on public.impact_stats for insert to authenticated with check ((select private.is_admin()));
create policy "impact_stats: admin update" on public.impact_stats for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "impact_stats: admin delete" on public.impact_stats for delete to authenticated using ((select private.is_admin()));

create policy "events: read published" on public.events for select to anon, authenticated
  using (status = 'published' or (select private.is_admin()));
create policy "events: admin insert" on public.events for insert to authenticated with check ((select private.is_admin()));
create policy "events: admin update" on public.events for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "events: admin delete" on public.events for delete to authenticated using ((select private.is_admin()));

create policy "media: read for published events" on public.media for select to anon, authenticated
  using (
    (select private.is_admin())
    or exists (select 1 from public.events e where e.id = media.event_id and e.status = 'published')
  );
create policy "media: admin insert" on public.media for insert to authenticated with check ((select private.is_admin()));
create policy "media: admin update" on public.media for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "media: admin delete" on public.media for delete to authenticated using ((select private.is_admin()));

create policy "announcements: read published" on public.announcements for select to anon, authenticated
  using (published_at is not null or (select private.is_admin()));
create policy "announcements: admin insert" on public.announcements for insert to authenticated with check ((select private.is_admin()));
create policy "announcements: admin update" on public.announcements for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "announcements: admin delete" on public.announcements for delete to authenticated using ((select private.is_admin()));

-- Own rows: members read and write their own, admins read ---------------------
create policy "profiles: own or admin read" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "profiles: own update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "user_roles: read own" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "quiz_results: own or admin read" on public.quiz_results for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "quiz_results: own insert" on public.quiz_results for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "speak_attempts: own or admin read" on public.speak_attempts for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "speak_attempts: own insert" on public.speak_attempts for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "speak_attempts: own delete" on public.speak_attempts for delete to authenticated
  using (user_id = (select auth.uid()));

-- Inserted only by public.register_for_event (capacity check).
create policy "event_registrations: own or admin read" on public.event_registrations for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "event_registrations: own or admin delete" on public.event_registrations for delete to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Inserted only by public.submit_pitch.
create policy "pitches: own or admin read" on public.pitches for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "pitches: admin update" on public.pitches for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Written only by functions; admins have full access.
create policy "activity_log: own or admin read" on public.activity_log for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "activity_log: admin insert" on public.activity_log for insert to authenticated with check ((select private.is_admin()));
create policy "activity_log: admin update" on public.activity_log for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "activity_log: admin delete" on public.activity_log for delete to authenticated using ((select private.is_admin()));

create policy "certificates: own or admin read" on public.certificates for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "certificates: admin insert" on public.certificates for insert to authenticated with check ((select private.is_admin()));
create policy "certificates: admin update" on public.certificates for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "certificates: admin delete" on public.certificates for delete to authenticated using ((select private.is_admin()));

-- Inserted only by public.submit_inquiry. Admins read and update status.
create policy "inquiries: admin read" on public.inquiries for select to authenticated using ((select private.is_admin()));
create policy "inquiries: admin update" on public.inquiries for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- rate_limits: RLS on with no policies, so only security definer functions touch it.
revoke all on table public.rate_limits from anon, authenticated;
