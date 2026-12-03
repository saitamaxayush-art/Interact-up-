# InteractUp Redesign: Final Architecture (Round 1)

Finalised 3 December 2026. Change this file first if a decision changes.

## 0. Product concept

**"Backstage to Spotlight."** The visitor's journey mirrors a member's: nervous, first try, first applause, recognised. The site is a stage, and the visitor's own voice can light it.

Signature interaction: a **voice-reactive stage**. On the home page and in the Speak Booth, the 3D spotlight responds to the microphone. A guest can complete a 30-second challenge with no account.

## 1. Frontend

### Stack
| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript 5.9, strict (not 7.x, to avoid tooling incompatibilities) |
| Styling | Tailwind CSS 4, design tokens as CSS variables |
| Motion | Motion for UI and scroll; Lenis for smooth scroll |
| 3D | three + React Three Fiber + drei, lazy-loaded, only on `/` and `/speak` |
| Forms | React 19 actions + Zod |
| Voice | Web Audio API (volume, pauses); Web Speech API (transcript, fillers) where supported |
| Fonts | Bricolage Grotesque (display, condensed), Instrument Sans (body), Gochi Hand (handwritten notes) |

### Visual direction
Superseded in Phase 1 by per-page palettes: see `docs/DESIGN.md`.

| Token | Dark ("Midnight", default) | Light ("Daylight") |
|---|---|---|
| Background | `#0B0B12` | `#F4F1EA` |
| Text | `#F4F1EA` | `#0B0B12` |
| Spotlight (primary) | `#FFC53D` | `#FFC53D` (fills only, never small text) |
| Signal (action) | `#FF4D2E` | `#C93414` |
| Electric (links, focus) | `#8B7FFF` | `#3F2FE0` |

Contrast is checked against WCAG AA during the build.

### Sitemap
Navigation: four audience "doors", a persistent **Try the Booth** button, and a Cmd/Ctrl+K command menu.

| Route | Purpose | Absorbs from old site |
|---|---|---|
| `/` | Scroll story, four doors, live challenges | Home Lounge |
| `/students` | Student journey | Mind Nutrients |
| `/colleges` | Immersion Program, enquiry form | Immersion |
| `/partners` | Sponsorship and collaboration, enquiry form | Impact & Brand |
| `/community` | Events, announcements, joining | Announcements |
| `/speak` | 30-second challenge and scorecard, coaching interest | Speak Booth |
| `/circles` | Matching quiz and circle directory | Circle Matches |
| `/events`, `/events/[slug]` | Listings, RSVP, gallery | Event Gallery |
| `/streaks` | Streak ladder, LinkedIn post text | Streak Arena |
| `/verify/[code]` | Public certificate check with share image | New |
| `/launch` | Pitch submission, co-founder interest | Startup Launch |
| `/impact` | Figures labelled by source, About | Impact & Brand |
| `/login`, `/me` | Sign in, personal dashboard | Member login |
| `/admin` | Manage events, announcements, enquiries, pitches | Admin console |
| `/privacy`, `/terms` | Required because we use the mic and collect data | New |

