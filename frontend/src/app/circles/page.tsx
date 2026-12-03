import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { CircleQuiz } from "@/components/circles/circle-quiz";
import { Arrive } from "@/components/motion/primitives";
import { getCircles } from "@/lib/data";
import { cap } from "@/lib/format";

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

      <section className="px-4 pb-28 sm:px-8" aria-label="Circle quiz">
        <CircleQuiz circles={circles} />
      </section>

      <section className="bg-deep px-4 py-24 text-on-deep sm:px-8 sm:py-28" aria-labelledby="all-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="all-title" className="display text-6xl sm:text-8xl">
            Every circle
          </h2>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {circles.map((c, i) => (
              <li key={c.id}>
                <Arrive delay={(i % 3) * 0.06} className="h-full">
                  <article className="flex h-full flex-col rounded-xl border-2 border-on-deep/60 p-6">
                    <h3 className="display-soft text-3xl">{c.name}</h3>
                    <p className="mt-2 flex-1 opacity-90">{c.summary}</p>
                    <p className="mt-4 text-sm font-semibold">{c.format}</p>
                    <ul className="mt-3 flex flex-wrap gap-2" aria-label="Topics">
                      {c.tags.map((t) => (
                        <li key={t} className="rounded-sm border border-on-deep/60 px-2 py-0.5 text-xs font-semibold">
                          {cap(t)}
                        </li>
                      ))}
                    </ul>
                  </article>
                </Arrive>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
