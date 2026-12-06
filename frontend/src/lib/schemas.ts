import { z } from "zod";

const name = z.string().trim().min(2, "Enter your full name").max(80, "Keep it under 80 characters");
const email = z.string().trim().toLowerCase().pipe(z.email("Enter an email address like name@college.edu").max(120));

export const inquirySchema = z.object({
  type: z.enum(["college", "partner", "coaching"]),
  name,
  email,
  org: z.string().trim().max(120).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more, at least 10 characters")
    .max(1500, "Keep it under 1,500 characters"),
});

export const pitchSchema = z.object({
  name,
  email,
  title: z.string().trim().min(3, "Give your idea a name").max(80),
  stage: z.enum(["idea", "prototype", "mvp", "revenue"], { error: "Choose a stage" }),
  summary: z
    .string()
    .trim()
    .min(30, "Describe the problem and your solution in at least 30 characters")
    .max(1200, "Keep it under 1,200 characters"),
  lookingFor: z.enum(["feedback", "cofounder", "testers"], { error: "Choose what you need" }),
});

export const rsvpSchema = z.object({
  eventSlug: z.string().min(1),
  name,
  email,
  college: z.string().trim().max(120).optional().default(""),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(8, "Passwords are at least 8 characters"),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
export type PitchInput = z.infer<typeof pitchSchema>;
export type RsvpInput = z.infer<typeof rsvpSchema>;

/** Flattens Zod issues into { field: firstMessage } for inline form errors. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