**Cut:** 20-Year Sovereign Board Fund, points/demerit system, peer review forms, paid LinkedIn access, public committee directory (add only with members' consent).

### Rules
- Server Components by default; client components only for interaction.
- Respect `prefers-reduced-motion`; every 3D scene has a static fallback.
- Mic is opt-in. Raw audio never leaves the browser through our code. The Web Speech API may send audio to the browser vendor, so the consent text says so.
- No mic or no speech support: typed or timer-only mode.
- Targets: Lighthouse 90+ on mobile, LCP under 2.5 s, keyboard-operable everywhere.

## 2. Backend

Runs inside Next.js on Vercel. There is no separate server.

| Need | Mechanism |
|---|---|
| Page reads | Server Components calling `lib/data/*` |
| Writes | Server Actions in `lib/actions/*` |
| HTTP endpoints | Route Handlers only for `/api/health`, share images, auth callback |
| Auth | Supabase Auth, cookie sessions via `@supabase/ssr`, refreshed in `proxy.ts` |
| Authorisation | Postgres Row Level Security; server-side role check on `/admin` |
| Validation | One Zod schema per action, shared with the form |
| Abuse control | Honeypot field and database-backed rate limit on public forms |
| Atomic logic | Postgres functions (streak award, certificate issue, event capacity) |

**Auth method:** email + password with email confirmation off for the demo, Google sign-in as an optional add-on. Reason: Supabase's built-in mailer is heavily restricted, so judges could be locked out of magic links. Trade-off: emails are unverified until custom SMTP is set up.

Every action returns the same shape:

```ts
type Result<T> = { ok: true; data: T } | { ok: false; error: string; fields?: Record<string, string> }
```

**AI coaching:** scorecards are rule-based. An LLM feedback layer is optional later and needs an API key with a spending cap.

## 3. Database (Supabase Postgres, Mumbai `ap-south-1`)

| Table | Key columns |
|---|---|
| `profiles` | id (= auth user), full_name, college, city, avatar_url |
| `user_roles` | user_id, role (`member`, `admin`) |
| `circles` | id, slug, name, summary, tags[] |
| `quiz_results` | id, user_id, answers jsonb, matched_circle_ids[] |
| `events` | id, slug, title, kind, starts_at, city, capacity, status |
| `event_registrations` | event_id, user_id, unique pair |
| `media` | id, event_id, storage_path, alt_text |
| `announcements` | id, title, body, published_at |
| `speak_prompts` | id, text, difficulty |
| `speak_attempts` | id, user_id, prompt_id, duration_s, metrics jsonb, score |
| `activity_log` | user_id, activity_date, kind, unique per day and kind |
| `certificates` | id, code (unique), user_id, title, streak_days, issued_at |
| `pitches` | id, user_id, title, summary, stage, status |
| `inquiries` | id, type (`college`, `partner`, `coaching`), name, email, org, message, status |
| `impact_stats` | id, label, value, source_note |
| `rate_limits` | key, window_start, count |

### Access rules (RLS on every table)
| Data | Guest | Member | Admin |
|---|---|---|---|
| Circles, published events, media, announcements, prompts, stats | read | read | full |
| Own profile, quiz results, attempts, registrations, pitches | none | own rows | read |
| `activity_log`, `certificates` | none | read own; written only by functions | full |
| `user_roles` | none | read own | managed in SQL only |
| `inquiries` | insert through server action | same | read and update |
| `rate_limits` | none | none | functions only |

Certificate verification goes through `verify_certificate(code)`, which returns only holder name, title and date.

**Known limit:** speech metrics are measured in the browser and can be faked. Certificates therefore attest participation streaks, not speaking skill.

## 4. Integration

```mermaid
flowchart LR
  B[Browser: React UI, 3D, mic] -->|page request| N[Next.js on Vercel]
  B -->|Server Action| N
  N -->|lib/data and lib/actions| S[(Supabase: Postgres + RLS, Auth, Storage)]
  N -->|HTML and data| B
```

### The contract that keeps layers connected
1. UI imports only from `lib/data` and `lib/actions`, never from Supabase directly.
2. Domain types live in `lib/types.ts`.
3. Frontend phase: `lib/data` returns fixtures matching those types, and actions are stubs.
4. Backend phase: the same functions switch to Supabase. Generated database types are mapped to domain types, so a mismatch fails the type check.

### Repository layout
```
frontend/                   Next.js app (Vercel root directory)
  src/app/                  routes
  src/components/           ui sections, motion, three, speak
  src/lib/                  types, schemas, data/, actions/, supabase/
backend/
  supabase/migrations/      SQL, versioned
  supabase/seed.sql         sample content, marked as sample
  README.md                 tables, access rules, functions, admin setup
docs/                       this file and design notes
```

### Environment variables
| Name | Exposed to browser |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes (safe with RLS) |
| `SUPABASE_SECRET_KEY` | **no**, server only |
| `NEXT_PUBLIC_SITE_URL` | yes |

## 5. Build phases

| Phase | Scope | Done when |
|---|---|---|
| 1 Foundation | Scaffold, tokens, layout, navigation, types, fixtures | `npm run build` passes |
| 2 Frontend | Home, four doors, Speak Booth, remaining pages | Checked on desktop and mobile, both themes |
| 3 Database | Supabase project, migrations, RLS, seed, types | Security advisors clean |
| 4 Backend | Auth, data swap, actions, dashboard, admin | Each form writes a row; RLS tested |
| 5 Quality | Accessibility, performance, smoke tests | Targets in section 1 met |
| 6 Deploy | GitHub, Vercel (region `bom1`), env vars, auth URLs | Live URL passes smoke tests |
| 7 Submission | Docs, AI disclosure, video script, `.docx`, Drive folder | Round 1 checklist complete |

Every phase ends with type check, lint and build.

## 6. Deployment notes and risks
- Needed from the owner: GitHub and Vercel accounts and sign-in. `gh`, `vercel`, `supabase` CLIs and Docker are not installed, so the database is hosted Supabase, not local.
- A free Supabase project pauses after about a week without activity. Check it before judging.
- Vercel's free Hobby plan is for non-commercial use. Adoption by InteractUp would need a paid plan.
- Public figures such as member counts are self-reported and inconsistent across sources. Label them and confirm with InteractUp; invent no testimonials or partners.
- The footer states this is a hackathon redesign concept until InteractUp adopts it.
- The repo root holds `frontend/`, `backend/` and `docs/`; Vercel's Root Directory is `frontend`.

## 7. Documentation hook
Observed on the live site on 3 December 2026: a console error, `ReferenceError: coEdPeers is not defined` in `app.js`. Useful in the "why redesign" section.
