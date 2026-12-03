import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { PressLines } from "@/components/impact/press-lines";
import { CountUp, StampIn } from "@/components/motion/primitives";
import { RubberStamp } from "@/components/art/props";
import { Marquee } from "@/components/motion/marquee";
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

const desk = ["Impromptu debates", "Fluency coaching in fours", "Connect Circles", "Mind Nutrients", "Blueprint Syndicate", "Weirdo Theatre Collective", "Casing challenges", "City chapters"];

export default async function ImpactPage() {
  const stats = await getImpactStats();
  const [lead, ...rest] = stats;
  return (
    <PageShell palette="impact">
      {/* Front page */}
      <section className="px-4 pt-32 pb-10 sm:px-8 sm:pt-40">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-y-[3px] border-double border-ink py-2 text-sm font-semibold [border-top-width:6px]">
            <span>Impact and about</span>
            <span>Self-reported figures, December 2026 edition</span>
            <span>interactup.in</span>
          </div>
          <PressLines lines={["A student-led", "movement to get", "India speaking up."]} className="display mt-8 text-[13vw] sm:text-[9vw] lg:text-[8.5rem]" />
          <div className="mt-10 grid gap-8 border-t-[3px] border-ink pt-8 lg:grid-cols-[1fr_2fr]">
            <p className="display-soft text-2xl sm:text-3xl">
              InteractUp is a free, peer-driven community where students and early-career builders overcome stage fear, practise public speaking and build real connections.
            </p>
            <div className="news-columns text-lg leading-relaxed sm:columns-2">
              <p className="drop-cap">
                It runs as a set of small circles rather than one big audience. Impromptu debates hand you a surprise topic and two minutes. Fluency coaching works in groups of four. Connect Circles bring ten to twelve peers together for stories and games, and Mind Nutrients trades short sessions on case frameworks, valuation and operations.
              </p>
              <p className="mt-4">
                Builders meet in the Blueprint Syndicate, actors in the Weirdo Theatre Collective, and MBA and CA graduates in city chapters. The new site adds a Speak Booth anyone can try in thirty seconds, with no account.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="border-y-[3px] border-ink bg-ink py-2 text-field">
        <Marquee speed={44} label="Programmes in the community">
          {desk.map((d) => (
            <span key={d} className="display flex items-center gap-6 pr-6 text-2xl sm:text-3xl">
              {d}
              <svg aria-hidden viewBox="0 0 10 10" className="size-2.5">
                <rect width="10" height="10" fill="currentColor" transform="rotate(45 5 5)" />
              </svg>
            </span>
          ))}
        </Marquee>
      </div>

      {/* Figures: one lead number set like a banner headline, the rest in a ruled column */}
      <section className="px-4 py-16 sm:px-8 sm:py-24" aria-labelledby="numbers-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="numbers-title" className="display border-b-[3px] border-ink pb-3 text-5xl sm:text-6xl">
            By the numbers
          </h2>
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {lead && (
                <figure className="relative">
                  <div className="halftone relative border-[3px] border-ink p-6 sm:p-10">
                    <CountUp value={lead.value} suffix={lead.suffix} className="display block text-[30vw] leading-[0.8] sm:text-[12rem] lg:text-[14rem]" />
                    <p className="display-soft mt-4 text-3xl sm:text-4xl">{lead.label}</p>
                    <StampIn rotate={-10} className="absolute -top-6 right-4 w-40 sm:w-52">
                      <RubberStamp text="REPORTED" sub="BY INTERACTUP" color="#b3001b" />
                    </StampIn>
                  </div>
                  <figcaption className="mt-3 border-b border-ink pb-2 text-sm font-semibold">{lead.sourceNote}. Not independently audited.</figcaption>
                </figure>
              )}
              <aside className="mt-10 border-[3px] border-ink p-5 sm:p-6" aria-label="A note on these figures">
                <p className="display text-3xl sm:text-4xl">A note on these figures</p>
                <p className="measure mt-2">
                  These figures are self-reported by InteractUp and have not been independently audited. When the new member database is live, the figures on this page will be counted from it automatically.
                </p>
              </aside>
            </div>
            <dl className="border-t-[3px] border-ink lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8">
              {rest.map((s) => (
                <div key={s.id} className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 border-b border-ink py-4 lg:first:pt-0">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="contents">
                    <CountUp value={s.value} suffix={s.suffix} className="display w-[4.2ch] text-6xl sm:text-7xl" />
                    <span>
                      <span className="block text-lg font-semibold">{s.label}</span>
                      <span className="block text-sm">{s.sourceNote}</span>
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Opinion page */}
      <section className="border-t-[6px] border-double border-ink px-4 py-20 sm:px-8 sm:py-28" aria-labelledby="beliefs-title">
        <div className="mx-auto max-w-7xl">
          <blockquote className="mx-auto max-w-5xl text-center">
            <p className="display text-[11vw] sm:text-7xl lg:text-8xl">&ldquo;You don&apos;t have to be great to start, but you have to start to be great.&rdquo;</p>
            <footer className="mt-5 text-sm font-semibold">InteractUp&apos;s motto</footer>
          </blockquote>
          <div className="mt-20 grid gap-10 lg:grid-cols-[0.8fr_2fr]">
            <PressLines as="h2" lines={["What we", "believe"]} className="display text-[16vw] sm:text-9xl lg:sticky lg:top-28 lg:self-start" />
            <ol className="grid gap-0 sm:grid-cols-2">
              {beliefs.map((b, i) => (
                <li key={b.t} className={`border-t-[3px] border-ink py-6 sm:px-6 ${i % 2 ? "sm:border-l" : "sm:pl-0"}`}>
                  <p className="text-sm font-semibold tabular-nums">No. {i + 1}</p>
                  <h3 className="display mt-2 text-4xl sm:text-5xl">{b.t}</h3>
                  <p className="mt-3 text-lg leading-relaxed">{b.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Classifieds */}
      <section className="px-4 pb-24 sm:px-8" aria-labelledby="classifieds-title">
        <div className="mx-auto max-w-7xl border-t-[3px] border-ink pt-6">
          <h2 id="classifieds-title" className="display text-5xl sm:text-6xl">
            Add to the numbers
          </h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            <li>
              <Link href="/speak" className="group block h-full border-[3px] border-dashed border-ink p-6 transition-colors hover:bg-ink hover:text-field">
                <span className="display block text-3xl">Wanted: first-time speakers</span>
                <span className="mt-2 block">Thirty seconds, a surprise topic, no account. Apply at the Speak Booth.</span>
                <span className="mt-4 block font-bold underline decoration-2 underline-offset-4">Try the booth</span>
              </Link>
            </li>
            <li>
              <Link href="/circles" className="group block h-full border-[3px] border-dashed border-ink p-6 transition-colors hover:bg-ink hover:text-field">
                <span className="display block text-3xl">Nine circles to choose from</span>
                <span className="mt-2 block">Debates, coaching, wellness, theatre, hard skills and startups. Five questions find your fit.</span>
                <span className="mt-4 block font-bold underline decoration-2 underline-offset-4">Find your circle</span>
              </Link>
            </li>
            <li>
              <Link href="/partners" className="group block h-full border-[3px] border-dashed border-ink p-6 transition-colors hover:bg-ink hover:text-field">
                <span className="display block text-3xl">Partners sought</span>
                <span className="mt-2 block">Sponsor a challenge, run a workshop or fund a campus day. Students first.</span>
                <span className="mt-4 block font-bold underline decoration-2 underline-offset-4">Partner with us</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
