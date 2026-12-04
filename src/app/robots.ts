import type { MetadataRoute } from "next";
import { SITE } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const base = SITE.url.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/auth/", "/profile", "/settings", "/bookmarks", "/history", "/signin", "/signup"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
