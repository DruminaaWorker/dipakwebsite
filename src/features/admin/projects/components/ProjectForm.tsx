"use client";

import { useActionState, useState } from "react";
import {
  FormField,
  Notice,
  cardClass,
  fieldProps,
  h2Class,
  inputClass,
  primaryBtn,
} from "@/features/admin/shared/ui";
import { slugify } from "../form";
import { PUBLISH, type ProjectFormState, type ProjectFormValues } from "../schema";
import { saveProjectAction } from "../server/actions";
import PairRows from "./PairRows";

const TYPES = { web: "Web", mobile: "Mobile", internal: "Internal" };

const group = `${cardClass} flex flex-col gap-6 p-5 md:p-7`;

type Props = {
  csrf: string;
  initial: ProjectFormValues;
  id?: string;
  updatedAt?: string;
  wasPublished?: boolean;
};

export default function ProjectForm({ csrf, initial, id, updatedAt, wasPublished }: Props) {
  const [state, action, pending] = useActionState<ProjectFormState, FormData>(saveProjectAction, {
    n: 0,
  });
  const v = state.values ?? initial;
  const err = state.fields ?? {};
  // New projects follow the name until the slug is edited by hand.
  const [slug, setSlug] = useState(v.slug);
  const [slugTouched, setSlugTouched] = useState(!!id || !!v.slug);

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
        className={inputClass}
      />
    </FormField>
  );
  const LINES = "One per line.";
  const slugHint = wasPublished
    ? "Changing this breaks links people already have."
    : "The end of the page link: /work/your-project";

  return (
    <form key={state.n} action={action} className="flex flex-col gap-5">
      <input type="hidden" name="csrf" value={csrf} />
      {id && <input type="hidden" name="id" value={id} />}
      {updatedAt && <input type="hidden" name="updatedAt" value={updatedAt} />}

      <section className={group}>
        <h2 className={h2Class}>Basics</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField label="Name" name="name" error={err.name}>
            <input
              {...fieldProps("name", err.name)}
              defaultValue={v.name}
              onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
              className={inputClass}
            />
          </FormField>
          <FormField label="Page link (slug)" name="slug" hint={slugHint} error={err.slug}>
            <input
              {...fieldProps("slug", err.slug, slugHint)}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              pattern="[a-z0-9\-]+"
              title="Small letters, numbers and dashes only"
              className={inputClass}
            />
          </FormField>
          {text("category", "Category", "e.g. Fintech · Web app")}
          <FormField label="Type" name="type" error={err.type}>
            <select {...fieldProps("type", err.type)} defaultValue={v.type} className={inputClass}>
              <option value="">Choose…</option>
              {Object.entries(TYPES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
          {text("year", "Year", "Four digits, e.g. 2025")}
          {text("role", "Your role")}
          {text("kind", "Kind (optional)", "e.g. Client project")}
          {text("status", "Delivery status (optional)", "e.g. Delivered")}
        </div>
        {area("desc", "Short description", "Shown on cards and in search results.")}
        {area("stack", "Technologies", LINES, true)}
      </section>

      <section className={group}>
        <h2 className={h2Class}>The story</h2>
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
        />
        <PairRows
          name="features"
          legend="Features"
          labelHint="Feature name"
          initial={v.features}
          error={err.features}
        />
        <PairRows
          name="challenges"
          legend="Challenges"
          labelHint="Challenge"
          initial={v.challenges}
          error={err.challenges}
        />
      </section>

      <section className={group}>
        <h2 className={h2Class}>Results</h2>
        {area("results", "Results")}
        {area("resList", "Result highlights", LINES, true)}
      </section>

      <section className={group}>
        <h2 className={h2Class}>Google (optional)</h2>
        {text("metaTitle", "Search title", "Up to 70 characters. Empty = the project name.")}
        {area(
          "metaDescription",
          "Search description",
          "Up to 300 characters. Empty = the short description.",
        )}
      </section>

      <div className="bg-paper border-ink/20 sticky bottom-0 z-10 flex flex-col gap-3 border-t py-4">
        {state.error && <Notice error>{state.error}</Notice>}
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <button type="submit" disabled={pending} className={primaryBtn}>
            {pending ? "Saving…" : "Save"}
          </button>
          <fieldset className="flex items-center gap-5 border-0 p-0">
            <legend className="sr-only">Visibility</legend>
            {PUBLISH.map((p) => (
              <label key={p} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="publish"
                  value={p}
                  defaultChecked={(v.publish || "draft") === p}
                />
                {p === "draft" ? "Draft" : "Published"}
              </label>
            ))}
          </fieldset>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="featured" defaultChecked={v.featured} />
            Show on the home page
          </label>
        </div>
      </div>
    </form>
  );
}
