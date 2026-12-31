import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeaderSquiggle, Starburst } from "@/components/decor";
import { CategoryIcon } from "@/components/icons";
import { ToolCard, categoryMeta, type CategoryMeta } from "@/components/tool-card";
import { ToolExplorer } from "@/components/tool-explorer";
import { Box3D } from "@/components/box-3d";
import { JsonLd } from "@/components/json-ld";
import { STACKS } from "@/data/stacks";
import { getAllTools, getCategories, getCategory, getSlugs, type ToolCardData } from "@/lib/catalog";
import { toolFacts } from "@/lib/facts";
import { breadcrumbJsonLd, socialMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const { categories } = await getSlugs();
  return categories.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "Category not found" };
  const title = `${category.name} tools`;
  const description = `${category.intro} Compare ${category.toolCount} verified ${category.name.toLowerCase()} tools by pricing, license and use case.`;
  return socialMetadata({
    title,
    description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title, description, url: `/category/${slug}` },
  });
}

const stars = (t: ToolCardData) => t.repo?.stars ?? 0;

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const meta = categoryMeta(categories);
  const palette = meta[slug];
  const accent = palette?.accent ?? category.accent;
  const inCategory = tools.filter((t) => t.categories.includes(slug));
  const byPopularity = [...inCategory].sort((a, b) => Number(b.featured) - Number(a.featured) || stars(b) - stars(a) || a.name.localeCompare(b.name));
  const popular = byPopularity.slice(0, 4);
  const shown = new Set(popular.map((t) => t.slug));
  // The AI CLI category covers two form factors; keep desktop workspaces visible
  // as their own rail instead of burying them in a terminal-heavy list.
  const desktop = inCategory.filter((t) => t.tags.includes("desktop")).slice(0, 4);
  // Open-source options people pick instead of the best-known (often paid) tools.
  const alternatives = byPopularity.filter((t) => t.licenseType === "open_source" && !shown.has(t.slug) && !t.repo?.archived).slice(0, 4);
  const stacksUsing = STACKS.filter((s) => s.layers.some((l) => inCategory.some((t) => t.slug === l.tool))).slice(0, 4);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Categories", path: "/explore" },
          { name: category.name, path: `/category/${category.slug}` },
        ])}
      />
      <section
        className="hero-accent-wash relative overflow-hidden border-b-2 border-line"
        style={{ ["--accent" as string]: accent }}
      >
        <div className="category-rule relative z-10" aria-hidden="true" />
        <Starburst size={110} className="pointer-events-none absolute -right-6 top-10 rotate-12 text-[var(--accent)] opacity-15" />
        <div className="relative mx-auto max-w-[1440px] px-4 pb-10 pt-8 sm:px-8 sm:pt-12 xl:px-12">
          <nav aria-label="Breadcrumb" className="label flex flex-wrap items-center gap-1.5 text-muted">
            <Link href="/" className="hover:text-text">Home</Link> <span aria-hidden="true">/</span>{" "}
            <Link href="/explore" className="hover:text-text">Categories</Link> <span aria-hidden="true">/</span>{" "}
            <span className="text-text">{category.name}</span>
          </nav>
          <div className="mt-5 flex items-center gap-4">
            <span className="category-tile h-12 w-12 shrink-0 rounded-md sm:h-16 sm:w-16">
              <CategoryIcon name={category.icon} size={28} />
            </span>
            <Box3D className="mt-4 block w-full p-0">
              <h1 className="display-title text-[2.5rem] leading-[0.92] sm:text-6xl">{category.name}</h1>
            </Box3D>
          </div>
          <HeaderSquiggle className="mt-4 h-2.5 w-28 -rotate-1 text-[var(--accent)]" />
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">{category.intro}</p>
          {slug === "ai-cli" ? (
            <div className="mt-6 grid max-w-3xl gap-2 sm:grid-cols-2">
              <div className="rounded-md border-2 border-text bg-surface p-3.5 shadow-[3px_3px_0_var(--text)]" style={{ borderTopColor: accent, borderTopWidth: 4 }}>
                <p className="label text-[0.625rem]" style={{ color: `color-mix(in srgb, ${accent} 72%, #111110)` }}>
                  In the terminal
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Repository-editing agents, terminal UIs and LLM utilities that pipe into shell scripts.
                </p>
              </div>
              <div className="rounded-md border-2 border-text bg-surface p-3.5 shadow-[3px_3px_0_var(--text)]" style={{ borderTopColor: accent, borderTopWidth: 4 }}>
                <p className="label text-[0.625rem]" style={{ color: `color-mix(in srgb, ${accent} 72%, #111110)` }}>
                  On the desktop
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Local chat, model runners and agent workspaces with a window, not a prompt.
                </p>
              </div>
            </div>
          ) : null}
          <p className="label accent-text mt-5">{inCategory.length} tools</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 xl:px-12">
        <ToolExplorer
          tools={inCategory}
          categories={meta}
          focusCategory={slug}
          facts={toolFacts(inCategory)}
          placeholder={`Search ${category.name.toLowerCase()} tools...`}
          label={`${category.name} tools`}
          highlights={
            <>
              <Rail title={slug === "ai-cli" ? "Terminal agents" : "Popular"} eyebrow="Most used" tools={popular} meta={meta} slug={slug} />
              {slug === "ai-cli" && desktop.length ? (
                <div className="mt-12">
                  <Rail title="Desktop workspaces" eyebrow="Windows, not prompts" tools={desktop} meta={meta} slug={slug} />
                </div>
              ) : null}
              <h2 className="border-t border-line pt-10 font-display text-2xl font-bold">All {category.name.toLowerCase()} tools</h2>
            </>
          }
        />

        {alternatives.length ? (
          <div className="mt-16">
            <Rail title="Open-source alternatives" eyebrow="Read the source" tools={alternatives} meta={meta} slug={slug} />
          </div>
        ) : null}

        {stacksUsing.length ? (
          <aside className="panel mt-16 p-6 sm:p-8" aria-label="Recommended stacks">
            <p className="label text-terminal">Recommendations</p>
            <h2 className="display-title mt-2 text-3xl">Stacks that use {category.name.toLowerCase()} tools</h2>
            <ul className="mt-5 flex flex-wrap gap-3">
              {stacksUsing.map((s) => (
                <li key={s.id}>
                  <Link href={`/stack-builder?type=${s.id}`} className="btn btn-ghost h-auto min-h-11 max-w-full whitespace-normal py-2.5 text-left">
                    {s.name} →
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>
    </>
  );
}

function Rail({ title, eyebrow, tools, meta, slug }: { title: string; eyebrow: string; tools: ToolCardData[]; meta: CategoryMeta; slug: string }) {
  if (!tools.length) return null;
  return (
    <section aria-label={title}>
      <p className="label text-muted">{eyebrow}</p>
      <h2 className="display-title mt-2 text-3xl">{title}</h2>
      <ul className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {tools.map((t) => (
          <li key={t.slug}>
            <ToolCard tool={t} categories={meta} focusCategory={slug} />
          </li>
        ))}
      </ul>
    </section>
  );
}
