import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { FeaturePage } from "@/components/feature-page";
import { ContributionFinder } from "@/components/intel/contribution-finder";
import { getCategories, getRepositories } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Contribution Finder",
  description: "Find open-source developer tools with open good-first-issue and help-wanted work, filtered by language and category.",
  alternates: { canonical: "/contribute" },
});

export default async function ContributePage() {
  const [repos, categories] = await Promise.all([getRepositories(), getCategories()]);
  return (
    <FeaturePage
      href="/contribute"
      intro="Open source runs on contributors. These projects from the catalog have open issues labelled for newcomers — pick a language you know and start with a small fix."
    >
      <ContributionFinder repos={repos} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
    </FeaturePage>
  );
}
