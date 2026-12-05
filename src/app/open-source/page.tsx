import { GitBranch } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { OssExplorer } from "@/components/oss-explorer";
import { PageHero } from "@/components/page-hero";
import { getCategories, getRepositories } from "@/lib/catalog";
import { compactNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Open Source Explorer",
  description:
    "Browse the open-source projects in the catalog with live GitHub stars, forks, commit activity, releases, licenses and archive warnings.",
  alternates: { canonical: "/open-source" },
};

export default async function OpenSourcePage() {
  const [rows, categories] = await Promise.all([getRepositories(), getCategories()]);
  const repos = rows.filter((r) => r.repo);
  const stars = repos.reduce((sum, r) => sum + (r.repo?.stars ?? 0), 0);
  const unarchived = repos.filter((r) => r.repo && !r.repo.archived).length;
  const archived = repos.filter((r) => r.repo?.archived).length;

  return (
    <div>
      <PageHero
        eyebrow="Discover"
        title="Open Source"
        accentWord="Explorer"
        intro="Every project with a public GitHub repository — live stars, activity, releases and license data, with archived code flagged before you build on it."
        accent="#3ecf8e"
        icon={<GitBranch size={24} />}
        crumbs={[{ href: "/", label: "Home" }]}
        stats={[
          { label: "Repositories", value: compactNumber(repos.length) },
          { label: "GitHub stars", value: compactNumber(stars) },
          { label: "Not archived", value: compactNumber(unarchived) },
          { label: "Archived", value: compactNumber(archived) },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 xl:px-12">
        <OssExplorer initial={rows} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
        <p className="mt-10 max-w-3xl text-sm text-muted">
          Health is a maintenance heuristic, not a quality score.{" "}
          <Link href="/trust#health" className="underline underline-offset-2 hover:text-text">
            How it is scored
          </Link>{" "}
          ·{" "}
          <Link href="/contribute" className="underline underline-offset-2 hover:text-text">
            Find something to contribute to
          </Link>
        </p>
      </div>
    </div>
  );
}
