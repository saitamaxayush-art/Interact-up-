import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { Board, BoardFallback } from "@/components/leaderboard/board";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "InteractUp members ranked by badges earned from daily practice and events.",
};

export default function LeaderboardPage() {
  return (
    <PageShell palette="streaks">
      <section className="px-4 pt-36 pb-28 sm:px-8 sm:pt-44" aria-labelledby="board-title">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 font-semibold">Streak Arena</p>
          <KineticTitle as="h1" id="board-title" lines={["Leader", "board."]} className="display text-[18vw] sm:text-9xl" delay={0.2} tilt={6} />
          <p className="measure mt-6 text-xl">
            Members ranked by badges, then by current streak. Badges come from daily practice and, soon, from events.{" "}
            <Link href="/streaks" className="font-semibold underline decoration-2 underline-offset-4">
              How badges work
            </Link>
          </p>
          <div className="mt-14">
            <Suspense fallback={<BoardFallback />}>
              <Board />
            </Suspense>
          </div>
          <p className="mt-10 text-sm opacity-75">Members can hide themselves from the board in their profile. Only first names and last initials are shown.</p>
        </div>
      </section>
    </PageShell>
  );
}
