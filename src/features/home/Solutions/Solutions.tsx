"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Frag from "@/components/ui/Frag";
import type { Solution } from "@/content/schema";
import { pad2 } from "@/lib/utils";
import SolutionIcon from "./icons";

const line = "bg-paper/25 absolute inset-x-0 h-px";

export default function Solutions({ solutions }: { solutions: Solution[] }) {
  const n = solutions.length;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(-1);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
    };
    let next: number;
    if (e.key in step) next = (active + step[e.key] + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section data-sec="Solutions" className="bg-ink text-paper section-y px-[max(20px,4vw)]">
      <div className="border-paper/20 mb-[4vh] flex flex-wrap items-end justify-between gap-[4vw] border-t pt-[2.4vh]">
        <h2 className="font-display m-0 max-w-[16ch] text-[clamp(36px,4.6vw,80px)] leading-none font-semibold tracking-[-.04em]">
          <Frag>Strategic Solutions for Your Next Project</Frag>
        </h2>
        <span data-scr className="mono-label text-muted">
          (01) Why work with me
        </span>
      </div>
      <p data-fade className="mb-[7vh] max-w-[640px] text-[clamp(18px,1.6vw,22px)] leading-[1.5]">
        High-impact solutions balancing speed, quality, and design — without the agency overhead.
      </p>

      <div ref={root} data-sol data-in={inView}>
        {/* Desktop: vertical tabs + detail panel */}
        <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] items-stretch gap-[max(28px,4vw)] md:grid">
          <div
            role="tablist"
            aria-label="Why work with me"
            aria-orientation="vertical"
            className="relative flex flex-col justify-center"
          >
            {solutions.map((s, i) => (
              <button
                key={s.title}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`sol-tab-${i}`}
                aria-selected={active === i}
                aria-controls={`sol-panel-${i}`}
                tabIndex={active === i ? 0 : -1}
                data-soltab
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onKeyDown={onKey}
                className="relative block cursor-pointer py-[2.3vh] pl-5 text-left"
              >
                <span
                  data-ln-x
                  aria-hidden="true"
                  className={`${line} top-0`}
                  style={{ transitionDelay: `${0.1 + i * 0.07}s` }}
                />
                <span
                  data-solbar
                  aria-hidden="true"
                  className="bg-accent absolute top-[22%] bottom-[22%] left-0 w-[3px]"
                />
                <span
                  data-solin
                  className="flex items-baseline gap-[1.4vw]"
                  style={{ transitionDelay: `${0.2 + i * 0.07}s` }}
                >
                  <span data-soln className="mono-label text-muted-2">
                    {pad2(i + 1)}
                  </span>
                  <span
                    data-solt
                    className="font-display text-[clamp(22px,2.1vw,36px)] leading-none font-semibold tracking-[-.035em]"
                  >
                    {s.title}
                  </span>
                </span>
              </button>
            ))}
            <span
              data-ln-x
              aria-hidden="true"
              className={`${line} bottom-0`}
              style={{ transitionDelay: ".6s" }}
            />
          </div>
          <div data-solin className="relative" style={{ transitionDelay: ".45s" }}>
            <div className="border-paper/25 grid h-full border px-[3vw] py-[5vh]">
              {solutions.map((s, i) => (
                <div
                  key={s.title}
                  role="tabpanel"
                  id={`sol-panel-${i}`}
                  aria-labelledby={`sol-tab-${i}`}
                  data-solpanel
                  data-on={active === i}
                  className="flex flex-col justify-between gap-[5vh]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <SolutionIcon name={s.icon} />
                    <span
                      aria-hidden="true"
                      className="font-display text-paper/22 text-[clamp(48px,5vw,88px)] leading-[.9] font-semibold tracking-[-.04em] tabular-nums"
                    >
                      {pad2(i + 1)}
                      <span className="text-[.4em] tracking-normal"> / {pad2(n)}</span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-[3vh]">
                    <h3 className="font-display m-0 text-[clamp(28px,2.8vw,48px)] leading-[1.05] font-semibold tracking-[-.035em]">
                      {s.title}
                    </h3>
                    <p className="m-0 max-w-[46ch] font-mono text-[clamp(15px,1.15vw,18px)] leading-[1.75]">
                      {s.front}
                    </p>
                  </div>
                  <div className="border-paper/20 flex flex-wrap items-baseline gap-[max(12px,2vw)] border-t pt-[2.4vh]">
                    <span className="mono-label text-accent">How</span>
                    <span className="font-display max-w-[40ch] text-[clamp(18px,1.5vw,24px)] leading-[1.35] font-medium tracking-[-.015em]">
                      {s.how}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile: accordion */}
        <div className="relative md:hidden">
          <ol aria-label="Why work with me" className="m-0 list-none p-0">
            {solutions.map((s, i) => (
              <li key={s.title} data-acc data-open={open === i} className="relative">
                <span
                  data-ln-x
                  aria-hidden="true"
                  className={`${line} top-0`}
                  style={{ transitionDelay: `${0.1 + i * 0.07}s` }}
                />
                <span
                  data-accbar
                  aria-hidden="true"
                  className="bg-accent absolute inset-y-0 left-0 w-0.5"
                />
                <div data-solin style={{ transitionDelay: `${0.2 + i * 0.07}s` }}>
                  <h3 className="m-0">
                    <button
                      type="button"
                      id={`sol-acc-btn-${i}`}
                      aria-expanded={open === i}
                      aria-controls={`sol-acc-${i}`}
                      onClick={() => setOpen((o) => (o === i ? -1 : i))}
                      className="active:bg-paper/8 flex w-full cursor-pointer items-baseline justify-between gap-3 py-[2.6vh] pr-1 pl-3.5 text-left [-webkit-tap-highlight-color:transparent]"
                    >
                      <span className="flex items-baseline gap-3.5">
                        <span data-accn className="mono-label">
                          {pad2(i + 1)}
                        </span>
                        <span className="font-display text-[24px] leading-[1.1] font-semibold tracking-[-.03em]">
                          {s.title}
                        </span>
                      </span>
                      <span
                        data-accsign
                        aria-hidden="true"
                        className="text-accent font-mono text-[20px] leading-none"
                      >
                        +
                      </span>
                    </button>
                  </h3>
                  <div
                    data-accbody
                    id={`sol-acc-${i}`}
                    role="region"
                    aria-labelledby={`sol-acc-btn-${i}`}
                    inert={open !== i}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div data-accin className="flex flex-col gap-4 pr-1 pb-[3vh] pl-11">
                        <p className="m-0 font-mono text-[15px] leading-[1.7]">{s.front}</p>
                        <p className="m-0 flex flex-col gap-1.5">
                          <span className="mono-label text-accent">How</span>
                          <span className="font-display text-[19px] leading-[1.35] font-medium">
                            {s.how}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <span
            data-ln-x
            aria-hidden="true"
            className={`${line} bottom-0`}
            style={{ transitionDelay: ".55s" }}
          />
        </div>
      </div>
    </section>
  );
}
