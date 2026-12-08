import type { Metadata } from "next";
import { Suspense } from "react";
import { Starburst, Squiggle } from "@/components/decor";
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
        <section className="hero-stage relative overflow-hidden rounded-[26px] border-2 border-text px-5 py-9 shadow-[6px_6px_0_var(--text)] sm:px-9 sm:py-11">
          <Starburst size={86} className="pointer-events-none absolute -right-4 top-6 rotate-12 text-[var(--pop-orange)] opacity-80 sm:right-10" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-6 right-4 select-none font-display text-[19vw] font-extrabold uppercase leading-none tracking-[-0.06em] text-transparent opacity-[0.06] sm:text-[11rem]"
            style={{ WebkitTextStroke: "2px var(--text)" }}
          >
            Index
          </span>
          <div className="relative">
            <p className="label inline-flex items-center gap-2 rounded-full border-2 border-text bg-surface px-3 py-1.5 text-muted shadow-[2px_2px_0_var(--text)]">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" /> Home / Explore
            </p>
            <h1 className="display-title mt-5 text-4xl text-text sm:text-6xl">
              Explore all <span className="serif-accent text-primary">tools</span>
            </h1>
            <Squiggle className="mt-2 h-2.5 w-32 -rotate-1 text-primary" />
            <p className="mt-4 max-w-2xl text-lg text-muted">
              {tools.length} verified tools across {categories.length} categories. Search by name, feature or use case, then narrow down by category,
              tool type and how you run it — pricing and open source are one click away above.
            </p>
            <dl className="mt-6 flex flex-wrap gap-2.5" aria-label="Index at a glance">
              {[
                { label: "Tools", value: tools.length, bg: "var(--lime)" },
                { label: "Categories", value: categories.length, bg: "var(--pop-pink)" },
                { label: "Open source", value: openSource, bg: "var(--pop-sky)" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-baseline gap-2 rounded-full border-2 border-text px-3.5 py-1.5 shadow-[2px_2px_0_var(--text)]"
                  style={{ background: stat.bg }}
                >
                  <dt className="label text-[0.625rem] text-[#2b241a]">{stat.label}</dt>
                  <dd className="font-display text-sm font-extrabold text-[#14110d]">{stat.value}</dd>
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
