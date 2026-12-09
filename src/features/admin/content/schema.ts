import { z } from "zod";

const text = z.string().min(1);
const optionalHttps = z.union([z.literal(""), z.url({ protocol: /^https$/ })]);

export const HighlightSchema = z.object({ text, keys: z.array(text) });
export const NavItemSchema = z.object({ label: text, href: z.string().regex(/^\/[a-z0-9/-]*$/) });
export const SiteSchema = z.object({
  name: text,
  email: z.union([z.literal(""), z.email()]),
  linkedin: optionalHttps,
  github: optionalHttps,
});

export type NavItem = z.infer<typeof NavItemSchema>;
export type Site = z.infer<typeof SiteSchema>;
