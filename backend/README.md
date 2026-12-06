# Backend

Supabase project `hgrywaadlboayeqqhptf`, region `ap-south-1` (Mumbai). This file documents what the
migrations in `supabase/migrations/` create and how the Next.js app talks to it. The spec lives in
[`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) sections 2 to 4.

Paths starting with `supabase/` are in this folder. Paths starting with `src/` are in
[`../frontend`](../frontend): Server Actions and data reads are part of the Next.js app, so they live there.

## Environment variables

| Name | Where | Needed | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | browser and server | yes, for live data | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | browser and server | yes, for live data | `sb_publishable_...` key. Safe in the browser because RLS covers every table |
| `NEXT_PUBLIC_SITE_URL` | server | recommended | Public origin used in auth email links, for example `https://interactup-redesign-ten.vercel.app` |
| `SUPABASE_SECRET_KEY` | server only | no | Not used by the app. Keep it out of the repo and out of Vercel unless a future admin script needs it |

In `frontend/`, copy `.env.example` to `.env.local`. `.env*` is gitignored except `.env.example`. On the
live site the values are set in the Vercel project settings.

**Fallback.** When the two `NEXT_PUBLIC_SUPABASE_*` values are missing, or a query fails, every public
read in `src/lib/data/index.ts` returns the fixtures from `src/lib/data/fixtures.ts`, public forms
validate and confirm without saving, and sign in reports that accounts are switched off. `npm run build`
passes with no env vars at all. A fixture fallback is cached for minutes, live data for hours.

## Migrations

Applied in order to the project with the Supabase MCP and kept in `supabase/migrations/`:

| File | What it does |
|---|---|
| `20261204000100_schema.sql` | Enums, all 16 tables, indexes, check constraints, `private` schema |
| `20261204000200_functions.sql` | Helpers, triggers, rate limit, form submit, registration, activity and streak, certificate and verify functions, grants |
| `20261204000300_rls.sql` | RLS on every table and all policies |
| `20261204000400_api_wrappers.sql` | Moves every `security definer` body into `private` and exposes thin `security invoker` wrappers in `public` (clears the security advisor) |
| `20261206000100_badges.sql` | Badge catalog (`badges`) and awards (`user_badges`), streak badges at 3, 7, 14, 21, 45 and 90 days awarded by `record_activity` (which now also returns `new_badges`), `leaderboard()`, admin `award_event_badge()` and `award_badge_by_email()`, and `profiles.show_on_leaderboard` |

`supabase/seed.sql` loads circles, events, announcements, prompts, impact stats and the demo
certificate `IU-DEMO-0001` from the fixtures. It is idempotent. Seeded events and announcements keep
`sample = true`, and certificates whose code starts with `IU-DEMO-` are shown as samples.

There is no Supabase CLI here. To change the schema, add a new numbered file, apply it with the MCP
`apply_migration` tool (or paste it into the SQL editor), then regenerate
`src/lib/supabase/database.types.ts`.

## Tables

| Table | Purpose | Written by |
|---|---|---|
| `profiles` | Name, college, city, avatar for each auth user | Trigger on sign up; member updates own row |
| `user_roles` | `member` or `admin` per user | Trigger adds `member`; admin granted in SQL only |
| `circles` | Circle directory | Admin |
| `events` | Listings with `status` `draft`, `published`, `cancelled` and `sample` flag | Admin console |
| `event_registrations` | One row per person per event, unique on user and on lower(email) | `register_for_event` only |
| `media` | Event photos (storage path, alt text) | Admin |
| `announcements` | `published_at` null means draft | Admin console |
| `speak_prompts` | Speak Booth prompts | Admin |
| `speak_attempts` | Members' saved booth rounds with metrics jsonb | Member, own rows |
| `quiz_results` | Members' circle quiz answers and matched circles | Member, own rows |
| `activity_log` | One row per user, day (India time) and kind | `record_activity` and `register_for_event` |
| `certificates` | Streak certificates with public code | `record_activity` at each 21-day milestone |
| `pitches` | Startup Launch submissions, guest or member | `submit_pitch` only |
| `inquiries` | College, partner and coaching enquiries | `submit_inquiry` only |
| `impact_stats` | Figures with source notes | Admin |
| `rate_limits` | Fixed-window counters | `check_rate_limit` only |

## RLS matrix

`own` means `user_id = auth.uid()`. Admin means a `user_roles` row with role `admin`, checked by
`private.is_admin()`.

| Table | Guest (anon) | Member | Admin |
|---|---|---|---|
| circles, speak_prompts (active), impact_stats | read | read | read, insert, update, delete |
| events, media | read published | read published | everything |
| announcements | read published | read published | everything |
| profiles | none | read and update own | read |
| user_roles | none | read own | read own (grant in SQL) |
| quiz_results | none | read and insert own | read |
| speak_attempts | none | read, insert, delete own | read |
| event_registrations | none (insert via function) | read and delete own | read, delete |
| pitches | none (insert via function) | read own | read, update status |
| inquiries | none (insert via function) | none (insert via function) | read, update status |
| activity_log, certificates | none | read own | everything |
| rate_limits | none | none | none (restrictive deny; functions only) |

Tested with `execute_sql` by switching to the `anon` and `authenticated` roles: a guest reads 0 rows
from attempts, registrations, inquiries, pitches, quiz results, profiles and certificates and 5
published events; a member cannot read another member's rows, cannot update events or grant
themselves admin; a direct guest insert into `inquiries` is rejected by RLS; an admin reads all
enquiries and can change their status.

## Functions

All `security definer` bodies live in the `private` schema (not exposed by the API) with
`search_path = ''`. The `public` versions are `security invoker` wrappers with the same names, which is
what the app calls through `supabase.rpc(...)`.

| Function | Who can call | What it does |
|---|---|---|
| `verify_certificate(p_code)` | anyone | Returns only `holder_name`, `title`, `streak_days`, `issued_at` for a code |
| `register_for_event(p_slug, p_name, p_email, p_college)` | anyone | Locks the event row, checks published, not started, not duplicate, capacity, then inserts. Returns `registered`, `duplicate`, `full`, `closed`, `not_found` or `rate_limited`. Members also get an `event` activity |
| `submit_inquiry(...)`, `submit_pitch(...)` | anyone | Per-email (5 an hour) and global (300 an hour) limits, then insert. Returns `ok` or `rate_limited` |
| `check_rate_limit(p_key, p_max, p_window_seconds)` | anyone | Fixed-window counter, returns true while under the limit |
| `record_activity(p_kind)` | members | Needs a matching row written today (attempt, quiz result or registration), logs the day, returns `streak_days` and a new `certificate_code` when the streak reaches a multiple of 21 |
| `my_streak()` | members | Current streak in days (today or yesterday must be active) |
| `private.is_admin()` | used by policies | True when the caller has the admin role |
| `private.handle_new_user()` | trigger on `auth.users` insert | Creates the profile (name from sign-up metadata) and the `member` role |

Days are counted in India time (`Asia/Kolkata`).

## Make someone an admin

Have the person sign up at `/signup`, then run this in the Supabase SQL editor (Dashboard > SQL editor):

```sql
-- by email
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'person@example.com'
on conflict do nothing;

-- or by user id (Dashboard > Authentication > Users)
insert into public.user_roles (user_id, role)
values ('00000000-0000-0000-0000-000000000000', 'admin')
on conflict do nothing;

-- remove admin
delete from public.user_roles where user_id = '00000000-0000-0000-0000-000000000000' and role = 'admin';
```

They see an Admin button on `/me` and can open `/admin`. Guests visiting `/admin` are sent to sign
in; signed-in members who are not admins get a 404.

## App wiring

| Piece | File |
|---|---|
| Server client (cookies), cookie-less public client | `src/lib/supabase/server.ts` |
| Browser client | `src/lib/supabase/client.ts` |
| Session refresh | `src/proxy.ts` and `src/lib/supabase/proxy.ts` (runs on `/me`, `/admin`, `/login`, `/signup`, `/auth`) |
| Public cached reads | `src/lib/data/index.ts` |
| Row to domain mapping | `src/lib/data/mappers.ts` |
| User and admin reads (request time, inside Suspense) | `src/lib/data/session.ts` |
| Server Actions | `src/lib/actions/index.ts`, schemas in `src/lib/actions/schemas.ts` |
| Auth email and OAuth callback | `src/app/auth/callback/route.ts` |
| Health check | `GET /api/health` returns `{ status, database, supabaseConfigured, latencyMs }` |

### Actions

| Action | Notes |
|---|---|
| `submitInquiry`, `submitPitch`, `registerForEvent` | Honeypot, Zod, per-IP limit (IP stored only as a SHA-256 prefix), then the database function |
| `signUp`, `signIn`, `signOut` | Email and password. `signIn` honours a safe `next` path |
| `saveSpeakAttempt(input)`, `saveQuizResult(input)` | Called fire-and-forget by the Speak Booth and the circle quiz. Guests get `{ saved: false }`; members get the row saved and the streak updated |
| `updateInquiryStatus`, `updatePitchStatus`, `saveEvent`, `saveAnnouncement` | Re-check the admin role, then write. Event and announcement saves call `updateTag` |

### Cache tags

| Tag | Read by | Invalidated by |
|---|---|---|
| `circles` | `getCircles` | (admin SQL edits: wait up to an hour or redeploy) |
| `events` | `getEvents`, `getEvent` | `saveEvent` |
| `event:<slug>` | `getEvent` | `saveEvent` (old and new slug) |
| `announcements` | `getAnnouncements` | `saveAnnouncement` |
| `speak-prompts` | `getSpeakPrompts` | (SQL edits) |
| `impact-stats` | `getImpactStats` | (SQL edits) |
| `certificate:<code>` | `verifyCertificate` | (certificates never change after issue) |

Public reads use `cacheLife("hours")`. Admin edits use `updateTag`, so the change shows on the next
request.

## Dashboard settings the owner must check

1. **Authentication > Sign In / Providers > Email: turn off "Confirm email"** for the demo. With it on,
   sign up shows "check your email" and the built-in mailer is heavily rate limited.
2. **Authentication > URL Configuration:** set Site URL to `https://interactup-redesign-ten.vercel.app` and add
   `http://localhost:3000/**` and `https://interactup-redesign-ten.vercel.app/**` to Redirect URLs, so
   `/auth/callback` links work.
3. Optional: enable Google under Providers; the callback route already handles the code exchange.

## Known limits

- Speech metrics are measured in the browser and can be faked. Certificates attest a participation
  streak, not speaking skill. `record_activity` only checks that a row was written that day.
- The per-IP limit depends on the `x-forwarded-for` header set by the host. Direct API calls with the
  publishable key skip it, so the database functions also apply per-email and global limits.
- `use cache` entries are in-memory per server instance. On Vercel, admin edits show after `updateTag`
  on the instance that ran the action and within the cache lifetime elsewhere.
