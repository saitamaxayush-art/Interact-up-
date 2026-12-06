"use server";
// Server Actions. Each validates with Zod, re-checks the user itself (never trusting the
// client), and returns the shared Result shape. Public forms also run a honeypot and a
// database-backed rate limit. Without Supabase settings they validate and confirm only.
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { fieldErrors, inquirySchema, pitchSchema, rsvpSchema, signInSchema } from "@/lib/schemas";
import { createClient, type ServerSupabase } from "@/lib/supabase/server";
import { TAGS } from "@/lib/data/tags";
import type { FormState, Result } from "@/lib/types";
import { toBadge, type Badge } from "@/lib/badges";
import {
  announcementSchema,
  awardEmailSchema,
  awardEventSchema,
  badgeSchema,
  emailOnlySchema,
  eventSchema,
  newPasswordSchema,
  profileSchema,
  quizResultSchema,
  reviewStatusSchema,
  signUpSchema,
  speakAttemptSchema,
} from "./schemas";

function isBot(formData: FormData) {
  // Honeypot: real visitors never see or fill this field.
  return String(formData.get("company_website") ?? "").length > 0;
}

function entries(formData: FormData): Record<string, string> {
  return Object.fromEntries(
    [...formData.entries()]
      .filter(([k, v]) => !k.startsWith("$") && k !== "company_website" && typeof v === "string")
      .map(([k, v]) => [k, String(v)]),
  );
}

/** Echo back what was typed (never passwords) so the form can refill after React resets it. */
function keep(values: Record<string, string>) {
  const { password: _omit, ...rest } = values;
  void _omit;
  return rest;
}

const TRY_AGAIN = "We could not save that just now. Please try again in a minute.";
const SLOW_DOWN = "That is a lot of tries in a short time. Please wait a few minutes and send it again.";

/** Hashed client address, so rate-limit keys never store a raw IP. */
async function clientKey(scope: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return `${scope}:ip:${createHash("sha256").update(ip).digest("hex").slice(0, 32)}`;
}

/** True when allowed. Fails open on a database error so a hiccup never blocks a real visitor. */
async function underLimit(supabase: ServerSupabase, key: string, max: number, windowSeconds: number) {
  const { data, error } = await supabase.rpc("check_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
  if (error) return true;
  return data === true;
}

async function signedInUserId(supabase: ServerSupabase) {
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
}

// Public forms ---------------------------------------------------------------

export async function submitInquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  const d = parsed.data;
  const supabase = await createClient();
  if (supabase) {
    if (!(await underLimit(supabase, await clientKey("inquiry"), 5, 600))) {
      return { ok: false, error: SLOW_DOWN, values: keep(raw) };
    }
    const { data, error } = await supabase.rpc("submit_inquiry", {
      p_type: d.type,
      p_name: d.name,
      p_email: d.email,
      p_org: d.org,
      p_message: d.message,
    });
    if (error) return { ok: false, error: TRY_AGAIN, values: keep(raw) };
    if (data === "rate_limited") return { ok: false, error: SLOW_DOWN, values: keep(raw) };
  }
  return {
    ok: true,
    data: { message: `Thanks ${d.name.split(" ")[0]}. We've received your message and will be in touch at ${d.email}.` },
  };
}

export async function submitPitch(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = pitchSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  const d = parsed.data;
  const supabase = await createClient();
  if (supabase) {
    if (!(await underLimit(supabase, await clientKey("pitch"), 5, 600))) {
      return { ok: false, error: SLOW_DOWN, values: keep(raw) };
    }
    const { data, error } = await supabase.rpc("submit_pitch", {
      p_name: d.name,
      p_email: d.email,
      p_title: d.title,
      p_summary: d.summary,
      p_stage: d.stage,
      p_looking_for: d.lookingFor,
    });
    if (error) return { ok: false, error: TRY_AGAIN, values: keep(raw) };
    if (data === "rate_limited") return { ok: false, error: SLOW_DOWN, values: keep(raw) };
  }
  return {
    ok: true,
    data: { message: `"${d.title}" is in the queue. We'll be in touch at ${d.email}.` },
  };
}

