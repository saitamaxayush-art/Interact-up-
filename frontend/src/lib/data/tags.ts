// Cache tags used by "use cache" reads and invalidated by admin Server Actions.
export const TAGS = {
  circles: "circles",
  events: "events",
  event: (slug: string) => `event:${slug}`,
  announcements: "announcements",
  speakPrompts: "speak-prompts",
  impactStats: "impact-stats",
  certificate: (code: string) => `certificate:${code}`,
  badges: "badges",
} as const;
