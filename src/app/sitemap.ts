import type { MetadataRoute } from "next";
import { getSlugs } from "@/lib/catalog";
import { SITE } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { tools, categories } = await getSlugs();
  const base = SITE.url.replace(/\/$/, "");
  const staticPages = ["", "/explore", "/stack-builder", "/about"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  return [
    ...staticPages,
    ...categories.map((slug) => ({
      url: `${base}/category/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...tools.map((t) => ({
      url: `${base}/tools/${t.slug}`,
      lastModified: new Date(t.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
