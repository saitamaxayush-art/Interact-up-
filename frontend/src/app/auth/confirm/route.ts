import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Landing point for email links that carry a token hash (custom Supabase email templates:
 * {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=...). Works even when the link
 * is opened in a different browser from the one that asked for it.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const fallback = type === "recovery" ? "/reset-password" : "/me";
  const nextParam = url.searchParams.get("next") ?? fallback;
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : fallback;

  const supabase = await createClient();
  if (tokenHash && type && supabase) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL(`/login?error=link`, url.origin));
}
