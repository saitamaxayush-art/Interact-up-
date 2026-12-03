import Link from "next/link";
import type { ReactNode } from "react";
import { getAdminData } from "@/lib/data/session";
import { StatusForm } from "./status-form";
import { AnnouncementForm, EventForm } from "./admin-forms";

const tz = "Asia/Kolkata";
const when = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: tz });

/** ISO timestamp to the value a datetime-local input expects, in India time. */
function toLocalInput(iso: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

function Section({ id, title, count, children }: { id: string; title: string; count: number; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="card scroll-mt-32 p-6">
      <h2 id={`${id}-h`} className="display-soft text-3xl">
        {title} <span className="text-lg opacity-70">({count})</span>
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b-2 border-current">
            {head.map((h) => (
              <th key={h} scope="col" className="py-2 pr-4 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const Empty = ({ cols, text }: { cols: number; text: string }) => (
  <tr>
    <td colSpan={cols} className="py-4 opacity-75">
      {text}
    </td>
  </tr>
);

const row = "border-b-2 border-dotted border-current/30 align-top";
const cell = "py-3 pr-4";

/** Admin console. requireAdmin (inside getAdminData) redirects guests and 404s members. Render inside <Suspense>. */
export async function AdminView() {
  const { inquiries, pitches, registrations, events, announcements } = await getAdminData();

  return (
    <div className="grid gap-8">
      <nav aria-label="Admin sections" className="flex flex-wrap gap-3">
        {[
          ["inquiries", "Enquiries"],
          ["pitches", "Pitches"],
          ["registrations", "Registrations"],
          ["events", "Events"],
          ["announcements", "Announcements"],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="btn btn-ghost">
            {label}
          </a>
        ))}
      </nav>

      <Section id="inquiries" title="Enquiries" count={inquiries.length}>
        <Table head={["Received", "Type", "From", "Message", "Status"]}>
          {inquiries.length === 0 && <Empty cols={5} text="No enquiries yet." />}
          {inquiries.map((q) => (
            <tr key={q.id} className={row}>
              <td className={cell}>{when.format(new Date(q.created_at))}</td>
              <td className={cell}>{q.type}</td>
              <td className={cell}>
                <span className="block font-semibold">{q.name}</span>
                <a href={`mailto:${q.email}`} className="underline underline-offset-2">
                  {q.email}
                </a>
                {q.org && <span className="block opacity-75">{q.org}</span>}
              </td>
              <td className={`${cell} max-w-md whitespace-pre-wrap`}>{q.message}</td>
              <td className={cell}>
                <StatusForm kind="inquiry" id={q.id} status={q.status} label={`enquiry from ${q.name}`} />
              </td>
            </tr>
          ))}
        </Table>
      </Section>

      <Section id="pitches" title="Pitches" count={pitches.length}>
        <Table head={["Received", "Idea", "From", "Stage and need", "Status"]}>
          {pitches.length === 0 && <Empty cols={5} text="No pitches yet." />}
          {pitches.map((p) => (
            <tr key={p.id} className={row}>
              <td className={cell}>{when.format(new Date(p.created_at))}</td>
              <td className={`${cell} max-w-md`}>
                <span className="block font-semibold">{p.title}</span>
                <span className="whitespace-pre-wrap">{p.summary}</span>
              </td>
              <td className={cell}>
                <span className="block font-semibold">{p.name}</span>
                <a href={`mailto:${p.email}`} className="underline underline-offset-2">
                  {p.email}
                </a>
              </td>
              <td className={cell}>
                {p.stage}, wants {p.looking_for}
              </td>
              <td className={cell}>
                <StatusForm kind="pitch" id={p.id} status={p.status} label={`pitch ${p.title}`} />
              </td>
            </tr>
          ))}
        </Table>
      </Section>

      <Section id="registrations" title="Registrations" count={registrations.length}>
        <Table head={["Registered", "Event", "Name", "Email", "College", "Account"]}>
          {registrations.length === 0 && <Empty cols={6} text="No registrations yet." />}
          {registrations.map((r) => (
            <tr key={r.id} className={row}>
              <td className={cell}>{when.format(new Date(r.created_at))}</td>
              <td className={cell}>{r.eventTitle}</td>
              <td className={cell}>{r.name}</td>
              <td className={cell}>
                <a href={`mailto:${r.email}`} className="underline underline-offset-2">
                  {r.email}
                </a>
              </td>
              <td className={cell}>{r.college || "Not given"}</td>
              <td className={cell}>{r.user_id ? "Member" : "Guest"}</td>
            </tr>
          ))}
        </Table>
      </Section>

      <Section id="events" title="Events" count={events.length}>
        <details className="mb-6 rounded-md border-2 border-current p-4">
          <summary className="cursor-pointer font-semibold">Create an event</summary>
          <div className="mt-4">
            <EventForm />
          </div>
        </details>
        <Table head={["Starts", "Title", "Where", "Capacity", "Status", ""]}>
          {events.length === 0 && <Empty cols={6} text="No events yet." />}
          {events.map((e) => (
            <tr key={e.id} className={row}>
              <td className={cell}>{when.format(new Date(e.starts_at))}</td>
              <td className={cell}>
                {e.status === "published" ? (
                  <Link href={`/events/${e.slug}`} className="font-semibold underline underline-offset-2">
                    {e.title}
                  </Link>
                ) : (
                  <span className="font-semibold">{e.title}</span>
                )}
                {e.sample && <span className="block text-xs opacity-75">Sample</span>}
              </td>
              <td className={cell}>
                {e.city}, {e.format}
              </td>
              <td className={cell}>{e.capacity ?? "No limit"}</td>
              <td className={cell}>{e.status}</td>
              <td className={cell}>
                <details>
                  <summary className="cursor-pointer font-semibold underline underline-offset-2">Edit</summary>
                  <div className="mt-4 min-w-[min(80vw,640px)]">
                    <EventForm
                      initial={{
                        id: e.id,
                        title: e.title,
                        slug: e.slug,
                        kind: e.kind,
                        startsAt: toLocalInput(e.starts_at),
                        city: e.city,
                        format: e.format,
                        capacity: e.capacity === null ? "" : String(e.capacity),
                        status: e.status,
                        summary: e.summary,
                        details: e.details.join("\n"),
                        sample: e.sample ? "on" : "",
                      }}
                    />
                  </div>
                </details>
              </td>
            </tr>
          ))}
        </Table>
      </Section>

      <Section id="announcements" title="Announcements" count={announcements.length}>
        <details className="mb-6 rounded-md border-2 border-current p-4">
          <summary className="cursor-pointer font-semibold">Post an announcement</summary>
          <div className="mt-4">
            <AnnouncementForm />
          </div>
        </details>
        <Table head={["Published", "Title", "Body", ""]}>
          {announcements.length === 0 && <Empty cols={4} text="No announcements yet." />}
          {announcements.map((a) => (
            <tr key={a.id} className={row}>
              <td className={cell}>{a.published_at ? when.format(new Date(a.published_at)) : "Draft"}</td>
              <td className={cell}>
                <span className="font-semibold">{a.title}</span>
                {a.sample && <span className="block text-xs opacity-75">Sample</span>}
              </td>
              <td className={`${cell} max-w-md`}>{a.body}</td>
              <td className={cell}>
                <details>
                  <summary className="cursor-pointer font-semibold underline underline-offset-2">Edit</summary>
                  <div className="mt-4 min-w-[min(80vw,520px)]">
                    <AnnouncementForm
                      initial={{ id: a.id, title: a.title, body: a.body, published: a.published_at ? "on" : "", sample: a.sample ? "on" : "" }}
                    />
                  </div>
                </details>
              </td>
            </tr>
          ))}
        </Table>
      </Section>
    </div>
  );
}
