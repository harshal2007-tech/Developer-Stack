import type { Metadata } from "next";
import { SITE } from "./utils";

export type BreadcrumbEntry = Readonly<{ name: string; path: string }>;

export function serializeJsonLd(data: unknown): string {
  const serialized = JSON.stringify(data);
  if (serialized === undefined) throw new TypeError("JSON-LD data must be serializable");
  return serialized.replace(/</g, "\\u003c");
}

export function breadcrumbJsonLd(items: readonly BreadcrumbEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: new URL(path, SITE.url).toString(),
    })),
  };
}

/**
 * Fills the social fields Next.js does not derive from `title`/`description`.
 *
 * Page metadata is shallow-merged with the root layout, so a page that only
 * sets `title` would otherwise inherit the homepage's Open Graph and Twitter
 * tags. Wrapping every page's metadata keeps the canonical, `og:url` and
 * social copy aligned with the page that actually rendered.
 */
export function socialMetadata(meta: Metadata): Metadata {
  const title = typeof meta.title === "string" ? meta.title : SITE.name;
  const description = meta.description ?? SITE.description;
  const canonical = typeof meta.alternates?.canonical === "string" ? meta.alternates.canonical : "/";
  const branded = title.includes(SITE.name) ? title : `${title} · ${SITE.name}`;
  const ogTitle = meta.openGraph && typeof meta.openGraph.title === "string" && meta.openGraph.title.includes(SITE.name) ? meta.openGraph.title : branded;
  const twitterTitle = meta.twitter && typeof meta.twitter.title === "string" && meta.twitter.title.includes(SITE.name) ? meta.twitter.title : branded;
  const ogType = meta.openGraph && "type" in meta.openGraph ? meta.openGraph.type : undefined;

  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: ogType ?? "website",
      siteName: SITE.name,
      title: ogTitle,
      description: meta.openGraph?.description ?? description,
      url: canonical,
    },
    twitter: {
      card: "summary_large_image",
      ...meta.twitter,
      title: twitterTitle,
      description: meta.twitter?.description ?? description,
    },
  };
}
