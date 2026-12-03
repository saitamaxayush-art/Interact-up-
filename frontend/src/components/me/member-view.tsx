import Link from "next/link";
import { getMyDashboard } from "@/lib/data/session";
import { Dashboard } from "./dashboard";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { fullDate } from "@/lib/format";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** Request-time view: members see their saved history, guests see this device's history. Render inside <Suspense>. */
export async function MemberView() {
  const me = await getMyDashboard();

  if (!me) {
    return (
      <>
        <p className="measure mt-4 mb-10 text-lg">
          Saved on this device only.{" "}
          <Link href="/signup" className="font-semibold underline underline-offset-4">
            Create a free account
          </Link>{" "}
          or{" "}
          <Link href="/login?next=/me" className="font-semibold underline underline-offset-4">
            sign in
          </Link>{" "}
          to keep your history and streak across devices.
        </p>
        <Dashboard />
      </>
    );
  }

  const { user, attempts, streak, certificates, registrations } = me;
  return (
    <>
      <div className="mt-4 mb-10 flex flex-wrap items-center justify-between gap-4">
        <p className="measure text-lg">
          Signed in as <strong>{user.name}</strong>. Every Speak Booth round you finish while signed in is saved here and counts toward your streak.
        </p>
        <div className="flex flex-wrap gap-3">
          {user.isAdmin && (
            <Link href="/admin" className="btn btn-paper">
              Admin
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>

      <Dashboard saved={attempts} savedStreak={streak} />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="display-soft text-2xl">Certificates</h2>
          {certificates.length === 0 ? (
            <p className="mt-3">
              Practise 21 days in a row to earn your first certificate. You are on day {streak}.
            </p>
          ) : (
            <ul className="mt-4">
              {certificates.map((c) => (
                <li key={c.code} className="grid grid-cols-[1fr_auto] gap-4 border-b-2 border-dotted border-current/30 py-3">
                  <span>
                    <span className="block font-semibold">{c.title}</span>
                    <span className="text-sm opacity-75">Issued {dateFmt.format(new Date(c.issuedAt))}</span>
                  </span>
                  <Link href={`/verify/${c.code}`} className="font-semibold underline underline-offset-4">
                    {c.code}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-6">
          <h2 className="display-soft text-2xl">Your events</h2>
          {registrations.length === 0 ? (
            <p className="mt-3">
              Nothing booked yet.{" "}
              <Link href="/events" className="font-semibold underline underline-offset-4">
                See what is on
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-4">
              {registrations.map((r) => (
                <li key={r.id} className="border-b-2 border-dotted border-current/30 py-3">
                  {r.event ? (
                    <Link href={`/events/${r.event.slug}`} className="block font-semibold underline-offset-4 hover:underline">
                      {r.event.title}
                    </Link>
                  ) : (
                    <span className="block font-semibold">Event no longer listed</span>
                  )}
                  {r.event && (
                    <span className="text-sm opacity-75">
                      {fullDate(r.event.startsAt)}, {r.event.city}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

export function MemberViewFallback() {
  return (
    <div className="card mt-10 p-8" aria-busy="true">
      <p className="display-soft text-2xl">Loading your practice</p>
    </div>
  );
}
