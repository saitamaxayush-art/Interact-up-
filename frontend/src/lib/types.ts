// Domain types shared by the UI, the data layer and (from Phase 4) the database mapping.
// UI code imports from here and from lib/data and lib/actions only.

export type PaletteName =
  | "home"
  | "students"
  | "colleges"
  | "partners"
  | "community"
  | "speak"
  | "circles"
  | "events"
  | "streaks"
  | "launch"
  | "impact"
  | "paper";

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fields?: Record<string, string>; values?: Record<string, string> };

/** Initial state for forms driven by useActionState. */
export type FormState = Result<{ message: string }> | null;

export type Circle = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  format: string;
  tags: CircleTag[];
};

export type CircleTag =
  | "speaking"
  | "wellness"
  | "skills"
  | "startup"
  | "creative"
  | "career";

export type EventKind = "competition" | "workshop" | "challenge" | "meetup";

export type InteractEvent = {
  id: string;
  slug: string;
  title: string;
  kind: EventKind;
  startsAt: string; // ISO date
  city: string;
  format: "Online" | "In person";
  capacity: number | null;
  summary: string;
  details: string[];
  /** True while content is placeholder until real listings come from the database. */
  sample: boolean;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
  sample: boolean;
};

export type SpeakPrompt = {
  id: string;
  text: string;
  difficulty: "warm-up" | "steady" | "stretch";
};

export type SpeakMetrics = {
  durationS: number;
  speakingRatio: number; // 0..1, share of time with voice above threshold
  longestPauseS: number;
  pauses: number; // silences longer than 1.2s
  steadiness: number; // 0..1, higher means steadier volume
  words: number | null;
  wpm: number | null;
  fillers: number | null;
  transcript: string | null;
  mode: "voice" | "timer";
};

export type SpeakAttempt = {
  id: string;
  promptId: string;
  promptText: string;
  createdAt: string;
  score: number;
  metrics: SpeakMetrics;
};

export type Certificate = {
  code: string;
  holderName: string;
  title: string;
  streakDays: number;
  issuedAt: string;
  sample: boolean;
};

export type ImpactStat = {
  id: string;
  value: number;
  suffix: string;
  label: string;
  sourceNote: string;
};

export type Program = {
  id: string;
  name: string;
  who: string;
  what: string;
  cadence: string;
  href: string;
};

export type InquiryType = "college" | "partner" | "coaching";
