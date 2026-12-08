"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { TechIcon } from "@/components/StackLogos";
import HoverPreview from "./HoverPreview";

export type IndexItem = {
  slug: string;
  n: string;
  name: string;
  category: string;
  type: string;
  year: string;
  stack: string[];
  img: string | null;
};

const FILTERS = [
  ["all", "All"],
  ["web", "Web"],
  ["mobile", "Mobile"],
  ["internal", "Internal"],
] as const;

const EASE = "ease-[cubic-bezier(.2,.8,.2,1)]";

export default function ProjectIndex({ items }: { items: IndexItem[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [hover, setHover] = useState<string | null>(null);
  const list = items.filter((p) => filter === "all" || p.type === filter);

  return (
    <section data-sec="Index" className="bg-paper text-ink px-[4vw] pt-[2vh] pb-[14vh]">
      <div role="group" aria-label="Filter projects" className="mb-[4vh] flex flex-wrap gap-2">
        {FILTERS.map(([k, label]) => {
          const on = filter === k;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setFilter(k);
                setHover(null);
              }}
              className={`mono-label border-ink cursor-pointer rounded-full border px-3.5 py-[9px] transition-colors duration-300 ${on ? "bg-ink text-paper" : "text-ink bg-transparent"}`}
            >
              {label} ({k === "all" ? items.length : items.filter((p) => p.type === k).length})
            </button>
          );
        })}
      </div>
      <ol className="border-ink/20 border-b">
        {list.map((p) => (
          <li key={p.slug} className="border-ink/20 relative overflow-hidden border-t">
            <Link
              href={`/work/${p.slug}`}
              data-cursor="View"
              onPointerEnter={() => setHover(p.slug)}
              onPointerLeave={() => setHover((h) => (h === p.slug ? null : h))}
              className="group text-ink hover:text-ink relative grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-[2vw] py-[3vh] md:grid-cols-[48px_minmax(0,1fr)_170px_60px] xl:grid-cols-[60px_minmax(0,1fr)_190px_230px_60px]"
            >
              <span
                aria-hidden="true"
                className="bg-accent ease-wipe absolute inset-0 origin-right scale-x-0 transition-transform duration-600 md:group-hover:origin-left md:group-hover:scale-x-100"
              />
              <span className="mono-label relative">{p.n}</span>
              <span
                className={`headline relative min-w-0 text-[clamp(32px,5vw,100px)] [overflow-wrap:anywhere] transition-transform duration-600 md:group-hover:translate-x-[1.5vw] ${EASE}`}
              >
                {p.name}
              </span>
              <span className="mono-label relative hidden md:block">{p.category}</span>
              <span className="mono-label relative hidden h-[22px] overflow-hidden xl:block">
                <span
                  className={`block truncate leading-[22px] transition-transform duration-500 group-hover:-translate-y-[130%] ${EASE}`}
                >
                  {p.stack.join(" · ")}
                </span>
                <span aria-hidden="true" className="absolute inset-0 flex items-center gap-3">
                  {p.stack.map((t, i) => (
                    <span
                      key={t}
                      className={`inline-flex translate-y-[130%] opacity-0 transition-[transform,opacity] duration-500 group-hover:translate-y-0 group-hover:opacity-100 ${EASE}`}
                      style={{ transitionDelay: hover === p.slug ? `${80 + i * 60}ms` : "0ms" }}
                    >
                      <TechIcon name={t} />
                    </span>
                  ))}
                </span>
              </span>
              <span className="mono-label relative text-right">{p.year}</span>
            </Link>
            <div aria-hidden="true" className="pb-[3vh] md:hidden">
              <div className="bg-ink relative aspect-[16/10] overflow-hidden">
                {p.img && <Image src={p.img} alt="" fill sizes="92vw" className="object-cover" />}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <HoverPreview items={items} active={hover} />
    </section>
  );
}
