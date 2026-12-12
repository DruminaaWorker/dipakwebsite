import { z } from "zod";
import { ProjectSchema, type Project } from "@/content/schema";

export const PUBLISH = ["draft", "published"] as const;

/** A project as edited in the admin: the public ProjectSchema plus its publish state. */
export const ProjectInputSchema = ProjectSchema.extend({ publish: z.enum(PUBLISH) });
export type ProjectInput = z.infer<typeof ProjectInputSchema>;

/** Unvalidated form values, echoed back on error so nothing typed is lost. */
export type ProjectFormValues = Omit<ProjectInput, "type" | "publish"> & {
  type: string;
  publish: string;
};

export type ProjectFormState = {
  n: number;
  error?: string;
  fields?: Record<string, string>;
  values?: ProjectFormValues;
  /** Saved: the page to load next. */
  saved?: string;
};

export type ProjectRow = {
  id: string;
  slug: string;
  name: string;
  year: string;
  status: (typeof PUBLISH)[number];
  featured: boolean;
  /** Main image, if one is chosen. */
  src: string | null;
  /** When its text was last saved, e.g. "2d ago". */
  edited: string;
};

export type ProjectRecord = {
  id: string;
  status: (typeof PUBLISH)[number];
  updatedAt: string;
  project: Project;
};
