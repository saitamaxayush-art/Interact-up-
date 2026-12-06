import Link from "next/link";
import { getMyDashboard } from "@/lib/data/session";
import { Dashboard } from "./dashboard";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { fullDate } from "@/lib/format";
import { getBadges } from "@/lib/data";
import { BadgeShelf } from "@/components/badges/badge-shelf";
import { StreakBadge } from "@/components/art/stickers";
import { ProfileForm } from "./profile-form";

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
          to earn badges and certificates, appear on the leaderboard and keep your streak across devices.
        </p>
        <Dashboard />
      </>
    );
  }

  const { user, attempts, streak, certificates, registrations, badges, profile, rank } = me;
  const catalog = await getBadges();
  const name = profile.fullName || user.name;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <>
      {/* The member card: who you are and what you have earned at a glance. */}
      <div className="card relative mt-6 mb-8 overflow-hidden p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-6">
          <span aria-hidden className="display grid size-20 shrink-0 place-items-center rounded-full border-[3px] border-paper-ink bg-paper-ink text-4xl text-paper sm:size-24 sm:text-5xl">
            {initials || "?"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="display-soft text-3xl sm:text-4xl">{name}</p>
            <p className="opacity-80">
              {profile.college ? `${profile.college} · ` : ""}Member since {dateFmt.format(new Date(profile.joinedAt))}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user.isAdmin && (
              <Link href="/admin" className="btn btn-paper">
                Admin
              </Link>
            )}
            <SignOutButton />
          </div>
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="flex items-center gap-3">
            <StreakBadge className="w-14 shrink-0" label={`DAY ${streak}`} />
            <div>
              <dt className="text-sm font-semibold">Streak</dt>
              <dd className="display text-4xl tabular-nums">{streak}</dd>
            </div>
          </div>
          <div>
            <dt className="text-sm font-semibold">Badges</dt>
            <dd className="display text-4xl tabular-nums">{badges.length}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold">Certificates</dt>
            <dd className="display text-4xl tabular-nums">{certificates.length}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold">Leaderboard</dt>
            <dd className="display text-4xl tabular-nums">{rank ? `#${rank}` : "–"}</dd>
            <dd className="text-xs opacity-75">
              {rank ? (
                <Link href="/leaderboard" className="underline underline-offset-2">
                  See the board
                </Link>
              ) : profile.showOnLeaderboard ? (
                "Earn a badge to join"
              ) : (
                "Hidden by you"
              )}
            </dd>
          </div>
        </dl>
      </div>

      <section aria-labelledby="badges-h" className="card mb-8 p-6 sm:p-8">
        <h2 id="badges-h" className="display text-4xl sm:text-5xl">
          Your badges
        </h2>
        <p className="mt-2 opacity-85">Streak badges are earned automatically. They stay yours even if a streak breaks.</p>
        <div className="mt-6">
          <BadgeShelf catalog={catalog} earned={badges} />
        </div>
      </section>

      <h2 className="display mb-4 text-4xl sm:text-5xl">Your practice</h2>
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
      <Settings profile={profile} />
    </>
  );
}

function Settings({ profile }: { profile: { fullName: string; college: string; showOnLeaderboard: boolean } }) {
  return (
    <details className="card mt-6 p-6">
      <summary className="display-soft cursor-pointer text-2xl">Edit profile</summary>
      <div className="mt-5">
        <ProfileForm {...profile} />
      </div>
      <p className="mt-6 border-t-2 border-dotted border-current/30 pt-4">
        <Link href="/reset-password" className="font-semibold underline underline-offset-4">
          Change your password
        </Link>
      </p>
    </details>
  );
}

export function MemberViewFallback() {
  return (
    <div className="card mt-10 p-8" aria-busy="true">
      <p className="display-soft text-2xl">Loading your practice</p>
    </div>
  );
}
