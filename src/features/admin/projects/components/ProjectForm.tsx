"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Badge,
  FormField,
  Notice,
  cardClass,
  fieldProps,
  h2Class,
  inputClass,
  primaryBtn,
  secondaryBtn,
  switchClass,
  useUnsavedGuard,
} from "@/features/admin/shared/ui";
import { projectFromForm, slugify } from "../form";
import type { ProjectFormState, ProjectFormValues } from "../schema";
import { saveProjectAction } from "../server/actions";
import PairRows from "./PairRows";

const TYPES = { web: "Web", mobile: "Mobile", internal: "Internal" };

const group = `${cardClass} flex flex-col gap-4 p-[18px]`;

// Read the way the server reads it, so stray spaces and empty rows don't count as changes.
const read = (form: HTMLFormElement) =>
  JSON.stringify({ ...projectFromForm(new FormData(form)), publish: "" });

type Props = {
  csrf: string;
  initial: ProjectFormValues;
  id?: string;
  updatedAt?: string;
  published?: boolean;
  /** The saved slug: an earlier version in the form can have another one. */
  previewSlug?: string;
  /** An earlier version is in the form: it counts as a change until it's saved. */
  loaded?: boolean;
  /** Shown above the fields, e.g. "Saved". */
  notice?: React.ReactNode;
  /** Extra cards in the side column. */
  children?: React.ReactNode;
};

