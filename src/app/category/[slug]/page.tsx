import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryIcon } from "@/components/icons";
import { categoryMeta } from "@/components/tool-card";
import { ToolExplorer } from "@/components/tool-explorer";
import { STACKS } from "@/data/stacks";
import { getAllTools, getCategories, getCategory, getSlugs } from "@/lib/catalog";

export async function generateStaticParams() {
  const { categories } = await getSlugs();
  return categories.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "Category not found" };
  const title = `${category.name} tools`;
  const description = `${category.intro} Compare ${category.toolCount} verified ${category.name.toLowerCase()} tools by pricing, license and use case.`;
  return {
    title,
    description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title, description, url: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const inCategory = tools.filter((t) => t.categories.includes(slug));
  const stacksUsing = STACKS.filter((s) =>
    s.layers.some((l) => inCategory.some((t) => t.slug === l.tool)),
  ).slice(0, 4);

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-12 sm:px-8 xl:px-12">
          <nav aria-label="Breadcrumb" className="label text-muted">
            <Link href="/" className="hover:text-text">Home</Link> / <Link href="/explore" className="hover:text-text">Categories</Link> /{" "}
            <span className="text-text">{category.name}</span>
          </nav>
          <div className="mt-5 flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-md text-[#0b0b10]" style={{ background: category.accent }}>
              <CategoryIcon name={category.icon} size={26} />
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">{category.name}</h1>
          </div>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">{category.intro}</p>
          <p className="label mt-5" style={{ color: category.accent }}>
            {inCategory.length} tools
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 xl:px-12">
        <Suspense fallback={<p className="label text-muted">Loading tools…</p>}>
          <ToolExplorer
            tools={inCategory}
            categories={categoryMeta(categories)}
            placeholder={`Search ${category.name.toLowerCase()} tools...`}
            label={`${category.name} tools`}
          />
        </Suspense>

        {stacksUsing.length ? (
          <aside className="panel mt-16 p-6 sm:p-8" aria-label="Recommended stacks">
            <p className="label text-terminal">Recommendations</p>
            <h2 className="mt-2 font-display text-2xl font-bold">Stacks that use {category.name.toLowerCase()} tools</h2>
            <ul className="mt-5 flex flex-wrap gap-3">
              {stacksUsing.map((s) => (
                <li key={s.id}>
                  <Link href={`/stack-builder?type=${s.id}`} className="btn btn-ghost">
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
