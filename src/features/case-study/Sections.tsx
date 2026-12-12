import HoverRows from "@/components/ui/HoverRows";
import SectionHeader from "@/components/ui/SectionHeader";
import type { Project } from "@/content/schema";
import { pad2 } from "@/lib/utils";

const pad = "px-[max(20px,4vw)] section-y";
const lead = "m-0 max-w-[900px] text-[clamp(20px,1.8vw,27px)] leading-[1.5]";
const ruled = "flex flex-col border-t border-current/20 pt-[3vh]";

export function Overview({ p }: { p: Project }) {
  return (
    <section data-sec="Overview" className={`bg-paper text-ink ${pad}`}>
      <div className="grid grid-cols-1 gap-[max(28px,4vw)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <span className="mono-label">(01) Overview</span>
        <p data-fade className={lead}>
          {p.overview}
        </p>
      </div>
    </section>
  );
}

export function Problem({ p }: { p: Project }) {
  return (
    <section data-sec="Problem" className={`bg-ink text-paper ${pad}`}>
      <div className="flex flex-col gap-[5vh]">
        <span className="mono-label text-muted">(02) Problem</span>
        <p
          data-mask
          className="font-display m-0 max-w-[1200px] overflow-hidden text-[clamp(30px,4.2vw,72px)] leading-[1.08] font-medium tracking-[-.03em]"
        >
          <span className="block">{p.problem}</span>
        </p>
      </div>
    </section>
  );
}

export function Goals({ p }: { p: Project }) {
  return (
    <section data-sec="Goals" className={`bg-paper text-ink ${pad}`}>
      <SectionHeader title="Goals" label="(03) What it had to do" />
      <ol className="grid grid-cols-1 gap-[max(28px,3vw)] md:grid-cols-3">
        {p.goals.map((g, i) => (
          <li key={g} data-fade className={`${ruled} gap-4`}>
            <span className="mono-label">{pad2(i + 1)}</span>
            <span className="font-display text-[clamp(22px,2vw,30px)] leading-[1.2] font-medium tracking-[-.02em]">
              {g}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Approach({ p }: { p: Project }) {
  return (
    <section data-sec="Approach" className={`bg-ink text-paper ${pad}`}>
      <SectionHeader title="Approach" label="(04) Design & development" muted />
      <p data-fade className={`${lead} mb-[8vh]`}>
        {p.approach}
      </p>
      <div className="grid grid-cols-1 gap-[max(28px,4vw)] md:grid-cols-2">
        {[
          ["Design", p.design],
          ["Development", p.dev],
        ].map(([k, v]) => (
          <div key={k} data-fade className={`${ruled} gap-3.5`}>
            <span className="mono-label text-muted">{k}</span>
            <span className="text-[18px] leading-[1.6]">{v}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Features({ p }: { p: Project }) {
  return (
    <section data-sec="Features" className={`bg-ink text-paper ${pad}`}>
      <SectionHeader title="Key features" label="(06) What it does" muted />
      <HoverRows rows={p.features.map(([t, d], i) => ({ k: pad2(i + 1), t, d }))} dark />
    </section>
  );
}

export function Challenges({ p }: { p: Project }) {
  return (
    <section data-sec="Challenges" className={`bg-paper text-ink ${pad}`}>
      <SectionHeader title="Challenges" label="(07) What was hard" />
      <div className="grid grid-cols-1 gap-[max(28px,4vw)] md:grid-cols-2">
        {p.challenges.map(([t, d]) => (
          <div key={t} data-fade className={`${ruled} gap-3`}>
            <span className="font-display text-[28px] font-semibold tracking-[-.02em]">{t}</span>
            <span className="text-[18px] leading-[1.6]">{d}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Results({ p }: { p: Project }) {
  return (
    <section data-sec="Results" className={`bg-accent text-ink flex flex-col gap-[6vh] ${pad}`}>
      <span className="mono-label">(08) Results</span>
      <p
        data-mask
        className="font-display m-0 max-w-[1200px] overflow-hidden text-[clamp(32px,4.6vw,80px)] leading-[1.02] font-semibold tracking-[-.035em]"
      >
        <span className="block">{p.results}</span>
      </p>
      <ul className="grid grid-cols-1 gap-[max(28px,3vw)] md:grid-cols-3">
        {p.resList.map((r) => (
          <li key={r} data-fade className="border-ink border-t pt-[2vh] text-[18px] leading-[1.5]">
            {r}
          </li>
        ))}
      </ul>
    </section>
  );
}
