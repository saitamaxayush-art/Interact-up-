// Phase 1 content. Programmes, circles and figures are taken from interactup.in (December 2026).
// Anything marked `sample: true` is placeholder until real listings come from the database in Phase 4.
import type {
  Announcement,
  Certificate,
  Circle,
  ImpactStat,
  InteractEvent,
  Program,
  SpeakPrompt,
} from "@/lib/types";

export const WHATSAPP_URL = "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0";

export const circles: Circle[] = [
  {
    id: "c1",
    slug: "impromptu-debates",
    name: "Impromptu Debates",
    summary: "Get a surprise topic, speak for two minutes, hear honest and kind feedback.",
    format: "Weekend online rounds",
    tags: ["speaking"],
  },
  {
    id: "c2",
    slug: "fluency-coaching",
    name: "Certified Fluency Coaching",
    summary: "Weekly coaching in groups of four with Shweta Shukla. Small enough that everyone speaks every session.",
    format: "Weekly, 4 people per batch",
    tags: ["speaking", "career"],
  },
  {
    id: "c3",
    slug: "connect-circle",
    name: "Connect Circle",
    summary: "Curated wellness circles of 10 to 12 peers. Share stories, play bonding games, make real friends.",
    format: "Small group sessions",
    tags: ["wellness"],
  },
  {
    id: "c4",
    slug: "mind-nutrients",
    name: "Mind Nutrients",
    summary: "Invite-only weekly micro-sharing on hard skills: case frameworks, valuation, operations.",
    format: "Weekly peer sessions",
    tags: ["skills", "career"],
  },
  {
    id: "c5",
    slug: "blueprint-syndicate",
    name: "Blueprint Syndicate",
    summary: "Co-create business ideas and co-lead startup projects with other student builders.",
    format: "Project teams",
    tags: ["startup", "skills"],
  },
  {
    id: "c6",
    slug: "weirdo-theatre",
    name: "Weirdo Theatre Collective",
    summary: "Writing, script reading and live acting meetups for people who like a stage with a story.",
    format: "Volunteer meetups",
    tags: ["creative", "speaking"],
  },
  {
    id: "c7",
    slug: "professionals-mba",
    name: "Professionals Group (MBA and CA)",
    summary: "City meetups for MBA and CA students and graduates. Referrals, skills, no ego.",
    format: "Local city chapters",
    tags: ["career"],
  },
  {
    id: "c8",
    slug: "professionals-open",
    name: "Professionals Group (Open)",
    summary: "Local corporate chapters and referrals for everyone outside MBA and CA tracks.",
    format: "Local city chapters",
    tags: ["career"],
  },
  {
    id: "c9",
    slug: "casing-challenge",
    name: "Soft Skills Casing Challenge",
    summary: "Solve practical business and social problems in teams of three. Practise leading a discussion.",
    format: "Ongoing team challenge",
    tags: ["skills", "speaking"],
  },
];

export const events: InteractEvent[] = [
  {
    id: "e1",
    slug: "impromptu-debates-stage-presence",
    title: "Impromptu Debates and Stage Presence",
    kind: "competition",
    startsAt: "2026-12-13T11:00:00+05:30",
    city: "Online",
    format: "Online",
    capacity: 60,
    summary: "A surprise topic, two minutes, and a supportive room. Winners get a certified badge.",
    details: [
      "You get your topic 30 seconds before you speak.",
      "Each speaker gets two minutes and short feedback from peers.",
      "Open to first-timers. Nobody is marked down for nerves.",
    ],
    sample: true,
  },
  {
    id: "e2",
    slug: "connect-circle-wellness-mixer",
    title: "Connect Circle Wellness Mixer",
    kind: "workshop",
    startsAt: "2026-12-20T17:30:00+05:30",
    city: "Bengaluru",
    format: "In person",
    capacity: 24,
    summary: "Share stories, play bonding games and meet people who care about the same things.",
    details: [
      "Groups of 10 to 12 with a trained host.",
      "Phones down for the first hour.",
      "Ends with an optional open-mic round.",
    ],
    sample: true,
  },
  {
    id: "e3",
    slug: "soft-skills-casing-challenge",
    title: "Collaborative Soft Skills Casing Challenge",
    kind: "challenge",
    startsAt: "2027-01-09T10:00:00+05:30",
    city: "Online",
    format: "Online",
    capacity: null,
    summary: "Solve a real business or social problem in a team of three and present it in five minutes.",
    details: [
      "Teams are matched across colleges.",
      "Every team member presents one part.",
      "Feedback focuses on structure and clarity.",
    ],
    sample: true,
  },
  {
    id: "e4",
    slug: "delhi-speakers-meetup",
    title: "Delhi Speakers Meetup",
    kind: "meetup",
    startsAt: "2027-01-17T16:00:00+05:30",
    city: "New Delhi",
    format: "In person",
    capacity: 40,
    summary: "An evening of short talks, table topics and chai. Bring a friend who never speaks up.",
    details: [
      "Five-minute talks from members.",
      "Table topics for anyone who wants a turn.",
      "Meet the city chapter leads.",
    ],
    sample: true,
  },
  {
    id: "e5",
    slug: "immersion-campus-day",
    title: "University Immersion Day",
    kind: "workshop",
    startsAt: "2027-01-24T09:30:00+05:30",
    city: "Pune",
    format: "In person",
    capacity: 120,
    summary: "A full campus day of speaking drills, team challenges and a closing showcase.",
    details: [
      "Morning drills in small groups.",
      "Afternoon team challenge.",
      "Showcase in front of faculty and peers.",
    ],
    sample: true,
  },
];

