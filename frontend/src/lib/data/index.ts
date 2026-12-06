// Data access layer. Public reads come from Supabase through a cookie-less client inside
// "use cache", so pages stay prerenderable. Without Supabase settings, or when a query fails,
// every function returns the fixtures so the site (and `next build`) still works.
import { cacheLife, cacheTag } from "next/cache";
import {
  announcements as fxAnnouncements,
  certificates as fxCertificates,
  circles as fxCircles,
  events as fxEvents,
  impactStats as fxImpactStats,
  speakPrompts as fxSpeakPrompts,
  studentPrograms,
} from "./fixtures";
import { createPublicClient } from "@/lib/supabase/server";
import { TAGS } from "./tags";
import { streakBadgeFallback, toBadge, type Badge } from "@/lib/badges";
import { toAnnouncement, toCertificate, toCircle, toEvent, toImpactStat, toSpeakPrompt } from "./mappers";
import type {
  Announcement,
  Certificate,
  Circle,
  ImpactStat,
  InteractEvent,
  Program,
  SpeakPrompt,
} from "@/lib/types";

export { WHATSAPP_URL } from "./fixtures";
export { TAGS } from "./tags";

/** Runs a query; on any failure logs and returns null so callers fall back to fixtures. */
async function attempt<T>(label: string, run: () => Promise<T>): Promise<T | null> {
  try {
    return await run();
  } catch (err) {
    console.warn(`[data] ${label} failed, using fixtures:`, err instanceof Error ? err.message : err);
    return null;
  }
}

/** Fresh DB data lives for hours; a fixture fallback only for minutes so it heals quickly. */
function life(fromDb: boolean) {
  if (fromDb) cacheLife("hours");
  else cacheLife("minutes");
}

export async function getCircles(): Promise<Circle[]> {
  "use cache";
  cacheTag(TAGS.circles);
  const db = createPublicClient();
  const rows = db
    ? await attempt("circles", async () => {
        const { data, error } = await db.from("circles").select("*").order("sort_order");
        if (error) throw error;
        return data;
      })
    : null;
  life(rows !== null);
  return rows ? rows.map(toCircle) : fxCircles;
}

export async function getEvents(): Promise<InteractEvent[]> {
  "use cache";
  cacheTag(TAGS.events);
  const db = createPublicClient();
  const rows = db
    ? await attempt("events", async () => {
        const { data, error } = await db.from("events").select("*").eq("status", "published").order("starts_at");
        if (error) throw error;
        return data;
      })
    : null;
  life(rows !== null);
  return rows ? rows.map(toEvent) : [...fxEvents].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function getEvent(slug: string): Promise<InteractEvent | null> {
  "use cache";
  cacheTag(TAGS.events, TAGS.event(slug));
  const db = createPublicClient();
  const row = db
    ? await attempt("event", async () => {
        const { data, error } = await db.from("events").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
        if (error) throw error;
        return { data };
      })
    : null;
  life(row !== null);
  if (row) return row.data ? toEvent(row.data) : null;
  return fxEvents.find((e) => e.slug === slug) ?? null;
}

export async function getAnnouncements(): Promise<Announcement[]> {
  "use cache";
  cacheTag(TAGS.announcements);
  const db = createPublicClient();
  const rows = db
    ? await attempt("announcements", async () => {
        const { data, error } = await db
          .from("announcements")
          .select("*")
          .not("published_at", "is", null)
          .order("published_at", { ascending: false })
          .limit(20);
        if (error) throw error;
        return data;
      })
    : null;
  life(rows !== null);
  return rows ? rows.map(toAnnouncement) : fxAnnouncements;
}

export async function getSpeakPrompts(): Promise<SpeakPrompt[]> {
  "use cache";
  cacheTag(TAGS.speakPrompts);
  const db = createPublicClient();
  const rows = db
    ? await attempt("speak_prompts", async () => {
        const { data, error } = await db.from("speak_prompts").select("*").eq("active", true).order("sort_order");
        if (error) throw error;
        return data;
      })
    : null;
  life(rows !== null);
  return rows && rows.length > 0 ? rows.map(toSpeakPrompt) : fxSpeakPrompts;
}

export async function getImpactStats(): Promise<ImpactStat[]> {
  "use cache";
  cacheTag(TAGS.impactStats);
  const db = createPublicClient();
  const rows = db
    ? await attempt("impact_stats", async () => {
        const { data, error } = await db.from("impact_stats").select("*").order("sort_order");
        if (error) throw error;
        return data;
      })
    : null;
  life(rows !== null);
  return rows ? rows.map(toImpactStat) : fxImpactStats;
}

export async function getStudentPrograms(): Promise<Program[]> {
  // Programme copy is editorial and lives in the codebase.
  return studentPrograms;
}

/** The badge catalog: the streak ladder plus any event and special badges admins have made. */
export async function getBadges(): Promise<Badge[]> {
  "use cache";
  cacheTag(TAGS.badges);
  const db = createPublicClient();
  const rows = db
    ? await attempt("badges", async () => {
        const { data, error } = await db.from("badges").select("*").order("kind").order("sort_order");
        if (error) throw error;
        return data;
      })
    : null;
  life(rows !== null);
  return rows ? rows.map(toBadge) : streakBadgeFallback;
}

/** Public certificate lookup: returns only what a verifier needs to see. */
export async function verifyCertificate(code: string): Promise<Certificate | null> {
  const normalised = code.trim().toUpperCase();
  if (!/^IU-[A-Z0-9]+-[A-Z0-9]+$/.test(normalised)) return null;
  return lookupCertificate(normalised);
}

async function lookupCertificate(code: string): Promise<Certificate | null> {
  "use cache";
  cacheTag(TAGS.certificate(code));
  const db = createPublicClient();
  const res = db
    ? await attempt("verify_certificate", async () => {
        const { data, error } = await db.rpc("verify_certificate", { p_code: code });
        if (error) throw error;
        return { row: data?.[0] ?? null };
      })
    : null;
  life(res !== null);
  if (res) return res.row ? toCertificate(code, res.row) : null;
  return fxCertificates.find((c) => c.code === code) ?? null;
}
