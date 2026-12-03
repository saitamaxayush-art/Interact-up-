"use server";
// Phase 1: actions validate input and return the shared Result shape, but do not persist.
// Phase 4 adds the Supabase insert, honeypot check and rate limit inside each function.
import { fieldErrors, inquirySchema, pitchSchema, rsvpSchema, signInSchema } from "@/lib/schemas";
import type { FormState } from "@/lib/types";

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

export async function submitInquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  const who = parsed.data.type === "college" ? "campus team" : parsed.data.type === "partner" ? "partnerships team" : "coaching team";
  return {
    ok: true,
    data: { message: `Thanks ${parsed.data.name.split(" ")[0]}. The ${who} will reply to ${parsed.data.email}.` },
  };
}

export async function submitPitch(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = pitchSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  return {
    ok: true,
    data: { message: `"${parsed.data.title}" is in the queue. Reviewers reply to ${parsed.data.email}.` },
  };
}

export async function registerForEvent(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, data: { message: "Thanks." } };
  const raw = entries(formData);
  const parsed = rsvpSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Some fields need a fix.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  return { ok: true, data: { message: `You're on the list, ${parsed.data.name.split(" ")[0]}. Details go to ${parsed.data.email}.` } };
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = entries(formData);
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Check your email and password.", fields: fieldErrors(parsed.error), values: keep(raw) };
  }
  return { ok: false, error: "Member accounts open soon. Try the Speak Booth as a guest in the meantime.", values: keep(raw) };
}
