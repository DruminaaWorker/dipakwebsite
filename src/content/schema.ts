import { z } from "zod";

const text = z.string().min(1, "Fill this in.");
const pair = z.tuple([text, text]);

export const ProjectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, "Use small letters, numbers and dashes only."),
  name: text,
  category: text,
  type: z.enum(["web", "mobile", "internal"]),
  year: z.string().regex(/^\d{4}$/, "Use four digits, e.g. 2025."),
  role: text,
  stack: z.array(text).min(1),
  featured: z.boolean(),
  kind: text.optional(),
  status: text.optional(),
  desc: text,
  overview: text,
  problem: text,
  goals: z.array(text).min(1),
  approach: text,
  design: text,
  dev: text,
  arch: z.array(pair).min(1),
  features: z.array(pair).min(1),
  challenges: z.array(pair).min(1),
  results: text,
  resList: z.array(text).min(1),
  // Search/share overrides; the name and desc are used when empty.
  metaTitle: text.max(70).optional(),
  metaDescription: text.max(300).optional(),
});

export const ProjectsSchema = z
  .array(ProjectSchema)
  .refine((ps) => new Set(ps.map((p) => p.slug)).size === ps.length, "Duplicate project slug");

export const SolutionSchema = z.object({
  title: text,
  front: text,
  how: text,
  icon: z.enum(["truck", "clock", "chart", "smile", "cash", "signpost"]),
});

export const TitledSchema = z.object({ title: text, desc: text });
export const GroupSchema = z.object({ group: text, items: text });
export const ChapterSchema = z.object({ role: text, org: text, points: z.array(text).min(1) });
export const CvEntrySchema = z.object({
  date: text,
  role: text,
  org: text,
  points: z.array(text).min(1),
});
export const TimelineSchema = z.object({ year: text, items: z.array(text).min(1) });
export const EducationSchema = z.object({ years: text, title: text, desc: text });
export const JourneySchema = z.object({ year: text, text });
export const GallerySchema = z.object({
  caption: text,
  aspect: z.string().regex(/^\d+ \/ \d+$/),
});

export const PROJECT_TYPES = [
  "Web app",
  "Mobile app",
  "Dashboard / ERP",
  "Backend / API",
  "Other",
] as const;
export const BUDGETS = [
  "Under ₹50k",
  "₹50k – ₹1.5L",
  "₹1.5L – ₹5L",
  "₹5L+",
  "Not sure yet",
] as const;

export const ContactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(120),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email.")
    .max(254)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "That email doesn’t look right."),
  type: z.union([z.literal(""), z.enum(PROJECT_TYPES)]).optional(),
  budget: z.union([z.literal(""), z.enum(BUDGETS)]).optional(),
  message: z
    .string()
    .trim()
    .min(1, "Please write a short message.")
    .min(20, "A little more detail, please (20+ characters).")
    .max(5000),
  // Honeypot: real users never see or fill it.
  website: z.string().max(0).optional(),
});

export type Project = z.infer<typeof ProjectSchema>;
export type Solution = z.infer<typeof SolutionSchema>;
export type Titled = z.infer<typeof TitledSchema>;
export type Group = z.infer<typeof GroupSchema>;
export type Chapter = z.infer<typeof ChapterSchema>;
export type CvEntry = z.infer<typeof CvEntrySchema>;
export type TimelineYear = z.infer<typeof TimelineSchema>;
export type ContactInput = z.infer<typeof ContactSchema>;
