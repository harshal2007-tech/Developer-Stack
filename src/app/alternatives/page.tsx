import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { AlternativesResults } from "@/components/intel/alternatives-results";
import { UrlToolPicker } from "@/components/intel/url-tool-picker";
import { WorkbenchSkeleton } from "@/components/skeletons";
import { categoryMeta } from "@/components/tool-card";
import { getCategories, getSlimTools, getTool } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Alternatives Finder",
  description: "Find alternatives to any developer tool, filtered by open source, free plans, self-hosting, beginner friendliness and recent activity.",
  alternates: { canonical: "/alternatives" },
});

const START = ["firebase", "auth0", "vercel", "jest", "heroku-free", "datadog", "github-copilot", "postman"];

export default function AlternativesPage({ searchParams }: PageProps<"/alternatives">) {
  return (
    <FeaturePage href="/alternatives">
      <Suspense fallback={<WorkbenchSkeleton />}>
        <Finder searchParams={searchParams} />
      </Suspense>
    </FeaturePage>
  );
}

async function Finder({ searchParams }: { searchParams: PageProps<"/alternatives">["searchParams"] }) {
  const params = await searchParams;
  const slug = typeof params.tool === "string" ? params.tool.split(",")[0] : "";
  const [all, categories, tool] = await Promise.all([getSlimTools(), getCategories(), slug ? getTool(slug) : Promise.resolve(null)]);
  const known = new Set(all.map((t) => t.slug));

  return (
    <div className="space-y-10">
      <div className="max-w-2xl">
        <UrlToolPicker tools={all} max={1} label="Find alternatives to" param="tool" placeholder="Type a tool, e.g. Firebase" />
      </div>
      {tool ? (
        <AlternativesResults
          base={{ slug: tool.slug, name: tool.name, categories: tool.categories, tags: tool.tags, kind: tool.kind, hosting: tool.hosting }}
          curated={tool.alternatives.map((a) => a.slug)}
          candidates={[...tool.alternatives, ...tool.peers.filter((p) => !tool.alternatives.some((a) => a.slug === p.slug))]}
          categories={categoryMeta(categories)}
        />
      ) : (
        <div className="panel p-6">
          <p className="font-semibold">Popular starting points</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {START.filter((s) => known.has(s)).map((s) => (
              <li key={s}>
                <Link href={`/alternatives?tool=${s}`} className="chip hover:border-line-strong">
                  Alternatives to {all.find((t) => t.slug === s)?.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
