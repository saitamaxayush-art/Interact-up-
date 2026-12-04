import Link from "next/link";
import type { InteractEvent } from "@/lib/types";
import { cap, dayNum, monthShort } from "@/lib/format";
import { BulbSign } from "@/components/art/props";
import { Draggable } from "@/components/motion/primitives";
import { TicketStub } from "@/components/art/stickers";

// Dark enough for cream text to pass WCAG AA.
const tones = ["#c41a22", "#1f5fd6", "#0b6e4b", "#3d0610"];

/** Active challenges as admission tickets under a box-office sign. The stub tears a little on hover. */
export function LiveTickets({ events }: { events: InteractEvent[] }) {
  return (
    <section className="px-4 py-24 sm:px-8 sm:py-32" aria-labelledby="live-title">
      <div className="mx-auto max-w-7xl">
        <div className="relative mb-14 grid gap-8 lg:grid-cols-[auto_1fr] lg:items-end">
          <BulbSign className="-rotate-1 self-start lg:max-w-3xl">
            <p className="text-sm font-semibold sm:text-base">Box office, now booking</p>
            <h2 id="live-title" className="display mt-2 text-[14vw] sm:text-8xl lg:text-[7.5rem]">
              Don&apos;t just watch.
              <br />
              Jump in.
            </h2>
          </BulbSign>
          <div className="flex flex-col items-start gap-5 lg:items-end lg:pb-4 lg:text-right">
            <p className="hand max-w-xs rotate-2 text-2xl">Free to attend. Pick a seat, we&apos;ll save it.</p>
            <Link href="/events" className="btn btn-ghost whitespace-nowrap">
              See every event
            </Link>
          </div>
          <Draggable className="absolute -top-10 right-[2%] hidden w-48 xl:block" rotate={14} label="Admit one ticket sticker">
            <TicketStub label="ADMIT ONE" bg="#c41a22" />
          </Draggable>
        </div>
        <ul className="grid gap-6 lg:grid-cols-3">
          {events.map((e, i) => (
            <li key={e.id} className={i === 1 ? "lg:mt-10" : i === 2 ? "lg:mt-4" : ""}>
              <Link
                href={`/events/${e.slug}`}
                data-hover-sound
                data-step={i + 2}
                className="group relative flex h-full overflow-hidden rounded-lg text-[#fff8ea] shadow-[6px_8px_0_rgba(61,6,16,0.35)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:-rotate-1 hover:shadow-[10px_14px_0_rgba(61,6,16,0.35)]"
                style={{ background: tones[i % tones.length] }}
              >
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-sm font-semibold opacity-90">
                    {cap(e.kind)}, {e.format.toLowerCase()}
                  </span>
                  <span className="display-soft mt-3 text-3xl">{e.title}</span>
                  <span className="mt-3 opacity-95">{e.summary}</span>
                  <span className="mt-6 font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">Register</span>
                  {e.sample && <span className="mt-3 text-xs opacity-90">Sample listing</span>}
                </div>
                <div className="relative flex w-24 shrink-0 origin-top-left flex-col items-center justify-center border-l-[3px] border-dashed border-[#fff8ea]/70 transition-transform duration-500 group-hover:rotate-6 sm:w-28">
                  <span className="display text-6xl leading-none tabular-nums">{dayNum(e.startsAt)}</span>
                  <span className="text-sm font-semibold">{monthShort(e.startsAt)}</span>
                </div>
                <span aria-hidden className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rotate-45 rounded-sm bg-field" />
                <span aria-hidden className="absolute top-1/2 -right-3 size-6 -translate-y-1/2 rotate-45 rounded-sm bg-field" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
