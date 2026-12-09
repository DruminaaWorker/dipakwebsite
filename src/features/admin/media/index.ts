// Read API for public pages. Admin screens live in ./pages so their client code never enters public bundles.
export { getSiteImages } from "./server/queries";
export { chapterSlot, gallerySlot, ogImageUrl, ogSlot, type OgPage } from "./slots";
export type { SiteImages } from "./schema";
