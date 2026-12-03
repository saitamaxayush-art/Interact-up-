import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/shell/page-shell";
import { KineticTitle } from "@/components/motion/kinetic-title";
import { ActionForm } from "@/components/forms/form-kit";
import { TicketStub } from "@/components/art/stickers";
import { Draggable } from "@/components/motion/primitives";
import { registerForEvent } from "@/lib/actions";
import { getEvent, getEvents } from "@/lib/data";
import { cap, fullDate, time } from "@/lib/format";

export async function generateStaticParams() {
  const events = await getEvents();
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  return event ? { title: event.title, description: event.summary } : { title: "Event not found" };
}

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  return (
    <PageShell palette="events">
      <section className="relative overflow-hidden px-4 pt-36 pb-16 sm:px-8 sm:pt-44">
        <div className="mx-auto max-w-7xl">
          <Link href="/events" className="mb-6 inline-flex items-center gap-2 font-semibold underline underline-offset-4">
            <ArrowLeft aria-hidden className="size-4" /> All events
          </Link>
          <p className="font-semibold">
            {cap(event.kind)}, {event.format === "Online" ? "online" : `in ${event.city}`}
          </p>
          <KineticTitle lines={event.title.split(" ").reduce<string[]>((acc, w) => {
            const last = acc[acc.length - 1];
            if (last && (last + " " + w).length <= 14) acc[acc.length - 1] = `${last} ${w}`;
            else acc.push(w);
            return acc;
          }, [])} className="display mt-3 text-[13vw] sm:text-[8vw] lg:text-[7.5rem]" delay={1} tilt={4} reactive={false} />
          {event.sample && <p className="mt-4 inline-block rounded-sm bg-ink px-2 py-1 text-sm font-semibold text-field">Sample listing: details will come from the events database</p>}
        </div>
        <Draggable className="absolute top-40 right-[5%] hidden w-72 lg:block" rotate={10}>
          <TicketStub bg="#fff1d9" fg="#3a0610" label="ADMIT ONE" />
        </Draggable>
      </section>

      <section className="px-4 pb-28 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <dl className="grid gap-6 border-y-2 border-ink/50 py-6 sm:grid-cols-3">
              <div>
                <dt className="text-sm font-semibold opacity-80">When</dt>
                <dd className="display-soft mt-1 text-2xl">{fullDate(event.startsAt)}</dd>
                <dd>{time(event.startsAt)} IST</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold opacity-80">Where</dt>
                <dd className="display-soft mt-1 text-2xl">{event.format === "Online" ? "Online" : event.city}</dd>
                <dd>{event.format === "Online" ? "Link sent after registering" : "Venue sent after registering"}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold opacity-80">Places</dt>
                <dd className="display-soft mt-1 text-2xl">{event.capacity ? `${event.capacity} people` : "Open"}</dd>
                <dd>Free to attend</dd>
              </div>
            </dl>
            <p className="measure mt-8 text-xl">{event.summary}</p>
            <h2 className="display-soft mt-10 text-3xl">What to expect</h2>
            <ul className="mt-4 space-y-3 text-lg">
              {event.details.map((d) => (
                <li key={d} className="border-b-2 border-dotted border-ink/40 pb-3">
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <ActionForm
            action={registerForEvent}
            hidden={{ eventSlug: event.slug }}
            title="Register"
            intro="Free. Takes under a minute."
            submitLabel="Save my place"
            fields={[
              { name: "name", label: "Full name", required: true, autoComplete: "name" },
              { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
              { name: "college", label: "College or workplace", autoComplete: "organization" },
            ]}
          />
        </div>
      </section>
    </PageShell>
  );
}
