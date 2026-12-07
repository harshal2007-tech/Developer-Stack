import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Briefcase,
  Check,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Search,
  ShoppingCart,
  Smartphone,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CategoryIcon } from "@/components/icons";
import { SectionHeader } from "@/components/section-header";
import { ToolCard, categoryMeta } from "@/components/tool-card";
import { ToolLogo } from "@/components/tool-logo";
import { STACKS } from "@/data/stacks";
import { getAllTools, getCategories, type ToolCardData } from "@/lib/catalog";

const STACK_COLORS = ["#1C4286", "#1A7444", "#F27291", "#C56127", "#00978D", "#B73F74", "#4F4086"];

const STACK_ICONS = {
  briefcase: Briefcase,
  layers: Layers,
  cart: ShoppingCart,
  bot: Bot,
  users: Users,
  smartphone: Smartphone,
  dashboard: LayoutDashboard,
} as const;

export default async function HomePage() {
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  const meta = categoryMeta(categories);
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const order = categories.map((c) => c.slug);

  const popular = diverse(tools.filter((t) => t.featured), order, 8);
  const saas = STACKS.find((s) => s.id === "saas")!;
  const previewLayers = saas.layers.filter((l) => l.role !== "Database").slice(0, 7);
  const stackLayers = STACKS.reduce((sum, s) => sum + s.layers.length, 0);
  const openSource = tools.filter((t) => t.licenseType === "open_source").length;

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="hero-wash grid-bg relative overflow-hidden border-b border-line">
        <div className="relative mx-auto max-w-[1440px] px-4 pb-14 pt-12 sm:px-8 lg:pb-16 lg:pt-16 xl:px-12">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-10">
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="label inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1.5 text-text">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-signal opacity-30" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
                  </span>
                  Live verified index
                </span>
                <span className="label text-muted">
                  {tools.length} tools / {categories.length} categories
                </span>
              </div>

              <h1 className="display-title mt-6 text-[2.55rem] leading-[0.9] tracking-[-0.04em] min-[380px]:text-[2.9rem] sm:text-[5.2rem] sm:leading-[0.88] sm:tracking-[-0.045em] xl:text-[6.6rem]">
                Use smarter{" "}
                <br />
                Build <span className="text-signal">better</span>
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
                Every tool is checked against official pricing, licenses and live GitHub data. Compare the options, then build a stack you can
                defend.
              </p>

              <form
                action="/explore"
                role="search"
                className="mt-8 flex max-w-2xl items-center gap-2 rounded-lg border border-line-strong bg-surface p-1.5 pl-4 shadow-[var(--shadow-md)] transition focus-within:border-primary"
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
                <button type="submit" className="btn btn-primary h-11 px-5" aria-label="Search tools">
                  <Search size={16} aria-hidden="true" className="sm:hidden" />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </form>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link href="/explore" className="btn btn-outline h-11 px-5">
                  Explore the index <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/stack-builder" className="btn btn-primary h-11 px-5">
                  <Layers size={16} aria-hidden="true" /> Build my stack
                </Link>
              </div>

              <dl className="mt-9 grid max-w-2xl grid-cols-3 divide-x divide-line border-y border-line">
                {[
                  { label: "Verified tools", value: tools.length },
                  { label: "Categories", value: categories.length },
                  { label: "Open source", value: openSource },
                ].map((stat, i) => (
                  <div key={stat.label} className={i === 0 ? "py-3 pr-4" : "px-4 py-3"}>
                    <dt className="label text-[0.625rem] text-muted">{stat.label}</dt>
                    <dd className="mt-1 font-display text-3xl font-extrabold tracking-tight text-text">{stat.value}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
                {["Official pricing and licenses", "Live GitHub activity", "Sources linked on every tool"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check size={13} className="text-signal" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Stack preview panel */}
            <div className="relative">
              <span className="absolute left-3 -top-4 z-10 -rotate-3 rounded-full border-2 border-text/20 bg-signal px-3.5 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.12em] text-ink shadow-[var(--shadow-md)] sm:-left-3">
                {tools.length}+ verified
              </span>
              <Link
                href="/stack-builder?type=saas"
                className="group block overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-lg)] transition hover:-translate-y-1 hover:border-line-strong"
                aria-label="View the recommended SaaS stack"
              >
                <div className="rainbow-line" aria-hidden="true" />
                <div className="flex h-11 items-center justify-between gap-2 border-b border-line bg-surface-2 px-4">
                  <span className="label text-[0.625rem] text-muted">stack.recommend / saas</span>
                  <span className="label inline-flex items-center gap-1.5 text-[0.625rem] text-signal">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" /> Live
                  </span>
                </div>
                <ul>
                  {previewLayers.map((layer, index) => {
                    const tool = bySlug.get(layer.tool);
                    const accent = meta[tool?.categories[0] ?? ""]?.accent ?? STACK_COLORS[index % STACK_COLORS.length];
                    return (
                      <li key={layer.role} className="flex min-h-[56px] items-center gap-3 border-b border-line px-4 py-2 last:border-0 sm:px-5">
                        <ToolLogo
                          name={tool?.name.replace(/ \(.*\)/, "") ?? layer.tool}
                          logoUrl={tool?.logoUrl ?? null}
                          accent={accent}
                          size={28}
                          className="rounded"
                        />
                        <span className="label min-w-0 flex-1 truncate text-[0.625rem] text-muted">{layer.role}</span>
                        <span className="max-w-[46%] truncate text-right font-display text-sm font-bold sm:text-base">
                          {tool?.name.replace(/ \(.*\)/, "") ?? layer.tool}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex h-12 items-center justify-between border-t border-line bg-surface-2 px-5">
                  <span className="label text-[0.625rem] text-muted">Recommended / SaaS</span>
                  <span className="label inline-flex items-center gap-1 text-[0.625rem] text-primary">
                    View stack <ArrowRight size={12} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
              <p className="mt-3 text-center text-[0.6875rem] text-muted">A real starting stack — every layer explained.</p>
            </div>
          </div>
        </div>

        {/* Category ticker */}
        <div className="marquee relative border-t border-line bg-surface/60 py-3">
          <div className="marquee-track" aria-hidden="true">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {categories.map((c) => {
                  const { accent, accent2 } = meta[c.slug] ?? { accent: c.accent, accent2: c.accent };
                  return (
                    <span key={`${copy}-${c.slug}`} className="flex items-center gap-2.5 px-5">
                      <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
                      <span className="h-1 w-1 rounded-full" style={{ background: accent2 }} aria-hidden="true" />
                      <span className="font-display text-sm font-bold uppercase tracking-[0.04em] text-text">{c.name}</span>
                      <span className="font-mono text-[0.625rem] text-muted">{c.toolCount}</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 xl:px-12">
        {/* ── Categories ──────────────────────────────────── */}
        <section className="py-14" aria-label="Browse by category">
          <SectionHeader icon={<LayoutGrid size={13} aria-hidden="true" />} eyebrow="Browse by layer" title="Find your category" href="/explore" linkLabel="All tools" />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, index) => {
              const palette = meta[c.slug];
              const accent = palette?.accent ?? c.accent;
              const accent2 = palette?.accent2 ?? accent;
              return (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:bg-surface-2 sm:p-5"
                    style={{ ["--accent" as string]: accent, ["--accent-2" as string]: accent2 }}
                  >
                    <span className="category-rule absolute inset-x-0 top-0" aria-hidden="true" />
                    <div className="flex items-start justify-between gap-3">
                      <span className="accent-tile h-11 w-11 rounded-md">
                        <CategoryIcon name={c.icon} size={19} />
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ background: accent2 }} aria-hidden="true" />
                        <span className="font-mono text-[0.625rem] text-muted">{String(index + 1).padStart(2, "0")}</span>
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold leading-tight tracking-tight text-text">{c.name}</h3>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <span className="label text-[0.625rem] text-muted">{c.toolCount} tools</span>
                      <ArrowUpRight
                        size={16}
                        aria-hidden="true"
                        className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        style={{ color: accent }}
                      />
                    </div>
                    <span
                      className="absolute inset-x-0 bottom-0 h-1 opacity-0 transition group-hover:opacity-100"
                      style={{ background: `linear-gradient(90deg, ${accent} 0 64%, ${accent2} 64% 100%)` }}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <ToolRail icon={<Star size={13} aria-hidden="true" />} eyebrow="Widely used" title="Popular tools" tools={popular} meta={meta} href="/explore" />

        {/* ── Build my stack ──────────────────────────────── */}
        <section className="py-12" aria-labelledby="build-heading">
          <SectionHeader icon={<Layers size={13} aria-hidden="true" />} eyebrow="From idea to stack" title="Build my stack" href="/stack-builder" linkLabel="Open Stack Builder" />
          <div className="panel relative overflow-hidden">
            <div className="rainbow-line" aria-hidden="true" />
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.85fr_1.35fr] lg:items-start">
              <div>
                <p className="label text-primary">Start with what you are building</p>
                <h3 id="build-heading" className="display-title mt-3 text-3xl text-text sm:text-4xl">
                  Pick a starting point.
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                  Each stack explains every layer, why the tool was chosen, the alternatives, and what to verify before you commit.
                </p>
                <Link href="/stack-builder" className="btn btn-primary mt-6">
                  Build my tech stack <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <p className="mt-4 text-xs text-muted">
                  {STACKS.length} app types / {stackLayers} layers covered
                </p>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {STACKS.map((s, i) => {
                  const color = STACK_COLORS[i % STACK_COLORS.length];
                  const Icon = STACK_ICONS[s.icon];
                  return (
                    <li key={s.id}>
                      <Link
                        href={`/stack-builder?type=${s.id}`}
                        className="group flex h-full items-center gap-3.5 rounded-md border border-line bg-surface-2 px-3.5 py-3.5 transition hover:border-line-strong hover:bg-surface"
                      >
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded border"
                          style={{
                            color,
                            background: `color-mix(in srgb, ${color} 10%, var(--surface))`,
                            borderColor: `color-mix(in srgb, ${color} 30%, var(--line))`,
                          }}
                          aria-hidden="true"
                        >
                          <Icon size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{s.name}</span>
                          <span className="label mt-0.5 block text-[0.625rem] text-muted">{s.layers.length} layers</span>
                        </span>
                        <ArrowUpRight
                          size={15}
                          aria-hidden="true"
                          className="shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-text"
                        />
                      </Link>
                    </li>
                  );
                })}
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
            <div className="rainbow-line" aria-hidden="true" />
          </div>
        </section>

        <div className="pb-10" />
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
  icon,
  eyebrow,
  title,
  tools,
  meta,
  href,
}: {
  icon?: ReactNode;
  eyebrow: string;
  title: string;
  tools: ToolCardData[];
  meta: ReturnType<typeof categoryMeta>;
  href: string;
}) {
  if (tools.length === 0) return null;
  return (
    <section className="py-12">
      <SectionHeader icon={icon} eyebrow={eyebrow} title={title} href={href} />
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
