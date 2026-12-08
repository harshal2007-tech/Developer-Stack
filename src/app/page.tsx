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

const STACK_COLORS = ["#1d4ed8", "#0f766e", "#be123c", "#c2410c", "#0f766e", "#7e22ce", "#334155"];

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
  const previewLayers = saas.layers.filter((l) => l.role !== "Database").slice(0, 6);
  const stackLayers = STACKS.reduce((sum, s) => sum + s.layers.length, 0);
  const openSource = tools.filter((t) => t.licenseType === "open_source").length;

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="hero-stage relative overflow-hidden border-b border-line">
        <div className="relative mx-auto max-w-[1440px] px-4 pb-14 pt-12 sm:px-8 lg:pb-20 lg:pt-16 xl:px-12">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_460px]">
            <div>
              <p className="label flex items-center gap-2 text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                Independent index
                <span className="hidden text-line-strong sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="hidden sm:inline">
                  {tools.length} tools, {categories.length} categories
                </span>
              </p>

              <h1 className="display-title mt-6 text-[2.5rem] min-[380px]:text-[3rem] sm:text-[4.6rem] xl:text-[5.6rem]">
                Use smarter{" "}
                <br />
                Build <span className="relative inline-block text-primary">
                  better
                  <svg
                    viewBox="0 0 200 12"
                    fill="none"
                    aria-hidden="true"
                    preserveAspectRatio="none"
                    className="absolute -bottom-1.5 left-0 h-2 w-full text-primary opacity-60 sm:-bottom-2.5 sm:h-3"
                  >
                    <path d="M2 8c30-5 60-5 96-2s62 4 100-3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </span>
                .
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
                Every tool is checked against official pricing, license and live GitHub activity. Compare the options, then build a stack you can explain.
              </p>

              <form
                action="/explore"
                role="search"
                className="mt-7 flex max-w-2xl items-center gap-2 rounded-xl border border-line-strong bg-surface p-1.5 pl-4 shadow-[var(--shadow-sm)] transition focus-within:border-primary focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--primary)_12%,transparent)]"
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
                <button type="submit" className="btn btn-primary h-11 px-4" aria-label="Search tools">
                  <Search size={16} aria-hidden="true" className="sm:hidden" />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </form>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link href="/explore" className="btn btn-outline h-11">
                  Explore the index <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/stack-builder" className="btn btn-primary h-11">
                  <Layers size={16} aria-hidden="true" /> Build my stack
                </Link>
              </div>

              <dl className="mt-10 grid max-w-xl grid-cols-3 border-y border-line">
                {[
                  { label: "Tools verified", value: tools.length },
                  { label: "Categories", value: categories.length },
                  { label: "Open source", value: openSource },
                ].map((stat) => (
                  <div key={stat.label} className="border-r border-line px-4 py-3.5 first:pl-0 last:border-r-0">
                    <dd className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{stat.value}</dd>
                    <dt className="label mt-1 text-[0.625rem] text-muted">{stat.label}</dt>
                  </div>
                ))}
              </dl>

              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
                {["Official pricing pages", "Checked licenses", "Weekly GitHub refresh"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check size={14} className="text-signal" strokeWidth={2.5} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended stack — a crisp data sheet with one offset backing card. */}
            <div className="mx-auto w-full max-w-[460px] lg:mr-0">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-4 top-3 h-full rotate-[1.4deg] rounded-[16px] border border-line bg-surface-2"
                />
                <Link
                  href="/stack-builder?type=saas"
                  className="group relative block overflow-hidden rounded-[16px] border border-line bg-surface shadow-[var(--shadow-lg)] transition duration-200 hover:-translate-y-1"
                  aria-label="View the recommended SaaS stack"
                >
                  <div className="flex h-12 items-center justify-between gap-2 border-b border-line bg-surface-2 px-4">
                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                      <span className="label text-[0.625rem] text-muted">recommended-stack</span>
                    </span>
                    <span className="chip bg-surface text-[0.625rem]">SaaS</span>
                  </div>
                  <ul>
                    {previewLayers.map((layer, index) => {
                      const tool = bySlug.get(layer.tool);
                      const accent = meta[tool?.categories[0] ?? ""]?.accent ?? STACK_COLORS[index % STACK_COLORS.length];
                      return (
                        <li
                          key={layer.role}
                          className="flex min-h-[54px] items-center gap-3 border-b border-line px-4 py-2 last:border-0 sm:px-5"
                        >
                          <ToolLogo
                            name={tool?.name.replace(/ \(.*\)/, "") ?? layer.tool}
                            logoUrl={tool?.logoUrl ?? null}
                            accent={accent}
                            size={26}
                            className="rounded-md"
                          />
                          <span className="label min-w-0 flex-1 truncate text-[0.625rem] text-muted">{layer.role}</span>
                          <span className="max-w-[48%] truncate text-right font-display text-sm font-semibold">
                            {tool?.name.replace(/ \(.*\)/, "") ?? layer.tool}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="flex h-11 items-center justify-between border-t border-line bg-surface-2 px-4 sm:px-5">
                    <span className="label text-[0.625rem] text-muted">Every layer explained</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      Open stack <ArrowRight size={13} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </div>
              <p className="mt-5 text-center text-xs text-muted">A real starting stack, with the reasoning and alternatives for each pick.</p>
            </div>
          </div>
        </div>

        {/* Category ticker */}
        <div className="marquee relative border-t border-line bg-surface py-3">
          <div className="marquee-track" aria-hidden="true">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {categories.map((c) => {
                  const { accent } = meta[c.slug] ?? { accent: c.accent };
                  return (
                    <span key={`${copy}-${c.slug}`} className="flex items-center gap-2.5 px-5">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
                      <span className="text-sm font-medium text-text">{c.name}</span>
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
          <SectionHeader
            icon={<LayoutGrid size={13} aria-hidden="true" />}
            eyebrow="The catalogue"
            title="Browse by category"
            href="/explore"
            linkLabel="All tools"
          />
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((c) => {
              const palette = meta[c.slug];
              const accent = palette?.accent ?? c.accent;
              const accent2 = palette?.accent2 ?? accent;
              return (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="category-card group h-full p-4"
                    style={{ ["--accent" as string]: accent, ["--accent-2" as string]: accent2 }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="category-tile h-9 w-9">
                        <CategoryIcon name={c.icon} size={17} />
                      </span>
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-line text-muted transition group-hover:border-primary group-hover:text-primary"
                        aria-hidden="true"
                      >
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold leading-tight tracking-tight text-text">{c.name}</h3>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent2 }} aria-hidden="true" />
                      {c.toolCount} tools
                    </p>
                  </Link>
                </li>
              );
            })}
            <li className="col-span-2 lg:col-span-3 xl:col-span-2">
              <Link
                href="/explore"
                className="group flex h-full flex-col justify-between gap-6 rounded-[14px] bg-cta p-5 text-cta-ink shadow-[var(--shadow-sm)] transition hover:-translate-y-0.5 hover:bg-[color-mix(in_srgb,var(--cta)_92%,#000)] sm:flex-row sm:items-center"
              >
                <div>
                  <p className="label text-cta-ink/60">The full index</p>
                  <p className="mt-2 font-display text-xl font-semibold tracking-tight">Search all {tools.length} tools</p>
                  <p className="mt-1 text-sm text-cta-ink/70">Filter by price, license and how you run them.</p>
                </div>
                <span className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-cta-ink px-4 text-sm font-semibold text-cta">
                  Open Explore
                  <ArrowRight size={15} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          </ul>
        </section>

        <ToolRail icon={<Star size={13} aria-hidden="true" />} eyebrow="Widely used" title="Popular tools" tools={popular} meta={meta} href="/explore" />

        {/* ── Build my stack ──────────────────────────────── */}
        <section className="py-14" aria-labelledby="build-heading">
          <SectionHeader
            icon={<Layers size={13} aria-hidden="true" />}
            eyebrow="From idea to stack"
            title="Build my stack"
            href="/stack-builder"
            linkLabel="Open Stack Builder"
          />
          <div className="panel overflow-hidden">
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.9fr_1.3fr] lg:items-start lg:gap-12">
              <div>
                <p className="label text-primary">Start with what you are building</p>
                <h3 id="build-heading" className="display-title mt-3 text-3xl sm:text-4xl">
                  Pick a starting point.
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                  Each stack explains every layer, why the tool was chosen, which alternatives exist, and what to check before you commit.
                </p>
                <Link href="/stack-builder" className="btn btn-primary mt-6">
                  Build my tech stack <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <p className="mt-4 text-xs text-muted">
                  {STACKS.length} app types · {stackLayers} layers covered
                </p>
              </div>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {STACKS.map((s, i) => {
                  const color = STACK_COLORS[i % STACK_COLORS.length];
                  const Icon = STACK_ICONS[s.icon];
                  return (
                    <li key={s.id}>
                      <Link
                        href={`/stack-builder?type=${s.id}`}
                        className="group flex h-full items-center gap-3.5 rounded-xl border border-line bg-surface px-3.5 py-3 transition hover:border-line-strong hover:bg-surface-2"
                      >
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                          style={{ background: color }}
                          aria-hidden="true"
                        >
                          <Icon size={17} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{s.name}</span>
                          <span className="label mt-0.5 block text-[0.625rem] text-muted">{s.layers.length} layers</span>
                        </span>
                        <ArrowUpRight size={15} aria-hidden="true" className="shrink-0 text-muted transition group-hover:text-text" />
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
    <section className="py-14">
      <SectionHeader icon={icon} eyebrow={eyebrow} title={title} href={href} />
      <ul className="-mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {tools.map((tool) => (
          <li key={tool.id} className="w-[286px] shrink-0 snap-start sm:w-auto">
            <ToolCard tool={tool} categories={meta} />
          </li>
        ))}
      </ul>
    </section>
  );
}
