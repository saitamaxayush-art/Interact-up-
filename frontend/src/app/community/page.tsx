import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { PolaroidFan } from "@/components/community/polaroid-fan";
import { Marquee } from "@/components/motion/marquee";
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
                  <span aria-hidden className="absolute -top-3 left-1/2 size-6 -translate-x-1/2 rounded-full border-2 border-black/30 shadow" style={{ background: pinColors[i % 3] }} />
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
          <ul className="mt-10 border-t-[3px] border-ink">
            {events.slice(0, 4).map((e) => (
              <li key={e.id} className="border-b-[3px] border-ink">
                <Link href={`/events/${e.slug}`} className="group grid grid-cols-[auto_1fr] items-center gap-5 py-5 sm:grid-cols-[auto_1fr_auto]">
                  <span className="display w-24 text-6xl tabular-nums">{dayNum(e.startsAt)}</span>
                  <span>
                    <span className="display-soft block text-2xl group-hover:underline sm:text-3xl">{e.title}</span>
                    <span className="text-sm font-semibold opacity-80">
                      {monthShort(e.startsAt)}, {e.city}, {cap(e.kind)}
                    </span>
                  </span>
                  <span className="hidden font-bold underline underline-offset-4 sm:block">Details</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
