import "server-only";
// Request-time reads that depend on the signed-in user. They read cookies, so callers must
// render them inside <Suspense>. RLS decides what each query can see.
import { cache } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { toEvent, toSpeakAttempt } from "./mappers";
import type { Tables } from "@/lib/supabase/database.types";
import type { InteractEvent, SpeakAttempt } from "@/lib/types";
import { toBadge, type Badge, type EarnedBadge } from "@/lib/badges";

export type SessionUser = { id: string; email: string; name: string; isAdmin: boolean };

/** The signed-in user, or null. Deduplicated per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  // Session checks read the clock (token expiry), so they must run per request, never in a prerender.
  await io();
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

/** Just enough to draw the header's profile circle: signed in or not, and a name for the initial. */
export const getHeaderIdentity = cache(async (): Promise<{ name: string } | null> => {
  await io();
  const supabase = await createClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims?.sub) return null;
    const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", data.claims.sub).maybeSingle();
    const email = typeof data.claims.email === "string" ? data.claims.email : "";
    return { name: profile?.full_name || email.split("@")[0] || "Member" };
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
  badges: EarnedBadge[];
  profile: { fullName: string; college: string; showOnLeaderboard: boolean; joinedAt: string };
  rank: number | null;
};

export async function getMyDashboard(): Promise<MyDashboard | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  if (!supabase) return null;
  const [attempts, streak, certs, regs, earned, profile, board] = await Promise.all([
    supabase.from("speak_attempts").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
    supabase.rpc("my_streak"),
    supabase.from("certificates").select("code, title, streak_days, issued_at").eq("user_id", user.id).order("issued_at", { ascending: false }),
    supabase
      .from("event_registrations")
      .select("id, created_at, events(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("user_badges").select("awarded_at, badges(*)").eq("user_id", user.id).order("awarded_at", { ascending: false }),
    supabase.from("profiles").select("full_name, college, show_on_leaderboard, created_at").eq("id", user.id).maybeSingle(),
    supabase.rpc("leaderboard", { p_limit: 200 }),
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
    badges: (earned.data ?? [])
      .filter((b) => b.badges)
      .map((b) => ({ ...toBadge(b.badges as Tables<"badges">), awardedAt: b.awarded_at })),
    profile: {
      fullName: profile.data?.full_name ?? "",
      college: profile.data?.college ?? "",
      showOnLeaderboard: profile.data?.show_on_leaderboard ?? true,
      joinedAt: profile.data?.created_at ?? new Date().toISOString(),
    },
    rank: (board.data ?? []).find((r) => r.is_me)?.rank ?? null,
  };
}

// Admin reads ------------------------------------------------------------------

export type AdminData = {
  inquiries: Tables<"inquiries">[];
  pitches: Tables<"pitches">[];
  registrations: (Tables<"event_registrations"> & { eventTitle: string })[];
  events: Tables<"events">[];
  announcements: Tables<"announcements">[];
  badges: (Badge & { eventId: string | null; holders: number })[];
};

export async function getAdminData(): Promise<AdminData> {
  await requireAdmin();
  const supabase = await createClient();
  if (!supabase) notFound();
  const [inquiries, pitches, registrations, events, announcements, badges, awards] = await Promise.all([
    supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("pitches").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("event_registrations").select("*, events(title)").order("created_at", { ascending: false }).limit(500),
    supabase.from("events").select("*").order("starts_at", { ascending: false }),
    supabase.from("announcements").select("*").order("created_at", { ascending: false }),
    supabase.from("badges").select("*").order("kind").order("sort_order").order("created_at"),
    supabase.from("user_badges").select("badge_slug"),
  ]);
  const holders = new Map<string, number>();
  for (const a of awards.data ?? []) holders.set(a.badge_slug, (holders.get(a.badge_slug) ?? 0) + 1);
  return {
    inquiries: inquiries.data ?? [],
    pitches: pitches.data ?? [],
    registrations: (registrations.data ?? []).map(({ events: ev, ...r }) => ({ ...r, eventTitle: ev?.title ?? "Unknown event" })),
    events: events.data ?? [],
    announcements: announcements.data ?? [],
    badges: (badges.data ?? []).map((b) => ({ ...toBadge(b), eventId: b.event_id, holders: holders.get(b.slug) ?? 0 })),
  };
}
