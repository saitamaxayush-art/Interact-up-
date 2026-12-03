// Zod schemas for the backend-only actions (auth, member saves, admin). Public form schemas
// stay in lib/schemas.ts, shared with the UI.
import { z } from "zod";

const name = z.string().trim().min(2, "Enter your full name").max(80, "Keep it under 80 characters");
const email = z.email("Enter an email address like name@college.edu").max(120);

export const signUpSchema = z.object({
  name,
  email,
  password: z.string().min(8, "Use at least 8 characters").max(72, "Keep it under 72 characters"),
});

// Browser-measured ratios: clamp rather than reject small float drift.
const unit = z.number().transform((v) => Math.min(1, Math.max(0, v)));
export const speakMetricsSchema = z.object({
  durationS: z.number().min(0).max(600),
  speakingRatio: unit,
  longestPauseS: z.number().min(0).max(600),
  pauses: z.number().int().min(0).max(1000),
  steadiness: unit,
  words: z.number().int().min(0).max(5000).nullable(),
  wpm: z.number().min(0).max(1000).nullable(),
  fillers: z.number().int().min(0).max(5000).nullable(),
  transcript: z.string().max(5000).nullable(),
  mode: z.enum(["voice", "timer"]),
});

export const speakAttemptSchema = z.object({
  promptId: z.string().max(64),
  promptText: z.string().trim().min(1).max(300),
  score: z.number().transform((v) => Math.round(Math.min(100, Math.max(0, v)))),
  metrics: speakMetricsSchema,
});

export const quizResultSchema = z.object({
  answers: z.array(z.number().int().min(0).max(20)).min(1).max(20),
  matchedSlugs: z.array(z.string().max(80)).max(20).default([]),
});

export const reviewStatusSchema = z.object({
  id: z.uuid(),
  status: z.enum(["new", "in_progress", "closed"]),
});

const lines = z
  .string()
  .max(3000)
  .optional()
  .default("")
  .transform((s) =>
    s
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 12),
  );

export const eventSchema = z.object({
  id: z.union([z.uuid(), z.literal("")]).optional().default(""),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single dashes"),
  title: z.string().trim().min(3, "Give the event a title").max(120),
  kind: z.enum(["competition", "workshop", "challenge", "meetup"], { error: "Choose a kind" }),
  startsAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Pick a date and time")
    .transform((s) => `${s}:00+05:30`),
  city: z.string().trim().min(2, "Enter a city or Online").max(80),
  format: z.enum(["Online", "In person"], { error: "Choose a format" }),
  capacity: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((s) => s === "" || (/^\d+$/.test(s) && Number(s) > 0 && Number(s) <= 100000), "Enter a positive number or leave empty")
    .transform((s) => (s === "" ? null : Number(s))),
  summary: z.string().trim().max(400).optional().default(""),
  details: lines,
  status: z.enum(["draft", "published", "cancelled"], { error: "Choose a status" }),
  sample: z
    .string()
    .optional()
    .transform((v) => v === "on"),
});

export const announcementSchema = z.object({
  id: z.union([z.uuid(), z.literal("")]).optional().default(""),
  title: z.string().trim().min(3, "Give it a title").max(120),
  body: z.string().trim().min(3, "Write a short body").max(2000),
  published: z
    .string()
    .optional()
    .transform((v) => v === "on"),
  sample: z
    .string()
    .optional()
    .transform((v) => v === "on"),
});
