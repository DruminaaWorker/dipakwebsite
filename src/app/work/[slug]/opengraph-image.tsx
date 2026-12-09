import { ImageResponse } from "next/og";
import { getSiteImages, ogImageUrl } from "@/features/admin/media";
import { getProject, getPublishedProjects } from "@/features/admin/projects";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Case study — Dipak Lonkar";

export const generateStaticParams = async () =>
  (await getPublishedProjects()).map(({ slug }) => ({ slug }));

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, images] = await Promise.all([getProject(slug), getSiteImages()]);
  const og = images.projects[slug]?.og;
  // A chosen share image replaces the generated card.
  if (og)
    return new ImageResponse(
      // eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only
      <img src={ogImageUrl(og.src)} alt="" width={1200} height={630} />,
      size,
    );
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        background: "#111111",
        color: "#F5F1E9",
      }}
    >
      <div style={{ display: "flex", fontSize: 22, letterSpacing: 2, color: "#898989" }}>
        {`${p?.category ?? ""} · ${p?.year ?? ""}`.toUpperCase()}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 120,
          fontWeight: 700,
          letterSpacing: -5,
          lineHeight: 0.9,
        }}
      >
        {p?.name ?? ""}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26 }}>
        <span>Dipak Lonkar</span>
        <span style={{ color: "#E45B45" }}>Case study →</span>
      </div>
    </div>,
    size,
  );
}
