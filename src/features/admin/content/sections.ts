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
import * as services from "@/content/services";
import * as site from "@/content/site";
import { solutions } from "@/content/solutions";
import { HighlightSchema, NavItemSchema, SiteSchema } from "./schema";

const text = z.string().min(1);
const section = <T>(schema: z.ZodType<T>, fallback: T) => ({ schema, fallback });

/** Every editable content section: its Zod schema and the bundled src/content value it falls back to. */
export const SECTIONS = {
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
};

export type SectionKey = keyof typeof SECTIONS;
export type SectionValue<K extends SectionKey> = (typeof SECTIONS)[K]["fallback"];
