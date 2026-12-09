// Read API for public pages. Admin screens live in ./pages so their client code never enters public bundles.
export { getSection } from "./server/queries";
export { hasResumePdf, readResumePdf } from "./server/resume";
export type { NavItem, Site } from "./schema";
export type { SectionKey, SectionValue } from "./sections";