export default function ProjectForm({
  csrf,
  initial,
  id,
  updatedAt,
  published = false,
  previewSlug,
  loaded = false,
  notice,
  children,
}: Props) {
  const [state, setState] = useState<ProjectFormState>({ n: 0 });
  const [busy, setBusy] = useState(false);
  const v = state.values ?? initial;
  const err = state.fields ?? {};
  // New projects follow the name until the slug is edited by hand.
  const [slug, setSlug] = useState(v.slug);
  const [slugTouched, setSlugTouched] = useState(!!id || !!v.slug);

  // The version these fields came from. A page refresh must not move it, or another tab's save gets overwritten.
  const [openedAt] = useState(updatedAt);

  const form = useRef<HTMLFormElement>(null);
  const saved = useRef<string>(undefined);
  const [changed, setChanged] = useState(false);
  const check = useCallback(() => {
    if (form.current && saved.current !== undefined)
      setChanged(read(form.current) !== saved.current);
  }, []);
  useEffect(() => {
    saved.current ??= read(form.current!);
  }, []);
  const dirty = loaded || changed;
  useUnsavedGuard(dirty && !busy);

  // Called directly, not as <form action>: as a form action the result often waited
  // for the next keystroke before it showed (Next 15.5), leaving "Saving…" on screen.
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    setBusy(true);
    const next = await saveProjectAction(state, data).catch((): ProjectFormState => ({
      ...state,
      n: state.n + 1,
      error: "Something went wrong. Nothing was saved.",
    }));
    // A full load: fresh data everywhere, and nothing left waiting on the router.
    if (next.saved) return location.assign(next.saved);
    setState(next);
    setBusy(false);
  };

  const text = (name: keyof ProjectFormValues, label: string, hint?: string) => (
    <FormField label={label} name={name} hint={hint} error={err[name]}>
      <input
        {...fieldProps(name, err[name], hint)}
        defaultValue={String(v[name] ?? "")}
        className={inputClass}
      />
    </FormField>
  );
  const area = (name: keyof ProjectFormValues, label: string, hint?: string, list = false) => (
    <FormField label={label} name={name} hint={hint} error={err[name]}>
      <textarea
        {...fieldProps(name, err[name], hint)}
        defaultValue={list ? (v[name] as string[]).join("\n") : String(v[name] ?? "")}
        rows={list ? 4 : 3}
        className={`${inputClass} leading-[1.55]`}
      />
    </FormField>
  );
  const LINES = "One per line.";
  const slugHint = published
    ? "Changing this breaks links people already have."
    : "The end of the page link: /work/your-project";

  return (
    <form
      key={state.n}
      ref={form}
      onSubmit={submit}
      onInput={check}
      // Enter would press the first button, which can unpublish the project.
      onKeyDown={(e) =>
        e.key === "Enter" && e.target instanceof HTMLInputElement && e.preventDefault()
      }
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="csrf" value={csrf} />
      {/* Not named "id": that would hide form.id. */}
      {id && <input type="hidden" name="projectId" value={id} />}
      {openedAt && <input type="hidden" name="updatedAt" value={openedAt} />}

      <div className="bg-paper sticky top-14 z-10 flex flex-wrap items-center justify-between gap-3 py-2 min-[820px]:top-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/projects" className="text-muted hover:text-ink text-[13px]">
            ← Projects
          </Link>
          <Badge tone={published ? "good" : "plain"}>{published ? "Published" : "Draft"}</Badge>
          <span role="status" className="text-accent font-mono text-[11px]">
            {dirty && "● Unsaved changes"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {previewSlug && (
            <a
              href={`/api/admin/preview?slug=${previewSlug}`}
              target="_blank"
              rel="noopener"
              title="Opens the last saved version"
              className={secondaryBtn}
            >
              Preview
            </a>
          )}
          <button
            type="submit"
            name="publish"
            value="draft"
            disabled={busy}
            className={secondaryBtn}
          >
            {published ? "Unpublish" : "Save draft"}
          </button>
          <button
            type="submit"
            name="publish"
            value="published"
            disabled={busy || (published && !dirty)}
            className={primaryBtn}
          >
            {busy ? "Saving…" : published ? "Save & update site" : "Publish"}
          </button>
        </div>
      </div>

      {state.error ? <Notice error>{state.error}</Notice> : notice}

      <div className="flex flex-col gap-1.5">
        <input
          {...fieldProps("name", err.name)}
          aria-label="Project title"
          placeholder="Project title"
          defaultValue={v.name}
          onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
          className="border-line placeholder:text-faint focus:border-accent aria-[invalid=true]:border-danger w-full border-b bg-transparent pt-1.5 pb-3 text-[30px] font-semibold tracking-[-.02em]"
        />
        {err.name && (
          <p id="name-error" className="text-danger m-0 text-[13px]">
            {err.name}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-4">
          <section className={group}>
            <h2 className={h2Class}>Basics</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="URL slug" name="slug" hint={slugHint} error={err.slug}>
                <input
                  {...fieldProps("slug", err.slug, slugHint)}
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  pattern="[a-z0-9\-]+"
                  title="Small letters, numbers and dashes only"
                  className={`${inputClass} font-mono`}
                />
              </FormField>
              {text("year", "Year", "Four digits, e.g. 2025")}
              {text("role", "Role")}
              {text("category", "Category", "e.g. Fintech · Web app")}
              <FormField label="Type" name="type" error={err.type}>
                <select
                  {...fieldProps("type", err.type)}
                  defaultValue={v.type}
                  className={inputClass}
                >
                  <option value="">Choose…</option>
                  {Object.entries(TYPES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </FormField>
              {text("kind", "Kind (optional)", "e.g. Client project")}
              {text("status", "Delivery status (optional)", "e.g. Delivered")}
            </div>
            {area("desc", "Summary", "Shown on cards and in search results.")}
            {area("stack", "Technologies", LINES, true)}
          </section>

          <section className={group}>
            <h2 className={h2Class}>Case study</h2>
            {area("overview", "Overview")}
            {area("problem", "Problem")}
            {area("goals", "Goals", LINES, true)}
            {area("approach", "Approach")}
            {area("design", "Design")}
            {area("dev", "Development")}
          </section>

          <section className={group}>
            <h2 className={h2Class}>Details</h2>
            <PairRows
              name="arch"
              legend="Architecture"
              labelHint="Layer, e.g. API"
              initial={v.arch}
              error={err.arch}
              onRowsChange={check}
            />
            <PairRows
              name="features"
              legend="Features"
              labelHint="Feature name"
              initial={v.features}
              error={err.features}
              onRowsChange={check}
            />
            <PairRows
              name="challenges"
              legend="Challenges"
              labelHint="Challenge"
              initial={v.challenges}
              error={err.challenges}
              onRowsChange={check}
            />
          </section>

          <section className={group}>
            <h2 className={h2Class}>Results</h2>
            {area("results", "Results")}
            {area("resList", "Result highlights", LINES, true)}
          </section>

          <section className={group}>
            <h2 className={h2Class}>Google listing (optional)</h2>
            {text("metaTitle", "Title", "Up to 70 characters. Empty = the project title.")}
            {area("metaDescription", "Description", "Up to 300 characters. Empty = the summary.")}
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <label
            className={`${cardClass} flex cursor-pointer items-center justify-between gap-3 p-4`}
          >
            <span className="flex flex-col gap-0.5">
              <span className="text-[13px] font-semibold">Featured</span>
              <span className="text-muted text-[12px]">Shown on Home and large on Work</span>
            </span>
            <input
              type="checkbox"
              name="featured"
              defaultChecked={v.featured}
              className={switchClass}
            />
          </label>
          {children}
        </div>
      </div>
    </form>
  );
}
