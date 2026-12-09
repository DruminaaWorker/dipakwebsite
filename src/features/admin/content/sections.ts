import { z } from "zod";
import * as about from "@/content/about";
import * as experience from "@/content/experience";
import {
  ChapterSchema,
  CvEntrySchema,
  EducationSchema,
  GallerySchema,
  GroupSchema,
  JourneySchema,
  SolutionSchema,
  TimelineSchema,
  TitledSchema,
} from "@/content/schema";
import { pageSeo } from "@/content/seo";
import * as services from "@/content/services";
import * as site from "@/content/site";
import { solutions } from "@/content/solutions";
import { HighlightSchema, NavItemSchema, SiteSchema } from "./schema";

const text = z.string().min(1);
const section = <T>(schema: z.ZodType<T>, fallback: T) => ({ schema, fallback });

const PageSeoSchema = z.object({ title: z.string().trim().max(70), description: text.max(300) });
const SeoPagesSchema = z.object({
  home: PageSeoSchema,
  work: PageSeoSchema,
  experience: PageSeoSchema,
  about: PageSeoSchema,
  contact: PageSeoSchema,
  resume: PageSeoSchema,
});

/** Home page blocks after the hero, in their default order. */
export const HOME_SECTIONS = ["solutions", "selected", "about", "capabilities", "next"] as const;
const HomeSectionsSchema = z
  .array(z.object({ id: z.enum(HOME_SECTIONS), visible: z.boolean() }))
  .length(HOME_SECTIONS.length)
  .refine((a) => new Set(a.map((s) => s.id)).size === a.length, "Each section must appear once.");

/** Every editable content section: its Zod schema and the bundled src/content value it falls back to. */
export const SECTIONS = {
  "home.sections": section(
    HomeSectionsSchema,
    HOME_SECTIONS.map((id) => ({ id, visible: true })),
  ),
  "about.preview": section(HighlightSchema, about.aboutPreview),
  "about.mission": section(HighlightSchema, about.mission),
  "about.vision": section(text, about.vision),
  "about.journey_marquee": section(text, about.journeyMarquee),
  "about.journey": section(z.array(JourneySchema), about.journey),
  "about.beliefs": section(z.array(TitledSchema), about.beliefs),
  "about.interests": section(z.array(TitledSchema), about.interests),
  "about.gallery": section(z.array(GallerySchema), about.gallery),
  "experience.chapters": section(z.array(ChapterSchema), experience.chapters),
  "experience.education": section(EducationSchema, experience.education),
  "experience.toolkit": section(z.array(GroupSchema), experience.toolkit),
  "experience.timeline": section(z.array(TimelineSchema), experience.timeline),
  "resume.experience": section(z.array(CvEntrySchema), experience.cvExperience),
  "resume.skills": section(z.array(GroupSchema), experience.cvSkills),
  "resume.security": section(z.array(text), experience.cvSecurity),
  "resume.languages": section(text, experience.languages),
  "services.capabilities": section(z.array(TitledSchema), services.capabilities),
  "services.capabilities_marquee": section(text, services.capabilitiesMarquee),
  "services.services": section(z.array(TitledSchema), services.services),
  "solutions.items": section(z.array(SolutionSchema).length(6), solutions),
  "site.settings": section(SiteSchema, site.site),
  "site.primary_nav": section(z.array(NavItemSchema), site.primaryNav),
  "site.menu_nav": section(z.array(NavItemSchema), site.menuNav),
  "seo.pages": section(SeoPagesSchema, pageSeo),
};

export type SectionKey = keyof typeof SECTIONS;

export const isSectionKey = (k: string): k is SectionKey => Object.hasOwn(SECTIONS, k);

/** Arrays in these sections keep their length: items can be edited and reordered, not added or removed. */
export const FIXED_LENGTH: readonly SectionKey[] = ["home.sections", "solutions.items"];

/** Admin navigation. Site settings and navigation are edited under Settings. */
export const CONTENT_GROUPS: [string, SectionKey[]][] = [
  ["Home", ["home.sections", "solutions.items", "services.capabilities", "services.capabilities_marquee", "about.preview"]],
  ["About", ["about.mission", "about.vision", "about.journey_marquee", "about.journey", "about.beliefs", "about.interests", "about.gallery"]],
  ["Experience", ["experience.chapters", "experience.timeline", "experience.education", "experience.toolkit"]],
  ["Résumé", ["resume.experience", "resume.skills", "resume.security", "resume.languages"]],
  ["Services", ["services.services"]],
];
export const SETTINGS_SECTIONS: SectionKey[] = ["site.settings", "site.primary_nav", "site.menu_nav", "seo.pages"];

export const sectionTitle = (k: SectionKey) => {
  const s = k.split(".")[1].replace(/_/g, " ");
  return `${k.split(".")[0]} · ${s}`;
};
export type SectionValue<K extends SectionKey> = (typeof SECTIONS)[K]["fallback"];
