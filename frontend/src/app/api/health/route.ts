import { connection } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

/** Liveness plus a cheap database round trip. Always 200 so uptime checks see the app; `database` says the rest. */
export async function GET() {
  await connection();
  const started = Date.now();
  let database: "ok" | "error" | "not_configured" = "not_configured";
  let detail: string | undefined;

  const db = createPublicClient();
  if (db) {
    try {
      const { error } = await db.from("circles").select("id", { head: true, count: "exact" }).limit(1);
      database = error ? "error" : "ok";
      if (error) detail = error.message;
    } catch (err) {
      database = "error";
      detail = err instanceof Error ? err.message : "unknown error";
    }
  }

  return Response.json(
    {
      status: "ok",
      database,
      ...(detail ? { detail } : {}),
      supabaseConfigured: supabaseConfigured(),
      latencyMs: Date.now() - started,
      time: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
