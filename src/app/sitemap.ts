import type { MetadataRoute } from "next";
import { FEATURES } from "@/data/features";
import { MIGRATIONS } from "@/data/migrations";
import { getSlugs } from "@/lib/catalog";
import { SITE } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { tools, categories } = await getSlugs();
  const base = SITE.url.replace(/\/$/, "");
  // Collections are private to each user, so they're left out.
  const features = FEATURES.map((f) => f.href).filter((h) => h !== "/collections");
  const staticPages = ["", "/explore", "/intelligence", "/about", ...features].map((path) => ({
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
    ...MIGRATIONS.map((m) => ({
      url: `${base}/migrate/${m.from}-to-${m.to}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...tools.map((t) => ({
      url: `${base}/tools/${t.slug}`,
      lastModified: new Date(t.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
