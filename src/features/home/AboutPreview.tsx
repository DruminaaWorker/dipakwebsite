import Link from "next/link";
import Highlight from "@/components/ui/Highlight";
import ImageSlot from "@/components/ui/ImageSlot";
import { getSection } from "@/features/admin/content";
import { getSiteImages } from "@/features/admin/media";

const more =
  "tap mono-label text-paper hover:text-accent hover:border-accent inline-flex w-max items-center gap-2.5 border-b border-current pb-1.5 text-[13px] transition-colors";

export default async function AboutPreview() {
  const [aboutPreview, { slots }] = await Promise.all([
    getSection("about.preview"),
    getSiteImages(),
  ]);
  const portrait = slots.portrait;
  return (
    <section data-sec="About" className="bg-ink text-paper section-y px-[max(20px,4vw)]">
      <div className="grid grid-cols-1 items-end gap-[max(28px,5vw)] md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-[5vh]">
          <span className="mono-label text-muted">(03) About</span>
          <Highlight
            {...aboutPreview}
            className="font-display m-0 text-[clamp(30px,4vw,64px)] leading-[1.08] font-medium tracking-[-.03em]"
          />
          <p className="mono-label text-muted m-0 leading-[1.7]">
            Freelance developer · B.Tech Computer Engineering, Silver Oak University (2022–2026) · 5
            shipped projects
          </p>
          <div className="flex flex-wrap gap-7">
            <Link href="/about" data-cursor="Open" className={more}>
              More about me →
            </Link>
            <Link href="/experience" data-cursor="Open" className={more}>
              Experience →
            </Link>
          </div>
        </div>
        <ImageSlot
          src={portrait?.src ?? null}
          position={portrait?.position}
          alt={portrait?.alt || "Portrait of Dipak Lonkar"}
          aspect="4 / 5"
          sizes="(min-width: 768px) 420px, 92vw"
          className="w-full max-w-[420px] justify-self-end"
        />
      </div>
    </section>
  );
}
