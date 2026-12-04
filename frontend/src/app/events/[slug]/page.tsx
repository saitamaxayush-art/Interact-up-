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

// The page depends on the address, so navigation waits for it instead of showing an empty shell.
export const instant = false;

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
            {/* The key facts, printed on an admission ticket with a tear-off stub. */}
            <div className="relative flex rotate-[-0.6deg] bg-paper text-paper-ink shadow-[10px_12px_0_rgba(58,6,16,0.45)]">
              <dl className="grid flex-1 gap-5 p-6 sm:grid-cols-3 sm:p-7 lg:grid-cols-1 xl:grid-cols-3">
                <div>
                  <dt className="text-sm font-semibold">When</dt>
                  <dd className="display-soft mt-1 text-2xl">{fullDate(event.startsAt)}</dd>
                  <dd>{time(event.startsAt)} IST</dd>
                </div>
                <div className="sm:border-l-2 sm:border-dashed sm:border-paper-ink/40 sm:pl-5 lg:border-l-0 lg:pl-0 xl:border-l-2 xl:pl-5">
                  <dt className="text-sm font-semibold">Where</dt>
                  <dd className="display-soft mt-1 text-2xl">{event.format === "Online" ? "Online" : event.city}</dd>
                  <dd>{event.format === "Online" ? "Link sent after registering" : "Venue sent after registering"}</dd>
                </div>
                <div className="sm:border-l-2 sm:border-dashed sm:border-paper-ink/40 sm:pl-5 lg:border-l-0 lg:pl-0 xl:border-l-2 xl:pl-5">
                  <dt className="text-sm font-semibold">Places</dt>
                  <dd className="display-soft mt-1 text-2xl">{event.capacity ? `${event.capacity} people` : "Open"}</dd>
                  <dd>Free to attend</dd>
                </div>
              </dl>
              <div aria-hidden className="hidden w-24 shrink-0 items-center justify-center border-l-[3px] border-dashed border-paper-ink/60 sm:flex">
                <span className="display -rotate-90 text-4xl whitespace-nowrap">Admit one</span>
              </div>
              <svg aria-hidden viewBox="0 0 20 20" className="absolute top-1/2 -left-3 size-6 -translate-y-1/2">
                <circle cx="10" cy="10" r="10" fill="var(--field)" />
              </svg>
              <svg aria-hidden viewBox="0 0 20 20" className="absolute top-1/2 -right-3 size-6 -translate-y-1/2">
                <circle cx="10" cy="10" r="10" fill="var(--field)" />
              </svg>
            </div>
            <p className="measure mt-10 text-xl">{event.summary}</p>
            <h2 className="display mt-12 text-5xl sm:text-6xl">What to expect</h2>
            {/* The run of show, written out on cue cards. */}
            <ol className="mt-6 grid gap-5 sm:grid-cols-2">
              {event.details.map((d, i) => (
                <li
                  key={d}
                  className="ruled relative rounded-md p-5 pt-4 text-[#1b1714] shadow-[5px_6px_0_rgba(58,6,16,0.4)]"
                  style={{ rotate: `${i % 2 ? 1.2 : -1}deg` }}
                >
                  <span className="hand block border-b-2 border-[#e3242b] pb-1 text-xl">Cue {i + 1}</span>
                  <span className="lines mt-1 block text-lg">{d}</span>
                </li>
              ))}
            </ol>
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
