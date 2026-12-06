import { ArrowRight, Check, Layers, Search } from "lucide-react";
import Link from "next/link";
import { CategoryIcon } from "@/components/icons";
import { SectionHeader } from "@/components/section-header";
import { ToolCard, categoryMeta } from "@/components/tool-card";
import { STACKS } from "@/data/stacks";
import { getAllTools, getCategories, type ToolCardData } from "@/lib/catalog";

export default async function HomePage() {
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  const meta = categoryMeta(categories);
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const order = categories.map((c) => c.slug);

  const popular = diverse(tools.filter((t) => t.featured), order, 8);
  const saas = STACKS.find((s) => s.id === "saas")!;
  const previewLayers = saas.layers.filter((l) => l.role !== "Database").slice(0, 7);
  const stackLayers = STACKS.reduce((sum, s) => sum + s.layers.length, 0);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="grid-bg relative overflow-hidden border-b border-line">
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-4 py-14 sm:px-8 lg:grid-cols-[1fr_430px] lg:py-20 xl:px-12">
          <div>
            <p className="label inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-terminal" aria-hidden="true" />
              Verified developer index · {tools.length} tools
            </p>
            <h1 className="mt-7 max-w-3xl font-display text-5xl font-bold leading-[0.98] tracking-[-0.04em] sm:text-6xl xl:text-[5.4rem]">
              Build on{" "}
              <br />
              verified ground<span className="text-terminal">.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Every tool is checked against official pricing, licenses and live GitHub data. Compare the options, then build a stack you can
              defend.
            </p>
            <form
              action="/explore"
              role="search"
              className="mt-8 flex max-w-2xl items-center gap-2 rounded-xl border border-line-strong bg-surface p-2 pl-4 shadow-[var(--shadow-md)] focus-within:border-text"
            >
              <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
              <label htmlFor="hero-search" className="sr-only">
                Search developer tools
              </label>
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder="Search developer tools, AI agents, platforms..."
                className="focus-inset h-11 min-w-0 flex-1 bg-transparent text-base text-text placeholder:text-muted"
              />
              <button type="submit" className="btn btn-primary h-11 px-5">
                Search
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/explore" className="btn btn-primary h-11 px-5">
                Explore tools <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/stack-builder" className="btn btn-outline h-11 px-5">
                <Layers size={16} aria-hidden="true" /> Build my tech stack
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
              {["Official pricing and licenses", "Live GitHub activity", "Sources linked on every tool"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check size={13} className="text-terminal" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-muted">
              Press <kbd className="label rounded border border-line bg-surface px-1.5 py-0.5 text-[0.625rem]">Ctrl K</kbd> to search tools, workflows and
              features.
            </p>
          </div>

          {/* Stack preview panel */}
          <Link
            href="/stack-builder?type=saas"
            className="block overflow-hidden rounded-xl border border-t-2 border-line border-t-terminal bg-surface shadow-[var(--shadow-lg)] transition hover:-translate-y-0.5 hover:border-line-strong"
            aria-label="View the recommended SaaS stack"
          >
            <div className="flex h-10 items-center gap-2 border-b border-line bg-surface-2 px-4">
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="label ml-2 text-[0.625rem] text-muted">stack.recommend / saas</span>
            </div>
            <ul>
              {previewLayers.map((layer, index) => {
                const tool = bySlug.get(layer.tool);
                return (
                  <li key={layer.role} className="flex h-[50px] items-center justify-between gap-4 border-b border-line px-5 last:border-0">
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[0.625rem] text-muted">{String(index + 1).padStart(2, "0")}</span>
                      <span className="label text-[0.625rem] text-muted">{layer.role}</span>
                    </span>
                    <span className="truncate font-display text-base font-bold">{tool?.name.replace(/ \(.*\)/, "") ?? layer.tool}</span>
                  </li>
                );
              })}
            </ul>
            <div className="flex h-12 items-center justify-between border-t border-line bg-surface-2 px-5">
              <span className="label text-[0.625rem] text-muted">Recommended · SaaS</span>
              <span className="label text-[0.625rem] text-terminal">View stack →</span>
            </div>
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 xl:px-12">
        {/* ── Categories ──────────────────────────────────── */}
        <section className="py-12" aria-label="Browse by category">
          <SectionHeader index="01" eyebrow="Browse by layer" title="Find the right category" href="/explore" linkLabel="All tools" />
          <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="group flex h-full items-center gap-3 bg-surface px-4 py-3.5 transition hover:bg-surface-2"
                >
                  <CategoryIcon name={c.icon} size={16} className="shrink-0 text-muted transition group-hover:text-terminal" />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.name}</span>
                  <span className="label text-[0.625rem] text-muted">{c.toolCount}</span>
                  <ArrowRight size={13} aria-hidden="true" className="text-muted opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <ToolRail index="02" eyebrow="Widely used" title="Popular tools" tools={popular} meta={meta} href="/explore" />

        {/* ── Build my stack ──────────────────────────────── */}
        <section className="py-10" aria-labelledby="build-heading">
          <SectionHeader index="03" eyebrow="From idea to stack" title="Build my stack" href="/stack-builder" linkLabel="Open Stack Builder" />
          <div className="panel overflow-hidden">
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.9fr_1.35fr] lg:items-start">
              <div>
                <h3 id="build-heading" className="font-display text-2xl font-bold">
                  What are you building?
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                  Pick a starting point. Each stack explains every layer, why the tool was chosen, the alternatives, and what to verify before you
                  commit.
                </p>
                <Link href="/stack-builder" className="btn btn-primary mt-6">
                  Build my tech stack <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <p className="mt-4 text-xs text-muted">
                  {STACKS.length} app types · {stackLayers} layers covered
                </p>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {STACKS.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/stack-builder?type=${s.id}`}
                      className="group flex h-full items-center justify-between gap-4 rounded-lg border border-line bg-surface-2 px-4 py-3.5 transition hover:border-line-strong hover:bg-surface"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{s.name}</span>
                        <span className="label mt-0.5 block text-[0.625rem] text-muted">{s.layers.length} layers</span>
                      </span>
                      <ArrowRight size={14} aria-hidden="true" className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-text" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line bg-surface-2 px-6 py-4 text-xs text-muted">
              <span className="label text-[0.625rem]">After you pick</span>
              <Link href="/compare" className="hover:text-text">
                Compare options
              </Link>
              <Link href="/cost" className="hover:text-text">
                Estimate costs
              </Link>
              <Link href="/readiness" className="hover:text-text">
                Check readiness
              </Link>
            </div>
          </div>
        </section>

        <div className="pb-14" />
      </div>
    </>
  );
}

// Deterministic and varied: the strongest tool (featured, then most GitHub
// stars) from each category in turn, so a rail isn't eight of one kind.
function diverse(tools: ToolCardData[], categoryOrder: string[], n: number) {
  const rank = (t: ToolCardData) => (t.featured ? 1e12 : 0) + (t.repo?.stars ?? 0);
  const sorted = [...tools].sort((a, b) => rank(b) - rank(a) || a.name.localeCompare(b.name));
  const picked: ToolCardData[] = [];
  while (picked.length < n && picked.length < sorted.length) {
    let added = false;
    for (const cat of categoryOrder) {
      const next = sorted.find((t) => t.categories[0] === cat && !picked.includes(t));
      if (next) {
        picked.push(next);
        added = true;
        if (picked.length === n) break;
      }
    }
    if (!added) break;
  }
  return picked;
}

function ToolRail({
  index,
  eyebrow,
  title,
  tools,
  meta,
  href,
}: {
  index: string;
  eyebrow: string;
  title: string;
  tools: ToolCardData[];
  meta: ReturnType<typeof categoryMeta>;
  href: string;
}) {
  if (tools.length === 0) return null;
  return (
    <section className="py-10">
      <SectionHeader index={index} eyebrow={eyebrow} title={title} href={href} />
      <ul className="-mx-4 flex snap-x gap-6 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {tools.map((tool) => (
          <li key={tool.id} className="w-[290px] shrink-0 snap-start sm:w-auto">
            <ToolCard tool={tool} categories={meta} />
          </li>
        ))}
      </ul>
    </section>
  );
}
