-- InteractUp schema: tables, enums, indexes. RLS and functions follow in later migrations.

create schema if not exists private;

-- Enums -------------------------------------------------------------------
create type public.app_role as enum ('member', 'admin');
create type public.circle_tag as enum ('speaking', 'wellness', 'skills', 'startup', 'creative', 'career');
create type public.event_kind as enum ('competition', 'workshop', 'challenge', 'meetup');
create type public.event_format as enum ('Online', 'In person');
create type public.event_status as enum ('draft', 'published', 'cancelled');
create type public.prompt_difficulty as enum ('warm-up', 'steady', 'stretch');
create type public.activity_kind as enum ('speak', 'event', 'quiz');
create type public.pitch_stage as enum ('idea', 'prototype', 'mvp', 'revenue');
create type public.pitch_need as enum ('feedback', 'cofounder', 'testers');
create type public.review_status as enum ('new', 'in_progress', 'closed');
create type public.inquiry_type as enum ('college', 'partner', 'coaching');

-- People ------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 80),
  college text check (char_length(college) <= 120),
  city text check (char_length(city) <= 80),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- Public content ----------------------------------------------------------
create table public.circles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text not null,
  format text not null default '',
  tags public.circle_tag[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 120),
  kind public.event_kind not null,
  starts_at timestamptz not null,
  city text not null,
  format public.event_format not null default 'Online',
  capacity int check (capacity is null or capacity > 0),
  summary text not null default '',
  details text[] not null default '{}',
  status public.event_status not null default 'draft',
  sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_status_starts_idx on public.events (status, starts_at);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  created_at timestamptz not null default now()
);
create index media_event_idx on public.media (event_id);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) <= 2000),
  published_at timestamptz,
  sample boolean not null default false,
  created_at timestamptz not null default now()
);
create index announcements_published_idx on public.announcements (published_at desc);

create table public.speak_prompts (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  difficulty public.prompt_difficulty not null,
  sort_order int not null default 0,
  active boolean not null default true
);

create table public.impact_stats (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value int not null,
  suffix text not null default '',
  source_note text not null,
  sort_order int not null default 0
);

-- Member data -------------------------------------------------------------
create table public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  answers jsonb not null,
  matched_circle_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);
create index quiz_results_user_idx on public.quiz_results (user_id, created_at desc);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) <= 120 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  college text not null default '' check (char_length(college) <= 120),
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);
create unique index event_registrations_event_email_key on public.event_registrations (event_id, lower(email));
create index event_registrations_user_idx on public.event_registrations (user_id);

create table public.speak_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  prompt_id uuid references public.speak_prompts (id) on delete set null,
  prompt_text text not null,
  duration_s numeric(6, 2) not null check (duration_s >= 0 and duration_s <= 600),
  metrics jsonb not null,
  score int not null check (score between 0 and 100),
  created_at timestamptz not null default now()
);
create index speak_attempts_user_idx on public.speak_attempts (user_id, created_at desc);
create index speak_attempts_prompt_idx on public.speak_attempts (prompt_id);

create table public.activity_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  activity_date date not null,
  kind public.activity_kind not null,
  created_at timestamptz not null default now(),
  primary key (user_id, activity_date, kind)
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^IU-[A-Z0-9]+-[A-Z0-9]+$'),
  user_id uuid references auth.users (id) on delete set null,
  holder_name text not null,
  title text not null,
  streak_days int not null check (streak_days > 0),
  issued_at timestamptz not null default now()
);
create index certificates_user_idx on public.certificates (user_id);

create table public.pitches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) <= 120 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  title text not null check (char_length(title) between 3 and 80),
  summary text not null check (char_length(summary) between 30 and 1200),
  stage public.pitch_stage not null,
  looking_for public.pitch_need not null,
  status public.review_status not null default 'new',
  created_at timestamptz not null default now()
);
create index pitches_user_idx on public.pitches (user_id);
create index pitches_created_idx on public.pitches (created_at desc);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  type public.inquiry_type not null,
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) <= 120 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  org text not null default '' check (char_length(org) <= 120),
  message text not null check (char_length(message) between 10 and 1500),
  status public.review_status not null default 'new',
  created_at timestamptz not null default now()
);
create index inquiries_user_idx on public.inquiries (user_id);
create index inquiries_created_idx on public.inquiries (created_at desc);

-- Abuse control: written only by public.check_rate_limit.
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count int not null default 0,
  primary key (key, window_start)
);
