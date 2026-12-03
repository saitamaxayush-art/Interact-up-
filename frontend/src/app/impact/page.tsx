import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { PressLines } from "@/components/impact/press-lines";
import { CountUp } from "@/components/motion/primitives";
import { getImpactStats } from "@/lib/data";

export const metadata: Metadata = {
  title: "Impact",
  description: "What InteractUp has done so far, in the figures it reports, and what it believes about learning to speak up.",
};

const beliefs = [
  { t: "Start before you're ready", d: "You don't have to be great to start, but you have to start to be great. Every programme is built so a nervous first-timer can take part." },
  { t: "Peers, not gurus", d: "Students, MBAs, CAs and creatives meet as equals. The person giving you feedback was nervous last month too." },
  { t: "Small rooms", d: "Coaching in fours, circles of ten to twelve, teams of three. Small enough that everyone speaks." },
  { t: "Free to join", d: "The community and its core programmes are free for students." },
];

export default async function ImpactPage() {
  const stats = await getImpactStats();
  return (
    <PageShell palette="impact">
      <section className="px-4 pt-36 pb-16 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl border-b-[3px] border-ink pb-10">
          <p className="mb-4 font-semibold">Impact and about</p>
          <PressLines lines={["A student-led", "movement to get", "India speaking up."]} className="display text-[13vw] sm:text-[9vw] lg:text-[8.5rem]" />
          <p className="measure mt-8 text-xl">
            InteractUp is a free, peer-driven community where students and early-career builders overcome stage fear, practise public speaking and build real connections.
          </p>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-8" aria-labelledby="numbers-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="numbers-title" className="display-soft text-3xl">
            In numbers
          </h2>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-lg border-[3px] border-ink bg-ink sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((s) => (
              <div key={s.id} className="bg-field p-6">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <CountUp value={s.value} suffix={s.suffix} className="display block text-7xl sm:text-8xl" />
                  <span className="mt-2 block text-lg font-semibold">{s.label}</span>
                  <span className="mt-1 block text-sm opacity-75">{s.sourceNote}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="measure mt-6 text-sm opacity-80">
            These figures are self-reported by InteractUp and have not been independently audited. When the new member database is live, the figures on this page will be counted from it automatically.
          </p>
        </div>
      </section>

      <section className="px-4 py-24 sm:px-8" aria-labelledby="beliefs-title">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.4fr]">
          <PressLines as="h2" lines={["What we", "believe"]} className="display text-[16vw] sm:text-9xl" />
          <ol className="grid gap-0 border-t-[3px] border-ink">
            {beliefs.map((b) => (
              <li key={b.t} className="grid gap-2 border-b-[3px] border-ink py-6 sm:grid-cols-[1fr_1.4fr]">
                <h3 className="display-soft text-3xl">{b.t}</h3>
                <p className="text-lg">{b.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-deep px-4 py-24 text-on-deep sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="display text-[13vw] sm:text-8xl">Add to the numbers.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/speak" className="btn !border-on-deep !bg-on-deep !text-deep">
              Try the booth
            </Link>
            <Link href="/partners" className="btn btn-ghost !border-on-deep !text-on-deep">
              Partner with us
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
