import type { ProjectFormValues } from "./schema";

export const EMPTY_PROJECT: ProjectFormValues = {
  slug: "",
  name: "",
  category: "",
  type: "",
  year: "",
  role: "",
  stack: [],
  featured: false,
  desc: "",
  overview: "",
  problem: "",
  goals: [],
  approach: "",
  design: "",
  dev: "",
  arch: [],
  features: [],
  challenges: [],
  results: "",
  resList: [],
  publish: "draft",
};

const PAIRS = ["arch", "features", "challenges"] as const;

const str = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

const lines = (form: FormData, name: string) =>
  str(form, name)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

/** Rows come in as parallel `<name>.label` / `<name>.text` inputs; fully empty rows are dropped. */
function pairs(form: FormData, name: string): [string, string][] {
  const labels = form.getAll(`${name}.label`).map((v) => String(v).trim());
  const texts = form.getAll(`${name}.text`).map((v) => String(v).trim());
  return labels.map((l, i): [string, string] => [l, texts[i] ?? ""]).filter(([l, t]) => l || t);
}

/** Raw form values in the shape ProjectInputSchema validates. */
export function projectFromForm(form: FormData): ProjectFormValues {
  const optional = (name: string) => str(form, name) || undefined;
  const [arch, features, challenges] = PAIRS.map((p) => pairs(form, p));
  return {
    slug: str(form, "slug"),
    name: str(form, "name"),
    category: str(form, "category"),
    type: str(form, "type"),
    year: str(form, "year"),
    role: str(form, "role"),
    stack: lines(form, "stack"),
    featured: form.get("featured") === "on",
    kind: optional("kind"),
    status: optional("status"),
    desc: str(form, "desc"),
    overview: str(form, "overview"),
    problem: str(form, "problem"),
    goals: lines(form, "goals"),
    approach: str(form, "approach"),
    design: str(form, "design"),
    dev: str(form, "dev"),
    arch,
    features,
    challenges,
    results: str(form, "results"),
    resList: lines(form, "resList"),
    metaTitle: optional("metaTitle"),
    metaDescription: optional("metaDescription"),
    publish: str(form, "publish"),
  };
}

/** First free slug of the form `<slug>-copy`, `<slug>-copy-2`, ... */
export function nextCopySlug(slug: string, taken: Set<string>) {
  const base = `${slug}-copy`;
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
