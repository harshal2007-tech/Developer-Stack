import type { Metadata } from "next";
import { Suspense } from "react";
import { categoryMeta } from "@/components/tool-card";
import { ToolExplorer } from "@/components/tool-explorer";
import { getAllTools, getCategories } from "@/lib/catalog";
import { toolFacts } from "@/lib/facts";

export const metadata: Metadata = {
  title: "Explore all developer tools",
  description:
    "Search every verified developer tool, open-source project, AI model and MCP server, then narrow by category, tool type, hosting and pricing.",
  alternates: { canonical: "/explore" },
};

export default async function ExplorePage() {
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
      <p className="label flex items-center gap-2 text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" /> Home / Explore
      </p>
      <h1 className="display-title mt-3 text-4xl text-text sm:text-6xl">
        Explore all <span className="text-primary">tools</span>
      </h1>
      <span className="mt-5 block h-1 w-28 bg-primary" aria-hidden="true" />
      <p className="mt-4 max-w-2xl text-lg text-muted">
        {tools.length} verified tools across {categories.length} categories. Search by name, feature or use case, then narrow down by category,
        tool type and how you run it — pricing and open source are one click away above.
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