export const announcements: Announcement[] = [
  {
    id: "a1",
    title: "New fluency coaching batch",
    body: "Slots are open for the next four-person batch. Places go in order of sign-up.",
    publishedAt: "2026-12-01",
    sample: true,
  },
  {
    id: "a2",
    title: "Weekend debate topics are live",
    body: "This week's impromptu themes cover technology, food and small acts of courage.",
    publishedAt: "2026-11-28",
    sample: true,
  },
  {
    id: "a3",
    title: "Bengaluru chapter meetup",
    body: "The city chapter meets again this month. Newcomers get the first speaking slot if they want it.",
    publishedAt: "2026-11-24",
    sample: true,
  },
];

export const speakPrompts: SpeakPrompt[] = [
  { id: "p1", text: "Describe a small habit that changed your week.", difficulty: "warm-up" },
  { id: "p2", text: "Convince us that your hometown deserves a visit.", difficulty: "warm-up" },
  { id: "p3", text: "What is the most useful thing you learned outside a classroom?", difficulty: "warm-up" },
  { id: "p4", text: "Should every college have a compulsory public speaking course?", difficulty: "steady" },
  { id: "p5", text: "Explain your favourite app to someone who has never used a phone.", difficulty: "steady" },
  { id: "p6", text: "Tell us about a time you changed your mind.", difficulty: "steady" },
  { id: "p7", text: "Pitch a festival that does not exist yet.", difficulty: "stretch" },
  { id: "p8", text: "Defend the side of an argument you disagree with: exams are fair.", difficulty: "stretch" },
  { id: "p9", text: "If you ran your college for a day, what would you change first?", difficulty: "stretch" },
];

export const certificates: Certificate[] = [
  {
    code: "IU-DEMO-0001",
    holderName: "Sample Member",
    title: "21-day speaking streak",
    streakDays: 21,
    issuedAt: "2026-11-30",
    sample: true,
  },
];

export const impactStats: ImpactStat[] = [
  { id: "s1", value: 5000, suffix: "+", label: "community members", sourceNote: "Reported on interactup.in" },
  { id: "s2", value: 45, suffix: "+", label: "colleges reached", sourceNote: "Reported on interactup.in" },
  { id: "s3", value: 120, suffix: "+", label: "speaking and debate showcases", sourceNote: "Reported on interactup.in" },
  { id: "s4", value: 300, suffix: "+", label: "students helped with stage anxiety", sourceNote: "Reported by InteractUp" },
  { id: "s5", value: 400, suffix: "+", label: "case outlines solved together", sourceNote: "Reported by InteractUp" },
  { id: "s6", value: 14, suffix: "+", label: "active initiatives", sourceNote: "Reported on interactup.in" },
];

export const studentPrograms: Program[] = [
  {
    id: "sp1",
    name: "Speak Booth",
    who: "Anyone, no account needed",
    what: "A 30-second speaking challenge with an instant scorecard on pace, pauses and filler words.",
    cadence: "Any time",
    href: "/speak",
  },
  {
    id: "sp2",
    name: "Certified Fluency Coaching",
    who: "Students who want steady weekly practice",
    what: "Shweta Shukla coaches groups of four, so everyone speaks in every session.",
    cadence: "Weekly",
    href: "/circles",
  },
  {
    id: "sp3",
    name: "Impromptu Debates",
    who: "First-timers and regulars",
    what: "A surprise topic and two minutes on the mic, with peers cheering you on.",
    cadence: "Weekends",
    href: "/events",
  },
  {
    id: "sp4",
    name: "Mind Nutrients",
    who: "Students building hard skills",
    what: "Short peer sessions on case frameworks, valuation and operations.",
    cadence: "Weekly",
    href: "/circles",
  },
  {
    id: "sp5",
    name: "Connect Circle",
    who: "Anyone who wants real friends, not contacts",
    what: "Wellness circles of 10 to 12 peers with games, stories and support.",
    cadence: "Small group sessions",
    href: "/circles",
  },
  {
    id: "sp6",
    name: "Startup Launch",
    who: "Student founders and would-be co-founders",
    what: "Submit a pitch, test an MVP with the community and find a co-founder.",
    cadence: "Rolling",
    href: "/launch",
  },
];
