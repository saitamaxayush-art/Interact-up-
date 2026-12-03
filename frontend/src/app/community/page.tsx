import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { PolaroidFan } from "@/components/community/polaroid-fan";
import { Marquee } from "@/components/motion/marquee";
import { BinderRings, PushPin } from "@/components/art/props";
import { getAnnouncements, getEvents, WHATSAPP_URL } from "@/lib/data";
import { cap, dayNum, monthShort } from "@/lib/format";

export const metadata: Metadata = {
  title: "Community",
  description: "Meetups, mixers, announcements and the InteractUp WhatsApp community. See what's on and how to join.",
};

const pinColors = ["#d7263d", "#1f5fd6", "#0b6e4b"];

export default async function CommunityPage() {
  const [announcements, events] = await Promise.all([getAnnouncements(), getEvents()]);
  return (
    <PageShell palette="community">
      <section className="px-4 pt-36 pb-16 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold">For members, event-goers and builders</p>
          <KineticTitle lines={["Strangers in.", "Friends out."]} className="display text-[17vw] sm:text-[12vw] lg:text-[11rem]" delay={1.05} tilt={7} />
          <div className="mt-8 grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
            <p className="measure text-xl">
              Everything happening in the community: meetups, mixers, new slots and the WhatsApp group where most of it starts. Students, MBAs, CAs and creatives meet here as peers.
            </p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn text-lg">
                Join the WhatsApp community
                <span className="sr-only">(opens WhatsApp)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Noticeboard: announcements pinned to cork, swinging on their pins */}
      <section className="px-4 py-16 sm:px-8" aria-labelledby="board-title">
        <div className="mx-auto max-w-7xl rounded-xl border-[6px] border-[#6b3e1f] bg-[#c08a55] p-6 shadow-[inset_0_0_40px_rgba(0,0,0,0.25)] sm:p-10">
          <h2 id="board-title" className="display text-6xl text-[#2b1200] sm:text-7xl">
            Noticeboard
          </h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {announcements.map((a, i) => (
              <li key={a.id} className="group origin-top transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:rotate-3" style={{ rotate: `${(i - 1) * 2}deg` }}>
                <article className="relative bg-[#fffdf6] p-6 pt-8 text-[#2b1200] shadow-[4px_8px_0_rgba(0,0,0,0.25)]">
                  <PushPin className="absolute -top-4 left-1/2 size-8 -translate-x-1/2" color={pinColors[i % 3]} />
                  <time dateTime={a.publishedAt} className="text-sm font-semibold opacity-75">
                    {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date(a.publishedAt))}
                  </time>
                  <h3 className="display-soft mt-2 text-2xl">{a.title}</h3>
                  <p className="mt-2">{a.body}</p>
                  {a.sample && <p className="mt-3 text-xs opacity-70">Sample announcement</p>}
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="overflow-hidden px-4 py-20 sm:px-8 sm:py-28" aria-labelledby="moments-title">
        <h2 id="moments-title" className="display mx-auto mb-10 max-w-7xl text-[14vw] sm:text-8xl">
          Moments from the room
        </h2>
        <PolaroidFan />
      </section>

      <div className="bg-deep py-4 text-on-deep">
        <Marquee speed={32} reverse label="Upcoming events">
          {events.map((e) => (
            <span key={e.id} className="display flex items-center gap-4 pr-10 text-3xl sm:text-5xl">
              <span className="tabular-nums">{dayNum(e.startsAt)}</span>
              <span className="text-xl sm:text-2xl">{monthShort(e.startsAt)}</span>
              {e.title}
            </span>
          ))}
        </Marquee>
      </div>

      <section className="px-4 py-24 sm:px-8" aria-labelledby="next-title">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 id="next-title" className="display text-6xl sm:text-8xl">
              Coming up
            </h2>
            <Link href="/events" className="btn btn-ghost self-start">
              See all events
            </Link>
          </div>
          {/* Tear-off calendar pads, one per event. Hovering lifts the top sheet off the pad. */}
          <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {events.slice(0, 4).map((e, i) => (
              <li key={e.id} style={{ rotate: `${[-2, 1.5, -1, 2.5][i % 4]}deg` }} className={i % 2 ? "lg:mt-10" : ""}>
                <Link href={`/events/${e.slug}`} className="group relative block perspective-[700px] focus-visible:outline-offset-8">
                  <BinderRings count={3} className="absolute -top-4 left-1/2 z-20 w-28 -translate-x-1/2" />
                  {/* the sheets underneath */}
                  <span aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-2 rounded-md bg-[#e8d9bf] shadow-[4px_6px_0_rgba(43,18,0,0.35)]" />
                  <span aria-hidden className="absolute inset-0 translate-x-0.5 translate-y-1 rounded-md bg-[#f3e6cf]" />
                  <span className="relative block origin-top overflow-hidden rounded-md bg-paper text-paper-ink transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-translate-y-1 group-hover:rotate-x-[18deg] group-focus-visible:-translate-y-1">
                    <span className="block bg-[#b3001b] px-4 pt-5 pb-2 text-center text-sm font-semibold text-white">
                      {monthShort(e.startsAt)}
                    </span>
                    <span className="display block pt-3 text-center text-[7.5rem] leading-[0.85] tabular-nums">{dayNum(e.startsAt)}</span>
                    <span className="block px-5 pt-2 pb-5">
                      <span className="block text-center text-sm font-semibold">
                        {cap(e.kind)}, {e.city}
                      </span>
                      <span className="display-soft mt-3 block text-2xl">{e.title}</span>
                      <span className="mt-3 block font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">Details and registration</span>
                      {e.sample && <span className="mt-2 block text-xs font-semibold">Sample listing</span>}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