export async function registerForEvent(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = rsvpSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  const d = parsed.data;
  const first = d.name.split(" ")[0];
  const supabase = await createClient();
  if (supabase) {
    if (!(await underLimit(supabase, await clientKey("rsvp"), 10, 600))) {
      return { ok: false, error: SLOW_DOWN, values: keep(raw) };
    }
    const { data, error } = await supabase.rpc("register_for_event", {
      p_slug: d.eventSlug,
      p_name: d.name,
      p_email: d.email,
      p_college: d.college,
    });
    if (error) return { ok: false, error: TRY_AGAIN, values: keep(raw) };
    switch (data) {
      case "registered":
        break;
      case "duplicate":
        return { ok: true, data: { message: `You're already on the list, ${first}. See you there.` } };
      case "full":
        return { ok: false, error: "This event is full. Keep an eye on the events page for the next one.", values: keep(raw) };
      case "closed":
        return { ok: false, error: "Registration for this event has closed.", values: keep(raw) };
      case "not_found":
        return { ok: false, error: "We could not find this event. It may have been moved or cancelled.", values: keep(raw) };
      case "rate_limited":
        return { ok: false, error: SLOW_DOWN, values: keep(raw) };
      default:
        return { ok: false, error: TRY_AGAIN, values: keep(raw) };
    }
  }
  return { ok: true, data: { message: `You're on the list, ${first}. We'll be in touch at ${d.email} with details.` } };
}

// Auth -------------------------------------------------------------------------

const ACCOUNTS_OFF = "Member accounts are switched off on this copy of the site. Try the Speak Booth as a guest.";

/** Where email links should land: the configured public site, else the address this request came to. */
async function siteOrigin() {
  const h = await headers();
  const fromRequest = h.get("origin") || (h.get("host") ? `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}` : "");
  // Local testing keeps links on localhost even when the public URL is configured.
  if (fromRequest.startsWith("http://localhost") || fromRequest.startsWith("http://127.0.0.1")) return fromRequest;
  return process.env.NEXT_PUBLIC_SITE_URL || fromRequest;
}

function safeNext(value: string | undefined) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/me";
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = entries(formData);
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Check your email and password.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: ACCOUNTS_OFF, values: keep(raw) };
  if (!(await underLimit(supabase, await clientKey("signin"), 10, 600))) {
    return { ok: false, error: SLOW_DOWN, values: keep(raw) };
  }
  const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error) {
    const msg =
      error.code === "email_not_confirmed"
        ? "Confirm your email first. Use the link we sent you, or resend it below."
        : error.code === "over_request_rate_limit"
          ? SLOW_DOWN
          : "That email and password do not match.";
    return { ok: false, error: msg, values: keep(raw) };
  }
  redirect(safeNext(raw.next));
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: ACCOUNTS_OFF, values: keep(raw) };
  if (!(await underLimit(supabase, await clientKey("signup"), 5, 3600))) {
    return { ok: false, error: SLOW_DOWN, values: keep(raw) };
  }
  const origin = await siteOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.name },
      emailRedirectTo: origin ? `${origin}/auth/callback?next=/me` : undefined,
    },
  });
  if (error) {
    const msg =
      error.code === "user_already_exists"
        ? "An account with this email already exists. Sign in instead."
        : error.code === "weak_password"
          ? "Pick a stronger password: longer, and not a common one."
          : error.code === "over_email_send_rate_limit"
            ? "Too many emails have gone out in the last hour. Please try again a little later."
            : "We could not create your account just now. Please try again.";
    return { ok: false, error: msg, values: keep(raw) };
  }
  // Supabase returns a user with no identities when the email is already registered and confirmed.
  if (data.user && data.user.identities?.length === 0) {
    return { ok: false, error: "An account with this email already exists. Sign in instead.", values: keep(raw) };
  }
  if (!data.session) {
    return { ok: true, data: { message: `Almost there. Check ${parsed.data.email} for a link to confirm your account.` } };
  }
  redirect("/me");
}

