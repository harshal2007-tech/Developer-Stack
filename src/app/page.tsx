import { ArrowRight, Layers, Search } from "lucide-react";
import Link from "next/link";
import { CategoryIcon } from "@/components/icons";
import { CommunityPicks } from "@/components/community-picks";
import { SectionHeader } from "@/components/section-header";
import { ToolCard, categoryMeta } from "@/components/tool-card";
import { STACKS } from "@/data/stacks";
import { getAllTools, getCategories, type ToolCardData } from "@/lib/catalog";

export default async function HomePage() {
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  const meta = categoryMeta(categories);
  const bySlug = new Map(tools.map((t) => [t.slug, t]));

  const featured = tools.filter((t) => t.featured);
  const beginner = pick(tools.filter((t) => t.beginnerFriendly && !t.featured), 8);
  const free = pick(tools.filter((t) => t.pricing === "free"), 8);
  const openSource = pick(tools.filter((t) => t.openSource && t.pricing !== "free"), 8);
  const recent = [...tools].sort((a, b) => b.createdAt - a.createdAt || a.name.localeCompare(b.name)).slice(0, 4);

  const stats = [
    { label: "Categories", value: categories.length, color: "text-terminal" },
    { label: "Verified tools", value: tools.length, color: "text-amber" },
    { label: "Open source", value: tools.filter((t) => t.openSource).length, color: "text-primary" },
    { label: "Free to start", value: tools.filter((t) => t.pricing !== "paid").length, color: "text-sky" },
  ];

  const saas = STACKS.find((s) => s.id === "saas")!;
  const previewLayers = saas.layers.filter((l) => l.role !== "Database").slice(0, 7);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="grid-bg border-b border-line">
        <div className="mx-auto grid max-w-[1440px] items-center gap-14 px-4 py-16 sm:px-8 lg:grid-cols-[1fr_460px] lg:py-24 xl:px-12">
          <div>
            <div className="flex flex-wrap gap-2.5">
              <span className="label rounded-[3px] bg-amber px-2.5 py-1.5 text-[#0b0b10]">Developer tool index</span>
              <span className="label flex items-center gap-2 rounded-[3px] border border-line px-2.5 py-1.5 text-text">
                <span className="h-1.5 w-1.5 rounded-full bg-terminal" aria-hidden="true" />
                {tools.length} verified tools
              </span>
            </div>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[0.98] tracking-tight sm:text-7xl xl:text-[5.5rem]">
              Build Better.
              <br />
              Code Smarter.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Discover the tools, platforms and AI agents you need to build, launch and scale professional applications.
            </p>
            <form action="/explore" role="search" className="mt-8 flex max-w-2xl items-center gap-2 rounded-md border-[1.5px] border-line bg-surface p-2 pl-4 focus-within:border-terminal">
              <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
              <label htmlFor="hero-search" className="sr-only">
                Search developer tools
              </label>
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder="Search developer tools, AI agents, platforms..."
                className="h-11 min-w-0 flex-1 bg-transparent text-base text-text placeholder:text-muted focus:outline-none"
              />
              <button type="submit" className="btn h-11 bg-text px-4 text-ink hover:opacity-90">
                Search
              </button>
            </form>
            <div className="mt-6 flex flex-wrap gap-3.5">
              <Link href="/explore" className="btn btn-primary h-[52px] px-6">
                Explore tools <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/stack-builder" className="btn btn-outline h-[52px] px-6">
                <Layers size={16} aria-hidden="true" /> Build my tech stack
              </Link>
            </div>
          </div>

          {/* Stack preview panel */}
          <Link
            href="/stack-builder?type=saas"
            className="paper-card block overflow-hidden"
            style={{ ["--accent" as string]: "var(--terminal)" }}
            aria-label="View the recommended SaaS stack"
          >
            <div className="flex h-10 items-center gap-2 bg-[#0b0b10] px-4">
              <span className="h-2.5 w-2.5 rounded-full bg-coral" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#3df5a6]" />
              <span className="label ml-2 text-[0.625rem] text-[#a09db0]">stack.recommend --saas</span>
            </div>
            <ul className="py-1">
              {previewLayers.map((layer) => {
                const tool = bySlug.get(layer.tool);
                const accent = tool ? meta[tool.categories[0]]?.accent : undefined;
                return (
                  <li key={layer.role} className="flex h-[50px] items-center justify-between border-b border-paper-line px-5">
                    <span className="flex items-center gap-2.5">
                      <span className="h-2 w-2" style={{ background: accent ?? "#8b6cff" }} aria-hidden="true" />
                      <span className="label text-[0.625rem] text-paper-muted">{layer.role}</span>
                    </span>
                    <span className="font-display text-base font-bold text-paper-ink">{tool?.name.replace(/ \(.*\)/, "") ?? layer.tool}</span>
                  </li>
                );
              })}
            </ul>
            <div className="flex h-12 items-center justify-between bg-[#e9e2d5] px-5">
              <span className="label text-[0.625rem] text-paper-ink">Recommended · SaaS</span>
              <span className="label text-[0.625rem] text-paper-ink">View stack →</span>
            </div>
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 xl:px-12">
        {/* ── Stats ───────────────────────────────────────── */}
        <ul className="grid grid-cols-2 gap-4 py-12 lg:grid-cols-4" aria-label="Catalog statistics">
          {stats.map((s) => (
            <li key={s.label} className="flex h-20 items-center justify-between rounded border border-line px-5">
              <span className="label text-muted">◆ {s.label}</span>
              <span className={`font-display text-3xl font-bold ${s.color}`}>{s.value}</span>
            </li>
          ))}
        </ul>

        {/* ── Categories ──────────────────────────────────── */}
        <section className="py-10" aria-labelledby="cat-heading">
          <SectionHeader index="01" eyebrow="Browse by layer" title="Every layer of your stack" href="/explore" linkLabel="All tools" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" id="cat-heading">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="panel group flex h-full flex-col gap-3.5 p-5 transition hover:-translate-y-0.5"
                  style={{ ["--accent" as string]: c.accent }}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md border" style={{ borderColor: c.accent, color: c.accent }}>
                      <CategoryIcon name={c.icon} />
                    </span>
                    <span className="label" style={{ color: c.accent }}>
                      {c.toolCount} tools
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold">{c.name}</h3>
                  <p className="text-sm leading-relaxed text-muted">{c.description}</p>
                  <span className="label mt-auto flex items-center gap-1.5 text-text group-hover:text-terminal">
                    Explore <ArrowRight size={13} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <ToolRail index="02" eyebrow="Editor's picks" title="Popular tools" tools={featured} meta={meta} href="/explore" />
        <CommunityPicks categories={meta} />
        <ToolRail index="03" eyebrow="Start here" title="Recommended for beginners" tools={beginner} meta={meta} href="/explore?filters=beginner" />
        <ToolRail index="04" eyebrow="$0 to use" title="Free developer tools" tools={free} meta={meta} href="/explore?filters=free" />
        <ToolRail index="05" eyebrow="Read the source" title="Open source with hosted plans" tools={openSource} meta={meta} href="/explore?filters=open-source" />
        <ToolRail index="06" eyebrow="Fresh in the index" title="Recently added" tools={recent} meta={meta} href="/explore?sort=recent" />

        {/* ── Stack builder CTA ────────────────────────────── */}
        <section className="py-16">
          <div className="paper-card flex flex-col items-start justify-between gap-6 p-8 sm:p-10 lg:flex-row lg:items-center" style={{ ["--accent" as string]: "var(--primary)" }}>
            <div>
              <p className="label text-paper-muted">Not sure where to start?</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-paper-ink sm:text-4xl">Build my tech stack</h2>
              <p className="mt-3 max-w-xl text-paper-muted">
                Pick what you&apos;re building — SaaS, e-commerce, an AI chatbot, a mobile app — and get a recommended tool for every layer, with reasons and alternatives.
              </p>
            </div>
            <Link href="/stack-builder" className="btn h-[52px] bg-[#0b0b10] px-6 text-[#f5f4f8] hover:bg-[#1d1d28]">
              Start building <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

// Deterministic selection: featured first, then alphabetical.
function pick(tools: ToolCardData[], n: number) {
  return [...tools].sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name)).slice(0, n);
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
        {tools.slice(0, 8).map((tool) => (
          <li key={tool.id} className="w-[290px] shrink-0 snap-start sm:w-auto">
            <ToolCard tool={tool} categories={meta} />
          </li>
        ))}
      </ul>
    </section>
  );
}
