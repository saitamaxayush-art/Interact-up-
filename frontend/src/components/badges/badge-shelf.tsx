import type { Badge, EarnedBadge } from "@/lib/badges";
import { BadgeMark } from "./badge-mark";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/**
 * Every badge there is to earn. Streak badges show the whole ladder, earned ones in colour with
 * the date and the rest greyed out with what they need. Event and special badges appear once earned.
 */
export function BadgeShelf({ catalog, earned }: { catalog: Badge[]; earned: EarnedBadge[] }) {
  const got = new Map(earned.map((b) => [b.slug, b]));
  const streak = catalog.filter((b) => b.kind === "streak").sort((a, b) => a.sortOrder - b.sortOrder);
  const events = earned.filter((b) => b.kind !== "streak");

  return (
    <div className="grid gap-8">
      <div>
        <p className="display-soft text-2xl">Streak badges</p>
        <ul className="mt-5 grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-6">
          {streak.map((b, i) => {
            const e = got.get(b.slug);
            return (
              <li key={b.slug} className="flex flex-col items-center text-center">
                <div className={`w-20 transition-transform duration-300 sm:w-24 ${e ? `drop-shadow-[0_8px_10px_rgba(0,0,0,0.25)] hover:scale-110 ${i % 2 ? "rotate-6" : "-rotate-6"}` : "opacity-35 grayscale"}`}>
                  <BadgeMark badge={b} className="w-full" title={`${b.name}${e ? ", earned" : ", locked"}`} />
                </div>
                <p className="display-soft mt-2 text-base leading-tight">{b.name}</p>
                <p className="text-xs opacity-75">{e ? `Earned ${dateFmt.format(new Date(e.awardedAt))}` : `${b.streakDays}-day streak`}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <p className="display-soft text-2xl">Event badges</p>
        {events.length === 0 ? (
          <p className="mt-2 opacity-85">Take part in InteractUp events with your account and the badges they award will show up here.</p>
        ) : (
          <ul className="mt-5 grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-6">
            {events.map((b, i) => (
              <li key={b.slug} className="flex flex-col items-center text-center">
                <div className={`w-20 drop-shadow-[0_8px_10px_rgba(0,0,0,0.25)] transition-transform duration-300 hover:scale-110 sm:w-24 ${i % 2 ? "rotate-6" : "-rotate-6"}`}>
                  <BadgeMark badge={b} className="w-full" title={b.name} />
                </div>
                <p className="display-soft mt-2 text-base leading-tight">{b.name}</p>
                <p className="text-xs opacity-75">Earned {dateFmt.format(new Date(b.awardedAt))}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
