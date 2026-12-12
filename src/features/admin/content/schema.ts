import { z } from "zod";

const text = z.string().min(1, "Fill this in.");
const optionalHttps = z.union([z.literal(""), z.url({ protocol: /^https$/ })]);

export const HighlightSchema = z.object({ text, keys: z.array(text) });
export const NavItemSchema = z.object({
  label: text,
  href: z.string().regex(/^\/[a-z0-9/-]*$/),
  /** Hidden links stay in the list so they can be shown again. */
  hidden: z.boolean().optional(),
});
export const SiteSchema = z.object({
  name: text,
  email: z.union([z.literal(""), z.email()]),
  linkedin: optionalHttps,
  github: optionalHttps,
  /** International number; spaces, dashes and brackets are dropped. Older saves without it read as "". */
  whatsapp: z.preprocess(
    (v) => (typeof v === "string" ? v.replace(/[\s()-]/g, "") : (v ?? "")),
    z.union([
      z.literal(""),
      z
        .string()
        .regex(/^\+[1-9]\d{7,14}$/, "Use the full number with country code, e.g. +91 98765 43210."),
    ]),
  ),
});

export type ActionResult = { ok: true } | { ok: false; error: string };

/** "experience.chapters › #2 › points": readable location of the first validation problem. */
export function firstIssue(issues: { path: PropertyKey[]; message: string }[]) {
  const i = issues[0];
  const where = i.path.map((p) => (typeof p === "number" ? `#${p + 1}` : String(p))).join(" › ");
  return where ? `${where}: ${i.message}` : i.message;
}

const PDF_MAX = 4 * 1024 * 1024;
/** Checks the bytes, not the file name or the browser-sent type. */
export const isPdf = (b: Buffer) =>
  b.length > 0 && b.length <= PDF_MAX && b.subarray(0, 5).toString("latin1") === "%PDF-";

export type NavItem = z.infer<typeof NavItemSchema>;
export type Site = z.infer<typeof SiteSchema>;
