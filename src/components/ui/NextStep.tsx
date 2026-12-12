import Link from "next/link";
import Frag from "./Frag";

/** Accent CTA closing Home and About. */
export default function NextStep({ label, note }: { label: string; note: string }) {
  return (
    <section
      data-sec="Next step"
      className="bg-accent text-ink flex flex-col gap-[8vh] overflow-hidden px-[max(20px,4vw)] pt-[18vh] pb-[16vh]"
    >
      <span className="mono-label">{label}</span>
      <h2 className="headline text-[clamp(56px,12vw,220px)] uppercase max-md:text-[13.4vw]">
        <Frag>Have an idea?</Frag>
        <Frag delay={200}>Let’s build it.</Frag>
      </h2>
      <div className="flex flex-wrap items-center gap-[max(28px,4vw)]">
        <Link
          href="/contact"
          data-magnet
          data-cursor="Go"
          className="mono-label bg-ink text-paper hover:text-accent grid size-[180px] place-items-center rounded-full text-center text-[13px]"
        >
          Start a project →
        </Link>
        <span className="max-w-[380px] text-[18px] leading-[1.6]">{note}</span>
      </div>
    </section>
  );
}
