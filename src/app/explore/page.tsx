import type { Metadata } from "next";
import { Suspense } from "react";
import { categoryMeta } from "@/components/tool-card";
import { ToolExplorer } from "@/components/tool-explorer";
import { getAllTools, getCategories } from "@/lib/catalog";
import { toolFacts } from "@/lib/facts";

export const metadata: Metadata = {
  title: "Explore all developer tools",
  description:
    "Search and filter every verified developer tool, open-source project, AI model and MCP server by category, pricing model, license and hosting.",
  alternates: { canonical: "/explore" },
};

export default async function ExplorePage() {
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
      <p className="label text-muted">Home / Explore</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">Explore all tools</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        {tools.length} verified tools across {categories.length} categories. Search by name, feature or use case, then narrow down by pricing, license, type and
        hosting.
      </p>
      <div className="mt-10">
        <Suspense fallback={<p className="label text-muted">Loading tools…</p>}>
          <ToolExplorer
            tools={tools}
            categories={categoryMeta(categories)}
            categoryOptions={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            facts={toolFacts(tools)}
          />
        </Suspense>
      </div>
    </div>
  );
}
