"use client";

import { useEffect, useState } from "react";
import { RETENTION_DAYS, retentionLabel, type InboxSettings } from "@/features/admin/inbox/schema";
import { saveInboxSettingsAction } from "@/features/admin/inbox/server/actions";
import { withCsrf } from "@/features/admin/media/schema";
import {
  cardClass,
  inputClass,
  switchClass,
  useFeedback,
  useUnsavedGuard,
} from "@/features/admin/shared/ui";
import type { NavItem, Site } from "../schema";
import type { SectionValue } from "../sections";
import { saveSectionAction } from "../server/actions";

type Seo = SectionValue<"seo.pages">;
type SeoPage = keyof Seo;
export type SettingsValues = {
  site: Site;
  primary: NavItem[];
  menu: NavItem[];
  seo: Seo;
  inbox: InboxSettings;
};
type Group = "profile" | "links" | "menu" | "seo" | "messages";

const NAV: [Group | "security", string][] = [
  ["profile", "Profile"],
  ["links", "Contact links"],
  ["menu", "Main menu"],
  ["seo", "Google listings"],
  ["messages", "Messages"],
  ["security", "Security"],
];
const PAGES: [SeoPage, string, string][] = [
  ["home", "Home", "/"],
  ["work", "Work", "/work"],
  ["experience", "Experience", "/experience"],
  ["about", "About", "/about"],
  ["contact", "Contact", "/contact"],
  ["resume", "Résumé", "/resume"],
];
const LINKS: [keyof Omit<Site, "name">, string, string][] = [
  ["email", "Email", "you@example.com"],
  ["linkedin", "LinkedIn", "https://www.linkedin.com/in/…"],
  ["github", "GitHub", "https://github.com/…"],
  ["whatsapp", "WhatsApp", "+91 98765 43210"],
];
const FAILED = { ok: false as const, error: "Something went wrong. Nothing was saved." };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sub = "text-muted m-0 mt-1 text-[13px] leading-[1.5]";
const mono = "font-mono text-[11px]";

/** What changed, per section of the page. */
function changed(a: SettingsValues, b: SettingsValues): Record<Group, boolean> {
  return {
    profile: a.site.name !== b.site.name,
    links: LINKS.some(([k]) => a.site[k] !== b.site[k]),
    menu: !same(a.primary, b.primary) || !same(a.menu, b.menu),
    seo: !same(a.seo, b.seo),
    messages: !same(a.inbox, b.inbox),
  };
}

export const fullTitle = (title: string, name: string) => (title ? `${title} — ${name}` : name);

