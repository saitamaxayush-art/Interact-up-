import Link from "next/link";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { StarBadge } from "@/components/art/stickers";

type Row = { rank: number; display_name: string; college: string | null; badges: number; streak: number; is_me: boolean };

const podium = [
  { place: 1, bg: "#ffc531", lift: "sm:-translate-y-8", order: "sm:order-2" },
  { place: 2, bg: "#d9d4c7", lift: "", order: "sm:order-1" },
  { place: 3, bg: "#e49a5c", lift: "sm:translate-y-6", order: "sm:order-3" },
];

/** The live board. Reads with the visitor's session so their own row is marked. Render inside <Suspense>. */
export async function Board() {
  // Per-request: the board marks the signed-in visitor's own row.
  await io();
  const supabase = await createClient();
  let rows: Row[] = [];
  if (supabase) {
    const { data } = await supabase.rpc("leaderboard", { p_limit: 50 });
    rows = (data ?? []) as Row[];
  }

  if (rows.length === 0) {
    return (
      <div className="card p-8 text-center sm:p-12">
        <StarBadge className="mx-auto w-28" bg="#1f5fd6" label="BE FIRST" />
        <p className="display-soft mt-5 text-3xl">Nobody is on the board yet</p>
        <p className="mx-auto mt-2 max-w-md text-lg">Sign in, keep a three-day streak and your first badge puts you at the top.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/speak" className="btn btn-paper">
            Do a round now
          </Link>
          <Link href="/signup" className="btn btn-ghost !border-paper-ink !text-paper-ink">
            Create a free account
          </Link>
        </div>
      </div>
    );
  }

  const top = rows.slice(0, 3);
  const rest = rows.slice(3);
  const me = rows.find((r) => r.is_me);

  return (
    <div className="grid gap-12">
      <ol className="grid gap-6 pt-8 sm:grid-cols-3 sm:items-end">
        {top.map((r, i) => {
          const p = podium[i];
          return (
            <li key={`${r.rank}-${r.display_name}-${i}`} className={`card relative flex flex-col items-center p-6 pt-14 text-center ${p.lift} ${p.order} ${r.is_me ? "ring-4 ring-paper-ink" : ""}`}>
              <span aria-hidden className="display absolute -top-9 grid size-[4.5rem] place-items-center rounded-full border-[3px] border-[#1b1714] text-4xl text-[#1b1714] shadow-[3px_4px_0_rgba(0,0,0,0.3)]" style={{ background: p.bg }}>
                {r.rank}
              </span>
              <span className="sr-only">Rank {r.rank}. </span>
              <p className="display-soft text-3xl">{r.display_name}</p>
              {r.college && <p className="text-sm opacity-75">{r.college}</p>}
              {r.is_me && <p className="mt-1 text-xs font-bold">That&apos;s you</p>}
              <p className="display mt-4 text-6xl tabular-nums">{r.badges}</p>
              <p className="text-sm font-semibold">{r.badges === 1 ? "badge" : "badges"}</p>
              <p className="mt-2 text-sm opacity-80">{r.streak}-day streak</p>
            </li>
          );
        })}
      </ol>

      {rest.length > 0 && (
        <div className="card overflow-x-auto p-2 sm:p-4">
          <table className="w-full min-w-[480px] border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-current text-sm">
                <th scope="col" className="px-3 py-2">Rank</th>
                <th scope="col" className="px-3 py-2">Member</th>
                <th scope="col" className="px-3 py-2 text-right">Badges</th>
                <th scope="col" className="px-3 py-2 text-right">Streak</th>
              </tr>
            </thead>
            <tbody>
              {rest.map((r, i) => (
                <tr key={`${r.rank}-${i}`} className={`border-b-2 border-dotted border-current/30 last:border-b-0 ${r.is_me ? "bg-paper-ink/10 font-semibold" : ""}`}>
                  <td className="display px-3 py-3 text-2xl tabular-nums">{r.rank}</td>
                  <td className="px-3 py-3">
                    {r.display_name}
                    {r.is_me && <span className="ml-2 text-xs font-bold">(you)</span>}
                    {r.college && <span className="block text-sm opacity-75">{r.college}</span>}
                  </td>
                  <td className="display px-3 py-3 text-right text-2xl tabular-nums">{r.badges}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{r.streak} days</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!me && (
        <p className="text-center text-lg">
          Not on the board?{" "}
          <Link href="/me" className="font-semibold underline decoration-2 underline-offset-4">
            Sign in and earn your first badge
          </Link>
          .
        </p>
      )}
    </div>
  );
}

export function BoardFallback() {
  return (
    <div className="card p-8" aria-busy="true">
      <p className="display-soft text-2xl">Loading the leaderboard</p>
    </div>
  );
}