/** Sends a password reset link. Always answers the same way so it never reveals who has an account. */
export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = emailOnlySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Enter your email.", fields: fieldErrors(parsed.error), values: raw };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: ACCOUNTS_OFF, values: raw };
  if (!(await underLimit(supabase, await clientKey("reset"), 5, 3600))) return { ok: false, error: SLOW_DOWN, values: raw };
  const origin = await siteOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });
  if (error?.code === "over_email_send_rate_limit") return { ok: false, error: "Too many emails have gone out in the last hour. Please try again later.", values: raw };
  return { ok: true, data: { message: `If ${parsed.data.email} has an account, a reset link is on its way. It works once and expires in an hour.` } };
}

/** Sends the sign-up confirmation email again. */
export async function resendConfirmation(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = emailOnlySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Enter your email.", fields: fieldErrors(parsed.error), values: raw };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: ACCOUNTS_OFF, values: raw };
  if (!(await underLimit(supabase, await clientKey("resend"), 5, 3600))) return { ok: false, error: SLOW_DOWN, values: raw };
  const origin = await siteOrigin();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/me` },
  });
  if (error?.code === "over_email_send_rate_limit") return { ok: false, error: "Too many emails have gone out in the last hour. Please try again later.", values: raw };
  return { ok: true, data: { message: `If ${parsed.data.email} is waiting for confirmation, a new link is on its way.` } };
}

/** Sets a new password for the signed-in member: after a reset link, or from their profile. */
export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = entries(formData);
  const parsed = newPasswordSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error) };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: ACCOUNTS_OFF };
  const uid = await signedInUserId(supabase);
  if (!uid) return { ok: false, error: "This reset link has expired. Ask for a new one." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    const msg =
      error.code === "same_password"
        ? "That is your current password. Pick a new one."
        : error.code === "weak_password"
          ? "Pick a stronger password: longer, and not a common one."
          : error.code === "reauthentication_needed"
            ? "For safety, sign in again and then change your password."
            : TRY_AGAIN;
    return { ok: false, error: msg };
  }
  return { ok: true, data: { message: "Password changed. You're signed in." } };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}

/**
 * Does nothing. The page calls it the moment a visitor starts something (a booth round, the quiz, a
 * form), which wakes the serverless function that will handle the real save a few seconds later.
 * Without it, the first save after the site has been idle waits several seconds for a cold start.
 */
export async function warmUp(): Promise<void> {}

// Member saves ---------------------------------------------------------------------

export type SaveResult = Result<{ saved: boolean; streakDays: number | null; certificateCode: string | null; newBadges: Badge[] }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const GUEST: SaveResult = { ok: true, data: { saved: false, streakDays: null, certificateCode: null, newBadges: [] } };

/** Turns record_activity's answer into what the page shows: the streak, a new certificate and new badges. */
async function rewards(supabase: ServerSupabase, act: { streak_days: number; certificate_code: string | null; new_badges: string[] | null }[] | null): Promise<SaveResult> {
  const row = act?.[0];
  const slugs = row?.new_badges ?? [];
  let newBadges: Badge[] = [];
  if (slugs.length) {
    const { data } = await supabase.from("badges").select("*").in("slug", slugs).order("sort_order");
    newBadges = (data ?? []).map(toBadge);
  }
  return { ok: true, data: { saved: true, streakDays: row?.streak_days ?? null, certificateCode: row?.certificate_code ?? null, newBadges } };
}

/** Saves a Speak Booth round for a signed-in member and counts today toward the streak. Guests get saved: false. */
export async function saveSpeakAttempt(input: unknown): Promise<SaveResult> {
  const parsed = speakAttemptSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "That scorecard could not be read." };
  const supabase = await createClient();
  if (!supabase) return GUEST;
  const uid = await signedInUserId(supabase);
  if (!uid) return GUEST;
  if (!(await underLimit(supabase, `attempt:${uid}`, 60, 3600))) return { ok: false, error: SLOW_DOWN };

  const d = parsed.data;
  const { error } = await supabase.from("speak_attempts").insert({
    user_id: uid,
    prompt_id: UUID.test(d.promptId) ? d.promptId : null,
    prompt_text: d.promptText,
    duration_s: Math.round(d.metrics.durationS * 100) / 100,
    metrics: d.metrics,
    score: d.score,
  });
  if (error) return { ok: false, error: TRY_AGAIN };
  const { data: act } = await supabase.rpc("record_activity", { p_kind: "speak" });
  return rewards(supabase, act);
}

/** Saves a circle quiz result for a signed-in member. Guests get saved: false. */
export async function saveQuizResult(input: unknown): Promise<SaveResult> {
  const parsed = quizResultSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "That quiz result could not be read." };
  const supabase = await createClient();
  if (!supabase) return GUEST;
  const uid = await signedInUserId(supabase);
  if (!uid) return GUEST;
  if (!(await underLimit(supabase, `quiz:${uid}`, 20, 3600))) return { ok: false, error: SLOW_DOWN };

  const slugs = parsed.data.matchedSlugs;
  let ids: string[] = [];
  if (slugs.length) {
    const { data: circles } = await supabase.from("circles").select("id, slug").in("slug", slugs);
    ids = slugs.map((s) => circles?.find((c) => c.slug === s)?.id).filter((v): v is string => Boolean(v));
  }
  const { error } = await supabase.from("quiz_results").insert({ user_id: uid, answers: parsed.data.answers, matched_circle_ids: ids });
  if (error) return { ok: false, error: TRY_AGAIN };
  const { data: act } = await supabase.rpc("record_activity", { p_kind: "quiz" });
  return rewards(supabase, act);
}

/** A member updates their name, college and whether they appear on the leaderboard. */
export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = entries(formData);
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: raw };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: TRY_AGAIN, values: raw };
  const uid = await signedInUserId(supabase);
  if (!uid) return { ok: false, error: "Sign in again to save your profile.", values: raw };
  const { fullName, college, showOnLeaderboard } = parsed.data;
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, college: college || null, show_on_leaderboard: showOnLeaderboard })
    .eq("id", uid);
  if (error) return { ok: false, error: TRY_AGAIN, values: raw };
  return { ok: true, data: { message: "Profile saved." } };
}

// Admin ---------------------------------------------------------------------------

/** Re-checks the admin role server-side. RLS enforces the same rule in the database. */
async function adminClient(): Promise<ServerSupabase | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const uid = await signedInUserId(supabase);
  if (!uid) return null;
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid).eq("role", "admin").maybeSingle();
  return data ? supabase : null;
}

const NOT_ALLOWED = "Only admins can do that. Sign in with an admin account.";

export async function updateInquiryStatus(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = reviewStatusSchema.safeParse(entries(formData));
  if (!parsed.success) return { ok: false, error: "Pick a status." };
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: NOT_ALLOWED };
  const { error } = await supabase.from("inquiries").update({ status: parsed.data.status }).eq("id", parsed.data.id);
  if (error) return { ok: false, error: TRY_AGAIN };
  return { ok: true, data: { message: "Saved" } };
}

export async function updatePitchStatus(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = reviewStatusSchema.safeParse(entries(formData));
  if (!parsed.success) return { ok: false, error: "Pick a status." };
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: NOT_ALLOWED };
  const { error } = await supabase.from("pitches").update({ status: parsed.data.status }).eq("id", parsed.data.id);
  if (error) return { ok: false, error: TRY_AGAIN };
  return { ok: true, data: { message: "Saved" } };
}

export async function saveEvent(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = entries(formData);
  const parsed = eventSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: raw };
  }
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: NOT_ALLOWED, values: raw };
  const { id, startsAt, ...rest } = parsed.data;
  const row = { ...rest, starts_at: startsAt };

  let oldSlug: string | null = null;
  if (id) {
    const { data: existing } = await supabase.from("events").select("slug").eq("id", id).maybeSingle();
    oldSlug = existing?.slug ?? null;
  }
  const { error } = id ? await supabase.from("events").update(row).eq("id", id) : await supabase.from("events").insert(row);
  if (error) {
    const dup = error.code === "23505";
    const msg = dup ? "Another event already uses that slug." : TRY_AGAIN;
    return { ok: false, error: msg, fields: dup ? { slug: msg } : undefined, values: raw };
  }
  updateTag(TAGS.events);
  updateTag(TAGS.event(row.slug));
  if (oldSlug && oldSlug !== row.slug) updateTag(TAGS.event(oldSlug));
  return { ok: true, data: { message: id ? `Saved "${row.title}".` : `Created "${row.title}".` } };
}

export async function saveAnnouncement(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = entries(formData);
  const parsed = announcementSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: raw };
  }
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: NOT_ALLOWED, values: raw };
  const { id, published, title, body, sample } = parsed.data;

  let publishedAt: string | null = published ? new Date().toISOString() : null;
  if (id && published) {
    // Keep the original date when an already published announcement is edited.
    const { data: existing } = await supabase.from("announcements").select("published_at").eq("id", id).maybeSingle();
    publishedAt = existing?.published_at ?? publishedAt;
  }
  const row = { title, body, sample, published_at: publishedAt };
  const { error } = id ? await supabase.from("announcements").update(row).eq("id", id) : await supabase.from("announcements").insert(row);
  if (error) return { ok: false, error: TRY_AGAIN, values: raw };
  updateTag(TAGS.announcements);
  return { ok: true, data: { message: id ? `Saved "${title}".` : `Created "${title}".` } };
}

/** Creates or edits an event or special badge. Streak badges are fixed by the ladder. */
export async function saveBadge(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = entries(formData);
  const parsed = badgeSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: raw };
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: NOT_ALLOWED, values: raw };
  const { id, slug, name, description, kind, eventId, color } = parsed.data;
  const row = { slug, name, description, kind, color, event_id: eventId || null, streak_days: null };
  const { error } = id ? await supabase.from("badges").update(row).eq("slug", id).neq("kind", "streak") : await supabase.from("badges").insert(row);
  if (error) {
    const dup = error.code === "23505";
    const msg = dup ? "Another badge already uses that slug." : TRY_AGAIN;
    return { ok: false, error: msg, fields: dup ? { slug: msg } : undefined, values: raw };
  }
  updateTag(TAGS.badges);
  return { ok: true, data: { message: id ? `Saved "${name}".` : `Created "${name}".` } };
}

/** Gives a badge to every signed-in member registered for the badge's event. */
export async function awardEventBadge(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = awardEventSchema.safeParse(entries(formData));
  if (!parsed.success) return { ok: false, error: "Choose a badge." };
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: NOT_ALLOWED };
  const { data, error } = await supabase.rpc("award_event_badge", { p_badge: parsed.data.badge });
  if (error) return { ok: false, error: error.message.includes("no event") ? "Link this badge to an event first." : TRY_AGAIN };
  const n = data ?? 0;
  return { ok: true, data: { message: n === 0 ? "No new members to award. Guests who registered without an account can't receive badges." : `Awarded to ${n} ${n === 1 ? "member" : "members"}.` } };
}

/** Gives a badge to one member by the email they signed up with. */
export async function awardBadgeByEmail(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = entries(formData);
  const parsed = awardEmailSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: raw };
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: NOT_ALLOWED, values: raw };
  const { data, error } = await supabase.rpc("award_badge_by_email", { p_badge: parsed.data.badge, p_email: parsed.data.email });
  if (error) {
    const msg = error.message.includes("no member") ? "No member has signed up with that email." : TRY_AGAIN;
    return { ok: false, error: msg, fields: { email: msg }, values: raw };
  }
  return { ok: true, data: { message: data ? "Badge awarded." : "That member already has this badge." } };
}