/** All settings on one page; one Save sends whatever changed. */
export default function SettingsScreen({
  initial,
  csrf,
  host,
  security,
}: {
  initial: SettingsValues;
  csrf: string;
  host: string;
  security: React.ReactNode;
}) {
  const { confirm, toast } = useFeedback();
  const [saved, setSaved] = useState(initial);
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<Group, string>>>({});
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState<SeoPage>("home");
  const [here, setHere] = useState<string>("profile");
  const dirty = changed(v, saved);
  const dirtyNames = NAV.filter(([g]) => g !== "security" && dirty[g as Group]).map(([, l]) => l);
  useUnsavedGuard(dirtyNames.length > 0 && !busy);

  // Highlights the section you're scrolled to: the last one whose top passed 30% of the window,
  // or the last section once the page can't scroll further.
  useEffect(() => {
    const onScroll = () => {
      const ids = NAV.map(([g]) => g);
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const passed = ids.filter(
        (g) =>
          (document.getElementById(`set-${g}`)?.getBoundingClientRect().top ?? 1e9) <
          innerHeight * 0.3,
      );
      setHere(atEnd ? ids[ids.length - 1] : (passed.at(-1) ?? ids[0]));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  const set = <K extends keyof SettingsValues>(k: K, value: SettingsValues[K]) =>
    setV((x) => ({ ...x, [k]: value }));

  const save = async () => {
    const limitNow = v.inbox.retentionDays;
    const shorter =
      limitNow && (!saved.inbox.retentionDays || limitNow < saved.inbox.retentionDays);
    if (dirty.messages && shorter) {
      const ok = await confirm({
        title: `Keep messages for ${retentionLabel(limitNow)}?`,
        body: "Older messages, and your replies to them, are deleted for good when you save. They skip the Trash and can’t be restored.",
        label: "Save and delete older",
      });
      if (!ok) return;
    }
    setBusy(true);
    const jobs: [
      Group[],
      () => Promise<{ ok: boolean; error?: string }>,
      Partial<SettingsValues>,
    ][] = [];
    const section = (key: string, data: unknown) => () =>
      saveSectionAction(withCsrf(csrf, { key, data: JSON.stringify(data) })).catch(() => FAILED);
    if (dirty.profile || dirty.links)
      jobs.push([["profile", "links"], section("site.settings", v.site), { site: v.site }]);
    if (!same(v.primary, saved.primary))
      jobs.push([["menu"], section("site.primary_nav", v.primary), { primary: v.primary }]);
    if (!same(v.menu, saved.menu))
      jobs.push([["menu"], section("site.menu_nav", v.menu), { menu: v.menu }]);
    if (dirty.seo) jobs.push([["seo"], section("seo.pages", v.seo), { seo: v.seo }]);
    if (dirty.messages)
      jobs.push([
        ["messages"],
        () => {
          const f = withCsrf(csrf, {
            retentionDays: v.inbox.retentionDays ? String(v.inbox.retentionDays) : "",
          });
          if (v.inbox.alertEmail) f.set("alertEmail", "on");
          return saveInboxSettingsAction(null, f).catch(() => FAILED);
        },
        { inbox: v.inbox },
      ]);
    const nextErrors: typeof errors = {};
    let next = saved;
    for (const [groups, run, part] of jobs) {
      const r = await run();
      if (r.ok) next = { ...next, ...part };
      else groups.forEach((g) => (nextErrors[g] = r.error ?? FAILED.error));
    }
    setBusy(false);
    setSaved(next);
    setErrors(nextErrors);
    const failed = Object.keys(nextErrors).length;
    toast(
      failed
        ? { text: "Some changes weren’t saved. See the marked sections.", error: true }
        : { text: "Settings saved. The live site is updated." },
    );
  };

  const navLink = (g: string, label: string, chip: boolean) => (
    <a
      key={g}
      href={`#set-${g}`}
      aria-current={here === g ? "true" : undefined}
      className={
        chip
          ? "border-line-strong text-ink/80 aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-paper flex h-8 shrink-0 items-center rounded-full border px-3 text-[12.5px] whitespace-nowrap"
          : "text-ink/70 hover:text-ink aria-[current=true]:border-accent aria-[current=true]:bg-ink/[.05] aria-[current=true]:text-ink flex h-8 items-center justify-between gap-2 rounded-[7px] border-l-2 border-transparent px-2.5 text-[13px]"
      }
    >
      {label}
      {g !== "security" && dirty[g as Group] && (
        <span className="bg-warning size-1.5 rounded-full">
          <span className="sr-only"> (unsaved)</span>
        </span>
      )}
    </a>
  );

  const head = (g: Group | "security", title: string, text: string) => (
    <div>
      <h2 id={`h-${g}`} className="m-0 text-[16px] font-semibold tracking-[-.01em]">
        {title}
      </h2>
      <p className={sub}>{text}</p>
      {g !== "security" && errors[g] && (
        <p role="alert" className="text-danger m-0 mt-2 text-[13px]">
          {errors[g]}
        </p>
      )}
    </div>
  );

  const initials = v.site.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  const seo = v.seo[page];
  const shownTitle = fullTitle(seo.title, v.site.name);
  const count = (n: number, max: number) => (
    <span className={`${mono} ${n > max ? "text-warning" : "text-faint"}`}>
      {n}/{max}
    </span>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-x-10 gap-y-5 lg:grid-cols-[180px_minmax(0,1fr)]">
      <nav aria-label="Settings sections" className="sticky top-6 hidden flex-col gap-0.5 lg:flex">
        {NAV.map(([g, l]) => navLink(g, l, false))}
      </nav>
      <nav
        aria-label="Settings sections"
        className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5 lg:hidden"
      >
        {NAV.map(([g, l]) => navLink(g, l, true))}
      </nav>

      <div className="flex min-w-0 flex-col gap-10">
        <section
          id="set-profile"
          aria-labelledby="h-profile"
          className="flex scroll-mt-6 flex-col gap-3"
        >
          {head(
            "profile",
            "Profile",
            "Your name appears in the site header, the footer and Google results.",
          )}
          <div className={`${cardClass} flex flex-wrap items-center gap-[18px] p-[18px]`}>
            <span
              aria-hidden="true"
              className="bg-line-strong flex size-14 shrink-0 items-center justify-center rounded-full text-[18px] font-semibold"
            >
              {initials || "?"}
            </span>
            <label className="text-muted flex min-w-[200px] flex-1 flex-col gap-1.5 text-[12px]">
              Name
              <input
                value={v.site.name}
                onChange={(e) => set("site", { ...v.site, name: e.target.value })}
                maxLength={80}
                className={`${inputClass} text-ink`}
              />
            </label>
          </div>
        </section>

        <section
          id="set-links"
          aria-labelledby="h-links"
          className="flex scroll-mt-6 flex-col gap-3"
        >
          {head(
            "links",
            "Contact links",
            "Links with a value show in the footer, the menu and on the Contact page. Leave one empty to hide it.",
          )}
          <div className={cardClass}>
            {LINKS.map(([k, label, placeholder], i) => (
              <div
                key={k}
                className={`flex flex-wrap items-center gap-x-3.5 gap-y-2 px-4 py-2.5 ${i ? "border-line border-t" : ""}`}
              >
                <label htmlFor={`link-${k}`} className="text-ink/70 w-[84px] text-[13px]">
                  {label}
                </label>
                <input
                  id={`link-${k}`}
                  value={v.site[k]}
                  onChange={(e) => set("site", { ...v.site, [k]: e.target.value.trim() })}
                  placeholder={placeholder}
                  type={k === "email" ? "email" : k === "whatsapp" ? "tel" : "url"}
                  className={`${inputClass} text-ink min-w-0 flex-[1_1_200px] font-mono text-[12.5px]`}
                />
                <span
                  className={`${mono} w-[52px] text-right ${v.site[k] ? "text-accent" : "text-faint"}`}
                >
                  {v.site[k] ? "Shown" : "Hidden"}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section id="set-menu" aria-labelledby="h-menu" className="flex scroll-mt-6 flex-col gap-3">
          {head(
            "menu",
            "Main menu",
            "Rename, reorder or hide the links in your site header and in the full-screen menu.",
          )}
          <div className={cardClass}>
            <div className="flex flex-col gap-2 px-4 py-3.5">
              <span className="text-faint font-mono text-[10.5px]">Header preview</span>
              <div
                aria-hidden="true"
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 rounded-[9px] bg-[#f3f2ee] px-4 py-3 text-[#151515]"
              >
                <span className="text-[13.5px] font-semibold tracking-[-.01em]">{v.site.name}</span>
                <span className="flex flex-wrap gap-4">
                  {v.primary
                    .filter((n) => !n.hidden)
                    .map((n) => (
                      <span key={n.href} className="text-[12.5px] text-[#3a3a3a]">
                        {n.label}
                      </span>
                    ))}
                </span>
              </div>
            </div>
            <NavRows title="Header links" items={v.primary} onChange={(x) => set("primary", x)} />
            <NavRows title="Full-screen menu" items={v.menu} onChange={(x) => set("menu", x)} />
          </div>
        </section>

        <section id="set-seo" aria-labelledby="h-seo" className="flex scroll-mt-6 flex-col gap-3">
          {head(
            "seo",
            "Google listings",
            "The title and description Google shows for each page. Aim for under 60 and 160 characters.",
          )}
          <div className={`${cardClass} grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)]`}>
            <div
              role="tablist"
              aria-label="Pages"
              className="border-line flex flex-col gap-0.5 border-b p-2 md:border-r md:border-b-0"
            >
              {PAGES.map(([p, label]) => {
                const s = v.seo[p];
                const long =
                  fullTitle(s.title, v.site.name).length > 60 || s.description.length > 160;
                return (
                  <button
                    key={p}
                    type="button"
                    role="tab"
                    aria-selected={p === page}
                    aria-controls="seo-panel"
                    onClick={() => setPage(p)}
                    className="hover:bg-ink/[.04] aria-selected:bg-ink/[.07] flex cursor-pointer items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-left"
                  >
                    <span
                      aria-hidden="true"
                      className={`size-[7px] shrink-0 rounded-full ${!s.description ? "bg-danger" : long ? "bg-warning" : "bg-accent"}`}
                    />
                    <span className="flex min-w-0 flex-1 flex-col gap-px">
                      <span className="text-[13px]">{label}</span>
                      <span className="text-faint text-[11px]">
                        {!s.description
                          ? "No description"
                          : long
                            ? "Too long for Google"
                            : s.title
                              ? "Custom title"
                              : "Uses your name as title"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div id="seo-panel" role="tabpanel" className="flex min-w-0 flex-col gap-3.5 p-[18px]">
              <label className="text-muted flex flex-col gap-1.5 text-[12px]">
                <span className="flex justify-between">Title {count(shownTitle.length, 60)}</span>
                <input
                  value={seo.title}
                  onChange={(e) =>
                    set("seo", { ...v.seo, [page]: { ...seo, title: e.target.value } })
                  }
                  placeholder="Empty: your name alone"
                  maxLength={70}
                  className={`${inputClass} text-ink`}
                />
              </label>
              <label className="text-muted flex flex-col gap-1.5 text-[12px]">
                <span className="flex justify-between">
                  Description {count(seo.description.length, 160)}
                </span>
                <textarea
                  value={seo.description}
                  onChange={(e) =>
                    set("seo", { ...v.seo, [page]: { ...seo, description: e.target.value } })
                  }
                  rows={3}
                  maxLength={300}
                  className={`${inputClass} text-ink leading-[1.5]`}
                />
              </label>
              <div className="flex flex-col gap-[3px] rounded-[10px] bg-[#f3f2ee] px-4 py-3.5">
                <span className="mb-1.5 font-mono text-[10.5px] text-[#6a6a6a]">
                  Search result preview
                </span>
                <span className="text-[12px] text-[#4d5156]">
                  {host}
                  {PAGES.find(([p]) => p === page)![2] === "/" ? "" : ` › ${page}`}
                </span>
                <span className="truncate text-[18px] text-[#1a0dab]">{shownTitle}</span>
                <span className="text-[13px] leading-[1.5] text-[#4d5156]">
                  {seo.description.length > 160
                    ? `${seo.description.slice(0, 157)}…`
                    : seo.description}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="set-messages"
          aria-labelledby="h-messages"
          className="flex scroll-mt-6 flex-col gap-3"
        >
          {head("messages", "Messages", "How long contact form messages are kept.")}
          <fieldset className="m-0 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5 border-0 p-0">
            <legend className="sr-only">Keep messages for</legend>
            {[
              null,
              ...RETENTION_DAYS.map(Number),
              ...(saved.inbox.retentionDays &&
              !RETENTION_DAYS.map(Number).includes(saved.inbox.retentionDays)
                ? [saved.inbox.retentionDays]
                : []),
            ].map((d) => (
              <label
                key={d ?? "forever"}
                className="border-line-strong has-checked:border-accent has-checked:bg-accent/[.06] has-focus-visible:outline-accent flex cursor-pointer flex-col gap-1.5 rounded-xl border p-3.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
              >
                <span className="flex items-center gap-2 text-[13.5px] font-medium">
                  <input
                    type="radio"
                    name="retention"
                    checked={v.inbox.retentionDays === d}
                    onChange={() => set("inbox", { ...v.inbox, retentionDays: d })}
                    className="accent-accent size-3.5"
                  />
                  {d ? retentionLabel(d) : "Forever"}
                </span>
                <span className="text-muted text-[12px] leading-[1.4]">
                  {d
                    ? `Deleted ${retentionLabel(d)} after they arrive`
                    : "Kept until you delete them"}
                </span>
              </label>
            ))}
          </fieldset>
          {v.inbox.retentionDays && (
            <p className="text-warning m-0 text-[13px] leading-[1.5]">
              Older messages will be deleted for good. They skip the Trash and can’t be restored.
            </p>
          )}
          <label className="flex items-center gap-2.5 text-[13.5px]">
            <input
              type="checkbox"
              checked={v.inbox.alertEmail}
              onChange={(e) => set("inbox", { ...v.inbox, alertEmail: e.target.checked })}
              className={switchClass}
            />
            Email me when a new message arrives
          </label>
        </section>

        <section
          id="set-security"
          aria-labelledby="h-security"
          className="flex scroll-mt-6 flex-col gap-3"
        >
          {head(
            "security",
            "Security",
            "Sign-in protection for the owner account. These rules are set in code and can’t be changed here.",
          )}
          {security}
        </section>

        {dirtyNames.length > 0 && (
          <div className="bg-ink text-paper sticky bottom-4 z-10 flex flex-wrap items-center gap-2.5 rounded-xl py-2.5 pr-2.5 pl-4 shadow-[0_12px_40px_rgba(0,0,0,.55)]">
            <span className="flex-[1_1_160px] text-[13.5px] font-medium">
              Unsaved changes in {dirtyNames.join(", ")}
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setV(saved);
                setErrors({});
              }}
              className="border-paper/20 hover:border-paper/50 focus-visible:outline-paper min-h-[34px] cursor-pointer rounded-lg border px-3 text-[13px]"
            >
              Discard
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={save}
              className="bg-paper text-ink focus-visible:outline-paper min-h-[34px] cursor-pointer rounded-lg px-3.5 text-[13px] font-semibold disabled:opacity-60"
            >
              {busy ? "Saving…" : "Save changes"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** One menu: reorder, rename and show/hide each link. The link targets stay fixed. */
function NavRows({
  title,
  items,
  onChange,
}: {
  title: string;
  items: NavItem[];
  onChange: (items: NavItem[]) => void;
}) {
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const edit = (i: number, change: Partial<NavItem>) =>
    onChange(items.map((n, j) => (j === i ? { ...n, ...change } : n)));
  const arrow =
    "border-line-strong text-ink/80 hover:border-muted size-[26px] cursor-pointer rounded-[5px] border text-[10px] disabled:cursor-default disabled:opacity-30";
  return (
    <div className="border-line border-t">
      <h3 className="text-faint m-0 px-4 pt-3 pb-1 font-mono text-[10.5px] font-normal">{title}</h3>
      <ul className="m-0 list-none p-0">
        {items.map((n, i) => (
          <li key={n.href} className="flex flex-wrap items-center gap-2.5 px-4 py-2">
            <span className="flex gap-1">
              <button
                type="button"
                disabled={i === 0}
                onClick={() => move(i, -1)}
                aria-label={`Move ${n.label} up`}
                className={arrow}
              >
                ▲
              </button>
              <button
                type="button"
                disabled={i === items.length - 1}
                onClick={() => move(i, 1)}
                aria-label={`Move ${n.label} down`}
                className={arrow}
              >
                ▼
              </button>
            </span>
            <input
              value={n.label}
              onChange={(e) => edit(i, { label: e.target.value })}
              aria-label={`Label for ${n.href}`}
              maxLength={40}
              className={`${inputClass} text-ink min-h-8 min-w-0 flex-[1_1_120px] py-1 text-[13.5px]`}
            />
            <span className="text-faint w-[92px] font-mono text-[11px]">{n.href}</span>
            <input
              type="checkbox"
              checked={!n.hidden}
              onChange={(e) => edit(i, { hidden: !e.target.checked })}
              aria-label={`Show ${n.label}`}
              className={switchClass}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
