import type { Metadata } from "next";
import Link from "next/link";
import { OssExplorer } from "@/components/oss-explorer";
import { getCategories, getRepositories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Open Source Explorer",
  description:
    "Browse the open-source projects in the catalog with live GitHub stars, forks, commit activity, releases, licenses and archive warnings.",
  alternates: { canonical: "/open-source" },
};

export default async function OpenSourcePage() {
  const [rows, categories] = await Promise.all([getRepositories(), getCategories()]);
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
      <p className="label text-muted">
        <Link href="/" className="hover:text-text">Home</Link> / Open source
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">Open Source Explorer</h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">
        Every project in the catalog with a public GitHub repository, with stars, activity, releases and license data from the GitHub API. Archived and
        long-inactive projects are flagged so you can avoid building on abandoned code.
      </p>
      <div className="mt-10">
        <OssExplorer initial={rows} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      </div>
      <p className="mt-10 max-w-3xl text-sm text-muted">
        Health is a maintenance heuristic based on push recency, recent commits and releases — not a judgment of quality. See{" "}
        <Link href="/trust#health" className="underline underline-offset-2 hover:text-text">
          how it is scored
        </Link>
        , or find projects to help in the{" "}
        <Link href="/contribute" className="underline underline-offset-2 hover:text-text">
          Contribution Finder
        </Link>
        .
      </p>
    </div>
  );
}
