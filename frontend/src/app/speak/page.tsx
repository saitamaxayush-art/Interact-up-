import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { SpeakBooth } from "@/components/speak/booth";
import { getSpeakPrompts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Speak Booth",
  description: "A 30-second impromptu speaking challenge with an instant scorecard on speaking time, pauses, volume and filler words. No account needed.",
};

const how = [
  { t: "Get a topic", d: "Pick a difficulty or take any topic. Shuffle until one sparks something." },
  { t: "Talk for 30 seconds", d: "The mic listens for when you're speaking and when you go quiet. Nothing is recorded or uploaded." },
  { t: "Read your scorecard", d: "See speaking time, pauses, volume and, if you turn on the transcript, filler words and pace." },
];

export default async function SpeakPage() {
  const prompts = await getSpeakPrompts();
  return (
    <PageShell palette="speak" hideBooth>
      <section className="relative overflow-hidden px-4 pt-36 pb-10 sm:px-8 sm:pt-40">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 left-1/2 h-[700px] w-[900px] -translate-x-1/2 opacity-25"
          style={{ background: "radial-gradient(ellipse at top, #ffd77a 0%, transparent 60%)" }}
        />
        <div className="relative mx-auto max-w-7xl">
          <p className="mb-3 font-semibold">Speak Booth. No account needed.</p>
          <KineticTitle lines={["You have", "30 seconds."]} className="display text-[16vw] text-accent sm:text-[10vw] lg:text-[9rem]" delay={1} tilt={3} />
          <p className="measure mt-6 text-xl">Get a surprise topic, talk until the ring runs out, and see how you did. Do it daily and it stops feeling scary.</p>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-8" aria-label="Speak Booth challenge">
        <div className="mx-auto max-w-7xl">
          <SpeakBooth prompts={prompts} />
        </div>
      </section>

      <section className="px-4 pb-28 sm:px-8" aria-labelledby="how-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="how-title" className="display text-6xl sm:text-7xl">
            How the booth works
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {how.map((h, i) => (
              <li key={h.t} className="border-t-2 border-ink/40 pt-5">
                <span className="display text-6xl text-accent">{i + 1}</span>
                <h3 className="display-soft mt-2 text-3xl">{h.t}</h3>
                <p className="mt-2 text-lg opacity-90">{h.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-16 grid gap-6 rounded-2xl border-2 border-accent p-8 md:grid-cols-[1.5fr_1fr] md:items-center">
            <div>
              <h2 className="display-soft text-4xl">Want feedback from a person?</h2>
              <p className="mt-2 text-lg opacity-90">Certified Fluency Coaching runs weekly in groups of four with Shweta Shukla.</p>
            </div>
            <Link href="/students#coaching-title" className="btn md:justify-self-end">
              Ask about coaching
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
