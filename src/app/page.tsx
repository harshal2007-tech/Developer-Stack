import { ArrowRight, Calculator, ClipboardCheck, FileCode, Layers, Network, Puzzle, Route, Search } from "lucide-react";
import Link from "next/link";
import { CategoryIcon } from "@/components/icons";
import { SectionHeader } from "@/components/section-header";
import { ToolCard, categoryMeta } from "@/components/tool-card";
import { STACKS } from "@/data/stacks";
import { getAllTools, getCategories, type ToolCardData } from "@/lib/catalog";

const NEXT_STEPS = [
  { href: "/compatibility", label: "Check compatibility", icon: Puzzle },
  { href: "/cost", label: "Estimate costs", icon: Calculator },
  { href: "/visualize", label: "See the architecture", icon: Network },
  { href: "/blueprint", label: "Export a blueprint", icon: FileCode },
  { href: "/workflows", label: "Follow a workflow", icon: Route },
  { href: "/readiness", label: "Check readiness", icon: ClipboardCheck },
];

export default async function HomePage() {
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  const meta = categoryMeta(categories);
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const order = categories.map((c) => c.slug);

  const popular = diverse(tools.filter((t) => t.featured), order, 8);

  const saas = STACKS.find((s) => s.id === "saas")!;
  const previewLayers = saas.layers.filter((l) => l.role !== "Database").slice(0, 7);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="grid-bg relative overflow-hidden border-b border-line">
        <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#3ecf8e,#7cc4f5_35%,#f5b544_60%,#fb7185_80%,transparent)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-terminal opacity-[0.10] blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-[#7cc4f5] opacity-[0.08] blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-4 py-16 sm:px-8 lg:grid-cols-[1fr_440px] lg:py-24 xl:px-12">
          <div>
            <div className="flex flex-wrap gap-2.5">
              <span className="label rounded-full border border-terminal/40 bg-terminal/10 px-3 py-1.5 text-terminal">Developer decision platform</span>
              <span className="label flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-text">
                <span className="h-1.5 w-1.5 rounded-full bg-terminal" aria-hidden="true" />
                {tools.length} verified tools
              </span>
            </div>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">
              Build smarter.
              <br />
              <span className="text-terminal">Choose better.</span>
              <br />
              <span className="text-amber">Ship faster.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Discover technologies, compare your options, design your stack and build with confidence — with verified pricing, licenses and live
              open-source data.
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
            <div className="mt-6 flex flex-wrap gap-3.5">
              <Link href="/explore" className="btn btn-primary h-[52px] px-6">
                Explore tools <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/stack-builder" className="btn btn-outline h-[52px] px-6">
                <Layers size={16} aria-hidden="true" /> Build my tech stack
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted">
              Press <kbd className="label rounded border border-line bg-surface px-1.5 py-0.5 text-[0.625rem]">Ctrl K</kbd> anywhere to search tools,
              workflows and features.
            </p>
          </div>

          {/* Stack preview panel */}
          <Link
            href="/stack-builder?type=saas"
            className="block overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-lg)] transition hover:-translate-y-0.5 hover:border-line-strong"
            aria-label="View the recommended SaaS stack"
          >
            <div className="flex h-10 items-center gap-2 border-b border-line bg-surface-2 px-4">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="label ml-2 text-[0.625rem] text-muted">stack.recommend --saas</span>
            </div>
            <ul className="py-1">
              {previewLayers.map((layer) => {
                const tool = bySlug.get(layer.tool);
                const accent = tool ? meta[tool.categories[0]]?.accent : undefined;
                return (
                  <li key={layer.role} className="flex h-[50px] items-center justify-between border-b border-line px-5 last:border-0">
                    <span className="flex items-center gap-2.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: accent ?? "#94A3B8" }} aria-hidden="true" />
                      <span className="label text-[0.625rem] text-muted">{layer.role}</span>
                    </span>
                    <span className="font-display text-base font-bold">{tool?.name.replace(/ \(.*\)/, "") ?? layer.tool}</span>
                  </li>
                );
              })}
            </ul>
            <div className="flex h-12 items-center justify-between border-t border-line bg-surface-2 px-5">
              <span className="label text-[0.625rem] text-muted">Recommended · SaaS</span>
              <span className="label text-[0.625rem]">View stack →</span>
            </div>
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 xl:px-12">
        {/* ── Categories ──────────────────────────────────── */}
        <section className="py-14" aria-labelledby="cat-heading">
          <SectionHeader index="01" eyebrow="Browse by layer" title="Explore categories" href="/explore" linkLabel="All tools" />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" id="cat-heading">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="panel group flex h-full items-center gap-4 border-l-2 p-4 transition hover:-translate-y-0.5 hover:bg-surface-2 hover:shadow-[var(--shadow-md)]"
                  style={{ ["--accent" as string]: c.accent, borderLeftColor: c.accent }}
                >
                  <span className="accent-tile h-11 w-11">
                    <CategoryIcon name={c.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-base font-bold">{c.name}</h3>
                    <span className="label text-[0.625rem] text-muted">{c.toolCount} tools</span>
                  </span>
                  <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-text" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <ToolRail index="02" eyebrow="Widely used" title="Popular tools" tools={popular} meta={meta} href="/explore" />

        {/* ── Build my stack ──────────────────────────────── */}
        <section className="py-14" aria-labelledby="build-heading">
          <SectionHeader index="03" eyebrow="Start from your idea" title="Build my stack" href="/stack-builder" linkLabel="Stack Builder" />
          <div className="panel p-6 sm:p-8">
            <h3 id="build-heading" className="font-display text-xl font-bold">
              What are you building?
            </h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {STACKS.map((s, index) => {
                const accent = ["#3ecf8e", "#7cc4f5", "#f5b544", "#fb7185", "#a78bfa", "#22d3ee", "#34d399"][index % 7];
                return (
                  <li key={s.id}>
                    <Link
                      href={`/stack-builder?type=${s.id}`}
                      className="group flex h-full flex-col gap-1 rounded-lg border border-line bg-surface-2 p-4 transition hover:-translate-y-0.5 hover:bg-surface"
                      style={{ borderLeftColor: accent, borderLeftWidth: 3 }}
                    >
                      <span className="font-semibold" style={{ color: accent }}>
                        {s.name}
                      </span>
                      <span className="label text-[0.625rem] text-muted">{s.layers.length} layers</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="label mt-8 text-[0.625rem] text-muted">Then</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {NEXT_STEPS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} className="flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-sm hover:border-line-strong hover:bg-surface-2">
                    <Icon size={14} aria-hidden="true" className="text-muted" /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="pb-16" />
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
