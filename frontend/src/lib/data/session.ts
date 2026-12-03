import "server-only";
// Request-time reads that depend on the signed-in user. They read cookies, so callers must
// render them inside <Suspense>. RLS decides what each query can see.
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { toEvent, toSpeakAttempt } from "./mappers";
import type { Tables } from "@/lib/supabase/database.types";
import type { InteractEvent, SpeakAttempt } from "@/lib/types";

export type SessionUser = { id: string; email: string; name: string; isAdmin: boolean };

/** The signed-in user, or null. Deduplicated per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims?.sub) return null;
    const id = data.claims.sub;
    const [{ data: profile }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", id),
    ]);
    const email = typeof data.claims.email === "string" ? data.claims.email : "";
    return {
      id,
      email,
      name: profile?.full_name || email.split("@")[0] || "Member",
      isAdmin: (roles ?? []).some((r) => r.role === "admin"),
    };
  } catch {
    return null;
  }
});

/** Guests go to sign in; signed-in members who are not admins get a 404. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!user.isAdmin) notFound();
  return user;
}

export type MyRegistration = { id: string; createdAt: string; event: InteractEvent | null };
export type MyCertificate = { code: string; title: string; streakDays: number; issuedAt: string };
export type MyDashboard = {
  user: SessionUser;
  attempts: SpeakAttempt[];
  streak: number;
  certificates: MyCertificate[];
  registrations: MyRegistration[];
};

export async function getMyDashboard(): Promise<MyDashboard | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  if (!supabase) return null;
  const [attempts, streak, certs, regs] = await Promise.all([
    supabase.from("speak_attempts").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
    supabase.rpc("my_streak"),
    supabase.from("certificates").select("code, title, streak_days, issued_at").eq("user_id", user.id).order("issued_at", { ascending: false }),
    supabase
      .from("event_registrations")
      .select("id, created_at, events(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);
  return {
    user,
    attempts: (attempts.data ?? []).map(toSpeakAttempt),
    streak: streak.data ?? 0,
    certificates: (certs.data ?? []).map((c) => ({ code: c.code, title: c.title, streakDays: c.streak_days, issuedAt: c.issued_at })),
    registrations: (regs.data ?? []).map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      event: r.events ? toEvent(r.events as Tables<"events">) : null,
    })),
  };
}

// Admin reads ------------------------------------------------------------------

export type AdminData = {
  inquiries: Tables<"inquiries">[];
  pitches: Tables<"pitches">[];
  registrations: (Tables<"event_registrations"> & { eventTitle: string })[];
  events: Tables<"events">[];
  announcements: Tables<"announcements">[];
};

export async function getAdminData(): Promise<AdminData> {
  await requireAdmin();
  const supabase = await createClient();
  if (!supabase) notFound();
  const [inquiries, pitches, registrations, events, announcements] = await Promise.all([
    supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("pitches").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("event_registrations").select("*, events(title)").order("created_at", { ascending: false }).limit(500),
    supabase.from("events").select("*").order("starts_at", { ascending: false }),
    supabase.from("announcements").select("*").order("created_at", { ascending: false }),
  ]);
  return {
    inquiries: inquiries.data ?? [],
    pitches: pitches.data ?? [],
    registrations: (registrations.data ?? []).map(({ events: ev, ...r }) => ({ ...r, eventTitle: ev?.title ?? "Unknown event" })),
    events: events.data ?? [],
    announcements: announcements.data ?? [],
  };
}
