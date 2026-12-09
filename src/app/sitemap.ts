import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/features/admin/projects";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = [
    "",
    "/work",
    "/experience",
    "/about",
    "/contact",
    "/resume",
    ...(await getPublishedProjects()).map((p) => `/work/${p.slug}`),
  ];
  return routes.map((path) => ({ url: `${siteUrl}${path}` }));
}
