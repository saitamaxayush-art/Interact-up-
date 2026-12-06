import { StarBadge, StreakBadge } from "@/components/art/stickers";
import { badgeLabel, type Badge } from "@/lib/badges";

/** A badge as a sticker: streak badges are round flame seals, event and special badges are stars. */
export function BadgeMark({ badge, className, title }: { badge: Pick<Badge, "kind" | "streakDays" | "name" | "color">; className?: string; title?: string }) {
  const label = badgeLabel(badge);
  return badge.kind === "streak" ? (
    <StreakBadge className={className} bg={badge.color} label={label} title={title} />
  ) : (
    <StarBadge className={className} bg={badge.color} label={label} title={title} />
  );
}
