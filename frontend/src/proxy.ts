import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only routes that read the session. Public pages stay static and skip the proxy;
  // Server Actions posted from those pages re-check the user themselves.
  matcher: ["/me/:path*", "/admin/:path*", "/login", "/signup", "/auth/:path*", "/forgot-password", "/reset-password", "/leaderboard", "/verify"],
};
