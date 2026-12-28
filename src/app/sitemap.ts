import type { MetadataRoute } from "next";
import { FEATURES } from "@/data/features";
import { MIGRATIONS } from "@/data/migrations";
import { getSlugs } from "@/lib/catalog";
import { SITE } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { tools, categories } = await getSlugs();
  const base = SITE.url.replace(/\/$/, "");
  const features = FEATURES.map((f) => f.href);
  const paths = [
    ...new Set([
      "",
      "/explore",
      "/intelligence",
      "/about",
      "/trust",
      "/terms",
      "/privacy",
      "/cookies",
      "/contact",
      ...features,
    ]),
  ];
  const staticPages = paths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : ["/terms", "/privacy", "/cookies", "/contact"].includes(path) ? 0.5 : 0.8,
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
