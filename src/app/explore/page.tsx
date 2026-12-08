import type { Metadata } from "next";
import Link from "next/link";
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
  const openSource = tools.filter((t) => t.licenseType === "open_source").length;
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-8 sm:pt-10 xl:px-12">
        <section className="hero-stage relative overflow-hidden rounded-2xl border border-line px-5 py-10 sm:px-9 sm:py-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 right-4 select-none font-display text-[22vw] font-bold leading-none tracking-[-0.06em] text-transparent opacity-[0.045] sm:text-[12rem]"
            style={{ WebkitTextStroke: "1.5px var(--text)" }}
          >
            Index
          </span>
          <div className="relative">
            <p className="flex items-center gap-2 text-xs text-muted">
              <Link href="/" className="hover:text-text">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-text">Explore</span>
            </p>
            <h1 className="display-title mt-5 text-[2.6rem] text-text sm:text-[4.2rem]">
              Explore all <span className="text-primary">tools</span>
            </h1>
            <span className="category-rule mt-4 block h-[3px] w-16 rounded-full" aria-hidden="true" />
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {tools.length} verified tools across {categories.length} categories. Search by name, feature or use case, then narrow by category,
              tool type and how you run it. Open-source and pricing filters sit directly above the results.
            </p>
            <dl className="mt-7 flex flex-wrap gap-2.5" aria-label="Index at a glance">
              {[
                { label: "Tools", value: tools.length },
                { label: "Categories", value: categories.length },
                { label: "Open source", value: openSource },
              ].map((stat) => (
                <div key={stat.label} className="flex items-baseline gap-2 rounded-lg border border-line bg-surface px-3.5 py-2">
                  <dt className="label text-[0.625rem] text-muted">{stat.label}</dt>
                  <dd className="font-display text-base font-bold text-text">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 xl:px-12">
        <Suspense fallback={<p className="label text-muted">Loading tools…</p>}>
          <ToolExplorer
            tools={tools}
            categories={categoryMeta(categories)}
            categoryOptions={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            facts={toolFacts(tools)}
          />
        </Suspense>
      </div>
    </>
  );
}
