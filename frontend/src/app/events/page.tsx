import type { Metadata } from "next";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { EventBoard } from "@/components/events/event-board";
import { getEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Events",
  description: "Impromptu debates, wellness mixers, casing challenges, city meetups and campus days. Find an InteractUp event and register.",
};

export default async function EventsPage() {
  const events = await getEvents();
  return (
    <PageShell palette="events">
      <section className="px-4 pt-36 pb-16 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold">Debates, mixers, challenges and campus days</p>
          <KineticTitle lines={["What's on."]} className="display text-[22vw] sm:text-[14vw] lg:text-[13rem]" delay={1} tilt={6} />
          <p className="measure mt-6 text-xl">Pick a session, register in under a minute, and turn up. First-timers are always welcome and never put on the spot.</p>
        </div>
      </section>
      <section className="px-4 pb-28 sm:px-8" aria-label="Event listings">
        <div className="mx-auto max-w-7xl">
          <EventBoard events={events} />
        </div>
      </section>
    </PageShell>
  );
}
