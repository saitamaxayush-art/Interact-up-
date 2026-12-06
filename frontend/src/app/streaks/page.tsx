import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { StreakLadder } from "@/components/streaks/streak-ladder";
import { YourPractice } from "@/components/streaks/your-practice";
import { HandArrow } from "@/components/art/props";

const counts = [
  { n: "01", title: "One round a day", body: "Finish one 30-second Speak Booth round, or take the circle quiz, while signed in. That day counts." },
  { n: "02", title: "Days run to midnight", body: "Each day ends at midnight India time. Practise any time before then and the streak holds." },
  { n: "03", title: "Miss a day, keep the badges", body: "The day count goes back to zero, but every badge you earned stays on your profile and on the leaderboard." },
];

const habits = [
  { title: "Same time, every day", body: "Tie your round to something you already do, like the bus ride or the minute after lunch." },
  { title: "Lower the bar", body: "A shaky 30 seconds counts the same as a great one. Showing up is the whole point." },
  { title: "Bring a friend", body: "Join a circle and keep each other going. Streaks last longer with company." },
  { title: "Watch the scorecard, not the score", body: "Read the one tip after each round and try just that next time." },
];

const faqs = [
  { q: "Do I need an account?", a: "You can practise without one, and your rounds are saved on this device. Badges, certificates and the leaderboard need a free account, because they are saved to your profile." },
  { q: "How do I earn badges?", a: "Streak badges arrive automatically at 3, 7, 14, 21, 45 and 90 days in a row. Events will award their own badges to members who take part. You can see all of yours on your profile." },
  { q: "Is anything I say recorded?", a: "No. The Speak Booth measures loudness and pauses in your browser. Your voice is never recorded, uploaded or played back." },
  { q: "What does the certificate say?", a: "It records that you practised for 21 days in a row, with a public ID anyone can check. It recognises consistency, not how good a speaker you are." },
  { q: "I missed a day. Now what?", a: "Start again today. Your badges stay, and most people find the second streak easier than the first." },
];

export const metadata: Metadata = {
  title: "Streaks",
  description: "Practise a little every day and climb the streak ladder. Three weeks earns a certificate with a public verification ID.",
};

export default function StreaksPage() {
  return (
    <PageShell palette="streaks">
      {/* Only appears once this device has a Speak Booth round; everything below is always here. */}
      <YourPractice />

      {/* The ladder and its badges are one climb: each rung lights and its badge is earned on scroll. */}
      <section className="px-4 pt-36 pb-20 sm:px-8 sm:pt-44 [#your-practice+&]:pt-16 sm:[#your-practice+&]:pt-24" aria-labelledby="ladder-title">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="mb-4 font-semibold">Streak Arena</p>
            <KineticTitle as="h1" id="ladder-title" lines={["Climb the", "ladder."]} className="display text-[17vw] sm:text-8xl xl:text-9xl" delay={0.2} tilt={6} />
            <p className="measure mt-6 text-lg sm:text-xl">
              One Speak Booth round a day adds a rung. Every rung has a badge that is saved to your profile when you&apos;re signed in, and stays yours even if a streak breaks. Three weeks earns a certificate anyone can check.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/speak" className="btn text-lg">
                Do today&apos;s round
              </Link>
              <Link href="/leaderboard" className="font-semibold underline decoration-2 underline-offset-4">
                Leaderboard
              </Link>
              <Link href="/verify" className="font-semibold underline decoration-2 underline-offset-4">
                Your certificates
              </Link>
            </div>
            <p className="hand mt-8 hidden -rotate-2 text-2xl lg:block">scroll to climb and collect</p>
          </div>
          <StreakLadder />
        </div>
      </section>

      <section className="px-4 py-20 sm:px-8 sm:py-24" aria-labelledby="count-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="count-title" className="display text-6xl sm:text-8xl">
            How a day counts
          </h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {counts.map((c, i) => (
              <li key={c.n} className={`card relative p-6 sm:p-8 ${i === 1 ? "md:translate-y-8" : ""}`}>
                <span className="display block text-7xl leading-none opacity-25">{c.n}</span>
                <h3 className="display-soft mt-3 text-3xl">{c.title}</h3>
                <p className="mt-2 text-lg">{c.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-deep px-4 py-24 text-on-deep sm:px-8 sm:py-32" aria-labelledby="habits-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="habits-title" className="display text-6xl sm:text-8xl">
            Keep it going
          </h2>
          <p className="measure mt-4 text-lg opacity-90">Small things that help people make it past day seven.</p>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2">
            {habits.map((h, i) => (
              <li key={h.title} className={`rounded-lg border-2 border-on-deep p-6 sm:p-8 ${i % 2 ? "sm:rotate-[0.8deg]" : "sm:rotate-[-0.8deg]"}`}>
                <h3 className="display-soft text-3xl">{h.title}</h3>
                <p className="mt-2 text-lg opacity-90">{h.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-4 py-24 sm:px-8 sm:py-28" aria-labelledby="faq-title">
        <div className="mx-auto max-w-4xl">
          <h2 id="faq-title" className="display text-6xl sm:text-8xl">
            Questions
          </h2>
          <div className="mt-10 grid gap-5">
            {faqs.map((f, i) => (
              <details
                key={f.q}
                className={`qcard group relative rounded-md border-2 border-paper-ink bg-paper text-paper-ink shadow-[6px_7px_0_rgba(23,33,0,0.3)] transition-[rotate,translate,box-shadow] duration-300 open:translate-x-1 open:-translate-y-1 open:rotate-0 ${i % 2 ? "rotate-[0.6deg]" : "rotate-[-0.6deg]"}`}
              >
                <summary data-sound="open" className="flex cursor-pointer list-none items-center justify-between gap-4 p-5">
                  <span className="display-soft text-2xl">{f.q}</span>
                  <svg aria-hidden viewBox="0 0 40 40" className="size-10 shrink-0 transition-transform duration-300 group-open:rotate-[135deg]">
                    <circle cx="20" cy="20" r="18" fill="var(--paper-ink)" />
                    <path d="M20 11 V29 M11 20 H29" stroke="var(--paper)" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                </summary>
                <p className="px-5 pb-5 text-lg">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pt-8 pb-28 text-center sm:px-8" aria-labelledby="start-title">
        <div className="relative mx-auto max-w-4xl">
          <HandArrow className="absolute -top-6 left-[8%] hidden w-28 rotate-12 sm:block" />
          <h2 id="start-title" className="display text-[15vw] leading-none sm:text-9xl">
            Day one is today.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg">Thirty seconds, one surprise topic, no audience. Your streak starts the moment you finish.</p>
          <Link href="/speak" className="btn mt-8 text-lg">
            Start your streak
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
