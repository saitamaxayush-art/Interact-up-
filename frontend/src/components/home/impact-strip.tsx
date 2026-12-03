import Link from "next/link";
import type { ImpactStat } from "@/lib/types";
import { CountUp } from "@/components/motion/primitives";

export function ImpactStrip({ stats }: { stats: ImpactStat[] }) {
  return (
    <section className="px-4 py-24 sm:px-8" aria-labelledby="impact-strip-title">
      <div className="mx-auto max-w-7xl">
        <h2 id="impact-strip-title" className="display-soft text-3xl sm:text-4xl">
          What the community has done so far
        </h2>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 border-t-[3px] border-ink pt-8 lg:grid-cols-4">
          {stats.slice(0, 4).map((s) => (
            <div key={s.id}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <CountUp value={s.value} suffix={s.suffix} className="display block text-[16vw] sm:text-8xl" />
                <span className="mt-2 block font-semibold">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm opacity-80">
          Figures as reported by InteractUp on interactup.in.{" "}
          <Link href="/impact" className="font-semibold underline underline-offset-4">
            See the full impact page
          </Link>
        </p>
      </div>
    </section>
  );
}
