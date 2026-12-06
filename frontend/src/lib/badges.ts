// Badges: the catalog shape shared by the server and the browser, plus the streak ladder as a
// fallback when the database is not reachable. The database is the source of truth.

export type BadgeKind = "streak" | "event" | "special";

export type Badge = {
  slug: string;
  name: string;
  description: string;
  kind: BadgeKind;
  streakDays: number | null;
  color: string;
  sortOrder: number;
};

export type EarnedBadge = Badge & { awardedAt: string };

export const streakBadgeFallback: Badge[] = [
  { slug: "streak-3", name: "Warmed up", description: "Three days of practice in a row. Starting is the hardest part.", kind: "streak", streakDays: 3, color: "#ff5d3a", sortOrder: 1 },
  { slug: "streak-7", name: "One week", description: "A full week of practice in a row.", kind: "streak", streakDays: 7, color: "#1f5fd6", sortOrder: 2 },
  { slug: "streak-14", name: "Fortnight", description: "Two weeks of practice in a row.", kind: "streak", streakDays: 14, color: "#172100", sortOrder: 3 },
  { slug: "streak-21", name: "Certified habit", description: "Three weeks in a row. Comes with a certificate.", kind: "streak", streakDays: 21, color: "#e3242b", sortOrder: 4 },
  { slug: "streak-45", name: "Steady voice", description: "Six and a half weeks of practice in a row.", kind: "streak", streakDays: 45, color: "#7a3cff", sortOrder: 5 },
  { slug: "streak-90", name: "Stage regular", description: "Three months of practice in a row.", kind: "streak", streakDays: 90, color: "#0e8a5f", sortOrder: 6 },
];

type BadgeRow = { slug: string; name: string; description: string; kind: BadgeKind; streak_days: number | null; color: string; sort_order: number };

export function toBadge(r: BadgeRow): Badge {
  return { slug: r.slug, name: r.name, description: r.description, kind: r.kind, streakDays: r.streak_days, color: r.color, sortOrder: r.sort_order };
}

/** Two short words for the sticker face. */
export function badgeLabel(b: Pick<Badge, "kind" | "streakDays" | "name">) {
  if (b.kind === "streak" && b.streakDays) return `DAY ${b.streakDays}`;
  return b.name.toUpperCase().split(/\s+/).slice(0, 2).map((w) => w.slice(0, 8)).join(" ");
}
