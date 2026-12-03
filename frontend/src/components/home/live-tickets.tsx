import Link from "next/link";
import type { InteractEvent } from "@/lib/types";
import { cap, dayNum, monthShort } from "@/lib/format";

// Dark enough for cream text to pass WCAG AA.
const tones = ["#c41a22", "#1f5fd6", "#0b6e4b", "#3d0610"];

/** Active challenges as admission tickets. The stub tears a little on hover. */
export function LiveTickets({ events }: { events: InteractEvent[] }) {
  return (
    <section className="px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="live-title">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 id="live-title" className="display text-[15vw] sm:text-8xl">
            Don&apos;t just watch.
            <br />
            Jump in.
          </h2>
          <Link href="/events" className="btn btn-ghost self-start md:self-auto">
            All events
          </Link>
        </div>
        <ul className="grid gap-6 lg:grid-cols-3">
          {events.map((e, i) => (
            <li key={e.id}>
              <Link
                href={`/events/${e.slug}`}
                className="group relative flex h-full overflow-hidden rounded-lg text-[#fff8ea] transition-transform duration-300 hover:-rotate-1"
                style={{ background: tones[i % tones.length] }}
              >
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-sm font-semibold opacity-90">
                    {cap(e.kind)}, {e.format.toLowerCase()}
                  </span>
                  <span className="display-soft mt-3 text-3xl">{e.title}</span>
                  <span className="mt-3 opacity-95">{e.summary}</span>
                  <span className="mt-6 font-bold underline decoration-2 underline-offset-4">Register</span>
                  {e.sample && <span className="mt-3 text-xs opacity-80">Sample listing</span>}
                </div>
                <div className="relative flex w-24 shrink-0 origin-top-left flex-col items-center justify-center border-l-[3px] border-dashed border-[#fff8ea]/70 transition-transform duration-500 group-hover:rotate-6 sm:w-28">
                  <span className="display text-6xl leading-none tabular-nums">{dayNum(e.startsAt)}</span>
                  <span className="text-sm font-semibold">{monthShort(e.startsAt)}</span>
                </div>
                <span aria-hidden className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-sm bg-field" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
