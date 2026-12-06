import type { PaletteName } from "@/lib/types";

export type NavItem = {
  href: string;
  label: string;
  hint: string;
  palette: PaletteName;
  group: "doors" | "do" | "about";
};

export const nav: NavItem[] = [
  { href: "/students", label: "Students", hint: "Practise, join a circle, get on stage", palette: "students", group: "doors" },
  { href: "/colleges", label: "Colleges", hint: "Bring the Immersion Program to campus", palette: "colleges", group: "doors" },
  { href: "/partners", label: "Partners", hint: "Sponsor, collaborate, hire", palette: "partners", group: "doors" },
  { href: "/community", label: "Community", hint: "Meetups, announcements, WhatsApp", palette: "community", group: "doors" },
  { href: "/speak", label: "Speak Booth", hint: "A 30-second challenge, right now", palette: "speak", group: "do" },
  { href: "/circles", label: "Find your circle", hint: "Five questions, one match", palette: "circles", group: "do" },
  { href: "/events", label: "Events", hint: "Debates, mixers, campus days", palette: "events", group: "do" },
  { href: "/streaks", label: "Streaks", hint: "Show up daily, earn a certificate", palette: "streaks", group: "do" },
  { href: "/leaderboard", label: "Leaderboard", hint: "Who has the most badges", palette: "streaks", group: "do" },
  { href: "/verify", label: "Your certificates", hint: "See yours, or check anyone's ID", palette: "paper", group: "do" },
  { href: "/launch", label: "Startup Launch", hint: "Pitch, test, find a co-founder", palette: "launch", group: "do" },
  { href: "/impact", label: "Impact", hint: "What InteractUp has done so far", palette: "impact", group: "about" },
];

/** Swatch colours for the nav, kept in sync with the palette tokens in globals.css. */
export const paletteSwatch: Record<PaletteName, { field: string; ink: string }> = {
  home: { field: "#FFC531", ink: "#3D0610" },
  students: { field: "#8FE3B0", ink: "#06331F" },
  colleges: { field: "#8CCBFF", ink: "#0A2148" },
  partners: { field: "#FF6A3D", ink: "#240600" },
  community: { field: "#FFA62B", ink: "#2B1200" },
  speak: { field: "#14060A", ink: "#FFE9B8" },
  circles: { field: "#4FD8CF", ink: "#032C2A" },
  events: { field: "#BF1A33", ink: "#FFF1D9" },
  streaks: { field: "#CDF54A", ink: "#172100" },
  launch: { field: "#2B4BFF", ink: "#F4F5FF" },
  impact: { field: "#ECE7DC", ink: "#1B1714" },
  paper: { field: "#F3EFE7", ink: "#221A14" },
};
