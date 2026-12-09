import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { siteUrl } from "@/lib/seo";

const routes = [
  "",
  "/work",
  "/experience",
  "/about",
  "/contact",
  "/resume",
  ...projects.map((p) => `/work/${p.slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({ url: `${siteUrl}${path}` }));
}
