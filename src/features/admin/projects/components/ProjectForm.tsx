"use client";

import { useActionState, useState } from "react";
import { FormField, fieldProps, inputClass } from "@/features/admin/shared/ui";
import { slugify } from "../form";
import { PUBLISH, type ProjectFormState, type ProjectFormValues } from "../schema";
import { saveProjectAction } from "../server/actions";
import PairRows from "./PairRows";

const TYPES = ["web", "mobile", "internal"];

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
    ? "Changing it breaks links to the current URL."
    : "Used in the URL: /work/<slug>";

  return (
    <form key={state.n} action={action} className="flex max-w-[880px] flex-col gap-8">
      <input type="hidden" name="csrf" value={csrf} />
      {id && <input type="hidden" name="id" value={id} />}
      {updatedAt && <input type="hidden" name="updatedAt" value={updatedAt} />}

      {state.error && (
        <p role="alert" className="border-accent text-accent m-0 border px-4 py-3">
          {state.error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField label="Name" name="name" error={err.name}>
          <input
            {...fieldProps("name", err.name)}
            defaultValue={v.name}
            onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
            className={inputClass}
          />
        </FormField>
        <FormField label="Slug" name="slug" hint={slugHint} error={err.slug}>
          <input
            {...fieldProps("slug", err.slug, slugHint)}
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            pattern="[a-z0-9-]+"
            className={inputClass}
          />
        </FormField>
        {text("category", "Category", "e.g. Fintech · Web app")}
        <FormField label="Type" name="type" error={err.type}>
          <select {...fieldProps("type", err.type)} defaultValue={v.type} className={inputClass}>
            <option value="">Choose…</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </FormField>
        {text("year", "Year", "Four digits, e.g. 2025")}
        {text("role", "Role")}
        {text("kind", "Kind (optional)", "e.g. Client project")}
        {text("status", "Delivery status (optional)", "e.g. Delivered")}
      </div>

      {area("stack", "Stack", LINES, true)}
      {area("desc", "Short description", "Shown on cards and in search results.")}
      {area("overview", "Overview")}
      {area("problem", "Problem")}
      {area("goals", "Goals", LINES, true)}
      {area("approach", "Approach")}
      {area("design", "Design")}
      {area("dev", "Development")}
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
      {area("results", "Results")}
      {area("resList", "Result highlights", LINES, true)}
      {text("metaTitle", "Search title (optional)", "Up to 70 characters. Empty = the project name.")}
      {area(
        "metaDescription",
        "Search description (optional)",
        "Up to 300 characters. Empty = the short description.",
      )}

      <div className="border-ink/20 flex flex-wrap items-center gap-8 border-t pt-6">
        <label className="mono-label flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={v.featured} />
          Featured on the home page
        </label>
        <fieldset className="flex items-center gap-5 border-0 p-0">
          <legend className="sr-only">Visibility</legend>
          {PUBLISH.map((p) => (
            <label key={p} className="mono-label flex items-center gap-2">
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
        <button
          type="submit"
          disabled={pending}
          className="mono-label bg-ink text-paper hover:bg-accent hover:text-ink cursor-pointer px-[22px] py-4 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
