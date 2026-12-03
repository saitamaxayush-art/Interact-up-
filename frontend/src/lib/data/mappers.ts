// Database rows to domain types. A schema change that breaks a mapping fails the type check.
import type { Database, Tables } from "@/lib/supabase/database.types";
import type {
  Announcement,
  Certificate,
  Circle,
  ImpactStat,
  InteractEvent,
  SpeakAttempt,
  SpeakMetrics,
  SpeakPrompt,
} from "@/lib/types";

type Fn<N extends keyof Database["public"]["Functions"]> = Database["public"]["Functions"][N]["Returns"];

export function toCircle(r: Tables<"circles">): Circle {
  return { id: r.id, slug: r.slug, name: r.name, summary: r.summary, format: r.format, tags: r.tags };
}

export function toEvent(r: Tables<"events">): InteractEvent {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    kind: r.kind,
    startsAt: r.starts_at,
    city: r.city,
    format: r.format,
    capacity: r.capacity,
    summary: r.summary,
    details: r.details,
    sample: r.sample,
  };
}

export function toAnnouncement(r: Tables<"announcements">): Announcement {
  return { id: r.id, title: r.title, body: r.body, publishedAt: r.published_at ?? r.created_at, sample: r.sample };
}

export function toSpeakPrompt(r: Tables<"speak_prompts">): SpeakPrompt {
  return { id: r.id, text: r.text, difficulty: r.difficulty };
}

export function toImpactStat(r: Tables<"impact_stats">): ImpactStat {
  return { id: r.id, value: r.value, suffix: r.suffix, label: r.label, sourceNote: r.source_note };
}

/** Codes starting IU-DEMO- are demonstration certificates. */
export function toCertificate(code: string, r: Fn<"verify_certificate">[number]): Certificate {
  return {
    code,
    holderName: r.holder_name,
    title: r.title,
    streakDays: r.streak_days,
    issuedAt: r.issued_at,
    sample: code.startsWith("IU-DEMO-"),
  };
}

export function toSpeakAttempt(r: Tables<"speak_attempts">): SpeakAttempt {
  return {
    id: r.id,
    promptId: r.prompt_id ?? "",
    promptText: r.prompt_text,
    createdAt: r.created_at,
    score: r.score,
    metrics: r.metrics as unknown as SpeakMetrics,
  };
}
