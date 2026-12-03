import Link from "next/link";
import type { ImpactStat } from "@/lib/types";
import { CountUp, Draggable } from "@/components/motion/primitives";
import { StatSticker } from "@/components/art/stat-sticker";
import { HandArrow, type StickerShape } from "@/components/art/props";

// Backing colours are dark enough for the cream label text to pass WCAG AA.
const looks: { shape: StickerShape; bg: string; fg: string; rotate: number; place: string; size: string }[] = [
  { shape: "burst", bg: "#3d0610", fg: "#ffc531", rotate: -6, place: "col-span-2 mx-auto w-[86%] sm:w-[58%] lg:col-span-5 lg:row-span-2 lg:w-full", size: "text-[17vw] sm:text-[6.5rem] lg:text-[8rem]" },
  { shape: "round", bg: "#1f5fd6", fg: "#fff5da", rotate: 8, place: "lg:col-span-3 lg:col-start-7 lg:mt-4", size: "text-[11vw] sm:text-6xl lg:text-7xl" },
  { shape: "ticket", bg: "#c41a22", fg: "#fff5da", rotate: -3, place: "lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:-mt-24", size: "text-[11vw] sm:text-6xl lg:text-7xl" },
  { shape: "tag", bg: "#0b6e4b", fg: "#fff5da", rotate: 4, place: "col-span-2 mx-auto w-[80%] sm:w-[50%] lg:col-span-4 lg:col-start-6 lg:row-start-2 lg:mt-10 lg:w-full", size: "text-[11vw] sm:text-6xl lg:text-7xl" },
];

/**
 * The community's reported figures, printed on stickers you can peel off the page.
 * They spring back to where they were stuck so the numbers stay readable.
 */
export function ImpactStrip({ stats }: { stats: ImpactStat[] }) {
  return (
    <section className="overflow-hidden px-4 pt-20 pb-28 sm:px-8 sm:pb-36" aria-labelledby="impact-strip-title">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <h2 id="impact-strip-title" className="display text-[19vw] sm:text-9xl">
            So far,
            <br />
            together.
          </h2>
          <div className="md:pb-4">
            <p className="hand max-w-[16rem] -rotate-3 text-2xl sm:text-3xl">As reported by InteractUp on interactup.in</p>
            <HandArrow className="mt-1 ml-28 hidden w-20 rotate-[60deg] md:block" />
          </div>
        </div>
        <ul className="mt-12 grid grid-cols-2 items-start gap-x-3 gap-y-8 sm:gap-x-8 lg:mt-4 lg:grid-cols-12 lg:gap-y-0">
          {stats.slice(0, 4).map((s, i) => {
            const l = looks[i % looks.length];
            return (
              <li key={s.id} className={l.place}>
                <Draggable rotate={l.rotate} float={false} snapBack>
                  <StatSticker
                    shape={l.shape}
                    bg={l.bg}
                    fg={l.fg}
                    figure={<CountUp value={s.value} suffix={s.suffix} className={`display block ${l.size}`} />}
                    label={s.label}
                  />
                </Draggable>
              </li>
            );
          })}
        </ul>
        <p className="mt-14 text-sm font-semibold sm:text-base">
          Self-reported figures, not independently audited.{" "}
          <Link href="/impact" className="underline decoration-2 underline-offset-4">
            Read the full impact page
          </Link>
        </p>
      </div>
    </section>
  );
}
