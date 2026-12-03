import Link from "next/link";
import { Arrive } from "@/components/motion/primitives";

const bars = [
  { label: "Speaking time", v: 0.82, note: "Kept talking for most of the 30 seconds" },
  { label: "Pauses", v: 0.64, note: "Two long pauses, both after a point" },
  { label: "Filler words", v: 0.5, note: "Four fillers: um, like, basically" },
  { label: "Steady volume", v: 0.74, note: "Faded slightly at the end" },
];

/** A preview of the Speak Booth, borrowing its stage palette inside the home page. */
export function BoothTeaser() {
  return (
    <section data-palette="speak" className="relative -mt-px overflow-hidden px-4 pt-10 pb-24 sm:px-8 sm:pt-14 sm:pb-32" aria-labelledby="booth-title">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[140%] w-[60%] -translate-x-1/2 opacity-30"
        style={{ background: "radial-gradient(ellipse at top, #fff1c1 0%, transparent 60%)" }}
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
        <div>
          <h2 id="booth-title" className="display text-[17vw] text-accent sm:text-8xl lg:text-9xl">
            30 seconds.
            <br />
            One topic.
          </h2>
          <p className="measure mt-6 text-lg">
            The Speak Booth gives you a surprise topic and a 30-second timer. Talk into your mic and get a scorecard on speaking time, pauses, filler words and volume. No account, nothing uploaded.
          </p>
          <Link href="/speak" className="btn mt-8 text-lg">
            Step into the booth
          </Link>
        </div>
        <Arrive>
          <div className="card rotate-2 p-6 shadow-[10px_12px_0_rgba(0,0,0,0.5)] sm:p-8" aria-label="Example scorecard">
            <div className="flex items-baseline justify-between">
              <p className="display-soft text-2xl">Example scorecard</p>
              <p className="display text-6xl text-accent tabular-nums">71</p>
            </div>
            <p className="hand mt-1 text-xl opacity-90">&ldquo;Pitch a festival that does not exist yet.&rdquo;</p>
            <ul className="mt-6 space-y-4">
              {bars.map((b) => (
                <li key={b.label}>
                  <div className="flex justify-between text-sm font-semibold">
                    <span>{b.label}</span>
                    <span className="tabular-nums">{Math.round(b.v * 100)}</span>
                  </div>
                  <div className="mt-1 h-3 overflow-hidden rounded-sm bg-ink/15">
                    <div className="h-full rounded-sm bg-accent" style={{ width: `${b.v * 100}%` }} />
                  </div>
                  <p className="mt-1 text-sm opacity-80">{b.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </Arrive>
      </div>
    </section>
  );
}
