// Data access layer. Phase 1 returns fixtures; Phase 4 swaps these bodies for Supabase queries
// without changing the signatures the UI depends on.
import {
  announcements,
  certificates,
  circles,
  events,
  impactStats,
  speakPrompts,
  studentPrograms,
} from "./fixtures";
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

export async function getCircles(): Promise<Circle[]> {
  return circles;
}

export async function getEvents(): Promise<InteractEvent[]> {
  return [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function getEvent(slug: string): Promise<InteractEvent | null> {
  return events.find((e) => e.slug === slug) ?? null;
}

export async function getAnnouncements(): Promise<Announcement[]> {
  return announcements;
}

export async function getSpeakPrompts(): Promise<SpeakPrompt[]> {
  return speakPrompts;
}

export async function getImpactStats(): Promise<ImpactStat[]> {
  return impactStats;
}

export async function getStudentPrograms(): Promise<Program[]> {
  return studentPrograms;
}

/** Public certificate lookup: returns only what a verifier needs to see. */
export async function verifyCertificate(code: string): Promise<Certificate | null> {
  const normalised = code.trim().toUpperCase();
  return certificates.find((c) => c.code === normalised) ?? null;
}
