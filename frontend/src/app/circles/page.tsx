import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { CircleQuiz } from "@/components/circles/circle-quiz";
import Link from "next/link";
import { ArchEdge } from "@/components/motion/primitives";
import { ScallopEdge } from "@/components/art/props";
import { CircleDirectory } from "@/components/circles/circle-directory";
import { getCircles } from "@/lib/data";

export const metadata: Metadata = {
  title: "Find your circle",
  description: "Answer five quick questions and get matched to an InteractUp circle: debates, fluency coaching, wellness, theatre, hard skills or startups.",
};

export default async function CirclesPage() {
  const circles = await getCircles();
  return (
    <PageShell palette="circles">
      <section className="px-4 pt-36 pb-12 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold">Five questions, one match</p>
          <KineticTitle lines={["Find your", "circle."]} className="display text-[20vw] sm:text-[13vw] lg:text-[12rem]" delay={1} tilt={10} />
          <p className="measure mt-6 text-xl">
            InteractUp runs nine circles. Each is a small group with its own rhythm. Answer honestly and we&apos;ll point you at the one most likely to stick.
          </p>
        </div>
      </section>

      <section id="quiz" className="scroll-mt-24 px-4 pb-28 sm:px-8" aria-label="Circle quiz">
        <CircleQuiz circles={circles} />
      </section>

      <ArchEdge color="var(--deep)" />
      <section className="-mt-px bg-deep px-4 pt-10 pb-32 text-on-deep sm:px-8 sm:pb-40" aria-labelledby="all-title">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="all-title" className="display text-[17vw] sm:text-9xl">
              Every circle
            </h2>
            <p className="measure text-lg md:max-w-sm">Nine circles. The rim of each seal says how that circle meets.</p>
          </div>
          <CircleDirectory circles={circles} />
        </div>
      </section>
      <ScallopEdge color="var(--deep)" count={12} className="-mt-px h-8 sm:h-14" />

      <section className="px-4 pt-20 pb-24 sm:px-8" aria-labelledby="unsure-title">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <h2 id="unsure-title" className="display text-[14vw] sm:text-8xl">
            Still deciding?
          </h2>
          <div className="flex flex-wrap gap-3">
            <a href="#quiz" className="btn text-lg">
              Take the quiz again
            </a>
            <Link href="/speak" className="btn btn-ghost text-lg">
              Warm up in the booth
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
