import "server-only";
import type { Metadata } from "next";
import { getSection } from "@/features/admin/content";
import { getSiteImages, ogImageUrl, ogSlot, type OgPage } from "@/features/admin/media";

/** Title (empty = site default), description, and the page's share image when one is set. */
export async function pageMetadata(page: OgPage): Promise<Metadata> {
  const [pages, images] = await Promise.all([getSection("seo.pages"), getSiteImages()]);
  const { title, description } = pages[page];
  const og = images.slots[ogSlot(page)];
  const url = og && ogImageUrl(og.src);
  return {
    ...(title ? { title } : {}),
    description,
    ...(url
      ? {
          openGraph: { images: [{ url, width: 1200, height: 630, alt: og.alt }] },
          twitter: { card: "summary_large_image", images: [url] },
        }
      : {}),
  };
}
