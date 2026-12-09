import { GitBranch } from "lucide-react";
import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import { OssExplorer } from "@/components/oss-explorer";
import { PageHero } from "@/components/page-hero";
import { getCategories, getExplorerRepositories, getRepoStatus } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Open Source Explorer",
  description:
    "Browse the open-source projects in the catalog with live GitHub stars, forks, commit activity, releases, licenses and archive warnings, plus verified free-domain offers.",
  alternates: { canonical: "/open-source" },
});

export default async function OpenSourcePage() {
  const [rows, categories, status] = await Promise.all([getExplorerRepositories(), getCategories(), getRepoStatus()]);

  return (
    <div>
      <PageHero
        eyebrow="Discover"
        title="Open Source"
        accentWord="Explorer"
        intro="Every project with a public GitHub repository — live stars, activity, releases and license data, with archived code flagged before you build on it. The Domains view collects verified free-domain offers while they last."
        accent="#3ddbd9"
        icon={<GitBranch size={24} />}
        crumbs={[{ href: "/", label: "Home" }]}
      />

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 xl:px-12">
        <OssExplorer
          initial={rows}
          categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
          snapshotAt={status.newestFetchedAt}
        />
        <p className="mt-10 max-w-3xl text-sm text-muted">
          Health is a maintenance heuristic, not a quality score.{" "}
          <Link href="/trust#health" className="underline underline-offset-2 hover:text-text">
            How it is scored
          </Link>{" "}
          ·{" "}
          <Link href="/contribute" className="underline underline-offset-2 hover:text-text">
            Find something to contribute to
          </Link>{" "}
          ·{" "}
          <a href="/releases/rss.xml" className="underline underline-offset-2 hover:text-text">
            Releases RSS
          </a>
        </p>
      </div>
    </div>
  );
}
