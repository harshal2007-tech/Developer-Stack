import type { Metadata } from "next";
import { FeaturePage } from "@/components/feature-page";
import { ReleaseFeed } from "@/components/intel/release-feed";
import { getCategories, getRepositories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Release Feed",
  description: "The latest GitHub releases across the open-source projects in the catalog, filterable by category and date, with an RSS feed.",
  alternates: { canonical: "/releases", types: { "application/rss+xml": "/releases/rss.xml" } },
};

export default async function ReleasesPage() {
  const [repos, categories] = await Promise.all([getRepositories(), getCategories()]);
  const count = repos.filter((r) => r.repo?.latestRelease).length;
  return (
    <FeaturePage
      href="/releases"
      intro={`The newest GitHub release of each of the ${count} catalog projects that publish releases, refreshed from the GitHub API. Follow it in your reader with the RSS feed.`}
    >
      <ReleaseFeed repos={repos} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
    </FeaturePage>
  );
}
