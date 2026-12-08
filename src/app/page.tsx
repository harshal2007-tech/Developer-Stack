import { ArrowRight, ArrowUpRight, Bot, Briefcase, Boxes, Calculator, Check, Code2, Database, Hammer, Layers, LayoutDashboard, LayoutGrid, Route, Search, ShoppingCart, Smartphone, Star, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CircleStamp, Starburst, Squiggle } from "@/components/decor";
import { CategoryIcon } from "@/components/icons";
import { SectionHeader } from "@/components/section-header";
import { Box3D, ThreeDBox } from "@/components/box-3d";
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
      <section className="hero-stage relative overflow-hidden border-b-2 border-text/10">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 select-none font-poster text-[26vw] font-normal uppercase leading-none tracking-[-0.02em] text-transparent opacity-[0.05]"
          style={{ WebkitTextStroke: "2px var(--text)" }}
        >
          Stack
        </span>
        <Starburst size={54} className="pointer-events-none absolute left-[43%] top-12 hidden rotate-12 text-[var(--pop-orange)] xl:block" />
        <Starburst size={30} className="pointer-events-none absolute right-8 top-40 hidden -rotate-6 text-[var(--pop-violet)] xl:block" />

        <div className="relative mx-auto max-w-[1440px] px-4 pb-16 pt-12 sm:px-8 lg:pb-20 lg:pt-16 xl:px-12">
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_450px]">
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <span className="sticker -rotate-1 px-3.5 py-1.5">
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

              <Box3D className="mt-7 block w-full p-0 overflow-visible">
                <h1 className="display-title text-[3.1rem] leading-[0.98] tracking-[-0.02em] min-[380px]:text-[3.5rem] sm:text-[5.6rem] sm:leading-[0.94] xl:text-[7rem]">
                  Use smarter{" "}
                  <br />
                  Build{" "}
                  <span className="relative inline-block">
                    <span className="text-primary">better</span>
                    <Squiggle className="absolute -bottom-2 left-0 h-2.5 w-full text-primary sm:-bottom-3 sm:h-3.5" />
                  </span>
                </h1>
              </Box3D>

              <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">
                Every tool is checked against official pricing, licenses and live GitHub data. Compare the options, then build a stack you can
                defend.
              </p>

              <form
                action="/explore"
                role="search"
                className="mt-8 flex max-w-2xl items-center gap-2 rounded-md border-2 border-text bg-surface p-1.5 pl-5 shadow-[5px_5px_0_var(--text)] transition focus-within:-translate-y-0.5 focus-within:shadow-[6px_6px_0_var(--primary)]"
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

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <Link href="/explore" className="btn btn-outline h-11 w-full justify-center px-5 sm:w-auto">
                  Explore the index <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/stack-builder" className="btn btn-primary h-11 w-full justify-center px-5 sm:w-auto">
                  <Layers size={16} aria-hidden="true" /> Build my stack
                </Link>
              </div>

              <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-3">
                {[
                  { label: "Verified tools", value: tools.length, bg: "var(--lime)", tilt: "-rotate-1" },
                  { label: "Categories", value: categories.length, bg: "var(--pop-pink)", tilt: "rotate-1" },
                  { label: "Open source", value: openSource, bg: "var(--pop-sky)", tilt: "-rotate-[0.5deg]" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`squish ${stat.tilt} rounded-md border-2 border-text px-4 py-3 shadow-[4px_4px_0_var(--text)]`}
                    style={{ background: stat.bg }}
                  >
                    <dt className="label text-[0.5625rem] text-[#2b241a] sm:text-[0.625rem]">{stat.label}</dt>
                    <dd className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#14110d]">{stat.value}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
                {["Official pricing and licenses", "Live GitHub activity", "Sources linked on every tool"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-signal text-surface" aria-hidden="true">
                      <Check size={10} strokeWidth={3} />
                    </span>{" "}
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Stack preview — a tilted stack of printed cards. */}
            <div className="mx-auto w-full max-w-[440px] lg:mr-0 xl:max-w-[450px]">
              <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-x-6 top-7 h-full rotate-[2.5deg] rounded-md border-2 border-text bg-[var(--pop-yellow)] shadow-[6px_6px_0_var(--text)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-3 top-3.5 h-full -rotate-[1.8deg] rounded-md border-2 border-text bg-[var(--pop-pink)] shadow-[6px_6px_0_var(--text)]"
              />
              <span className="floaty absolute -left-3 -top-5 z-20 rounded-sm border-2 border-text bg-[var(--lime)] px-3.5 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.12em] text-[#14110d] shadow-[3px_3px_0_var(--text)] sm:-left-5">
                {tools.length}+ verified
              </span>

              <Link
                href="/stack-builder?type=saas"
                className="group relative block overflow-hidden rounded-md border-2 border-text bg-surface shadow-[9px_9px_0_var(--text)] transition duration-300 hover:-translate-y-1.5 hover:-rotate-[1.2deg] hover:shadow-[12px_12px_0_var(--text)]"
                aria-label="View the recommended SaaS stack"
              >
                <div className="flex h-12 items-center justify-between gap-2 border-b-2 border-text bg-text px-4 text-surface">
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full border border-black/30 bg-[var(--pop-pink)]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-black/30 bg-[var(--pop-yellow)]" />
                    <span className="h-2.5 w-2.5 rounded-full border border-black/30 bg-[var(--pop-sky)]" />
                  </span>
                  <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-[#cfc6b3]">stack.recommend / saas</span>
                  <span className="label inline-flex items-center gap-1.5 text-[0.625rem] text-[var(--lime)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> Live
                  </span>
                </div>
                <ul>
                  {previewLayers.map((layer, index) => {
                    const tool = bySlug.get(layer.tool);
                    const accent = meta[tool?.categories[0] ?? ""]?.accent ?? STACK_COLORS[index % STACK_COLORS.length];
                    return (
                      <li
                        key={layer.role}
                        className="flex min-h-[56px] items-center gap-3 border-b border-line px-4 py-2 last:border-0 sm:px-5"
                      >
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
                <div className="flex h-12 items-center justify-between border-t-2 border-text bg-[var(--lime)] px-4 sm:px-5">
                  <span className="label text-[0.625rem] text-[#14110d]">Recommended / SaaS</span>
                  <span className="label inline-flex items-center gap-1 text-[0.625rem] text-[#14110d]">
                    View stack <ArrowRight size={12} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>

              <CircleStamp
                id="hero-stamp"
                text="400+ VERIFIED TOOLS · INDEPENDENT INDEX · "
                label="Build better"
                size={92}
                className="absolute -right-3 -top-14 z-20 rounded-full border-2 border-text bg-surface text-text shadow-[4px_4px_0_var(--text)] sm:-right-5"
              />
              </div>
              <p className="mt-10 text-center text-[0.6875rem] text-muted">A real starting stack — every layer explained.</p>
            </div>
          </div>
        </div>

        {/* Category ticker */}
        <div className="marquee relative border-t-2 border-text bg-text py-3.5">
          <div className="marquee-track" aria-hidden="true">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {categories.map((c) => {
                  const { accent, accent2 } = meta[c.slug] ?? { accent: c.accent, accent2: c.accent };
                  return (
                    <span key={`${copy}-${c.slug}`} className="flex items-center gap-2.5 px-5">
                      <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
                      <span className="h-1 w-1 rounded-full" style={{ background: accent2 }} aria-hidden="true" />
                      <span className="font-display text-sm font-bold uppercase tracking-[0.04em] text-[#faf6ee]">{c.name}</span>
                      <span className="font-mono text-[0.625rem] text-[#a79f8d]">{c.toolCount}</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3D boxes: enter via the architect, the build, the workflow, the
           intelligence, or by layer. Each box is the headline you tap. ── */}
      <section className="border-b-2 border-text bg-surface py-14" aria-label="Enter the stack">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 xl:px-12">
          <SectionHeader icon={<Boxes size={13} aria-hidden="true" />} eyebrow="Enter the stack" title="Where the stack takes you" />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Stack Architecture",
                href: "/stack-builder",
                description: "Answer a few questions about your project and get a layer-by-layer stack with reasons and alternatives.",
                accent: "#ff5a1f",
                icon: <Layers size={20} aria-hidden="true" />,
              },
              {
                title: "Build",
                href: "/blueprint",
                description: "Turn a chosen stack into a starter build: setup commands, environment variables, folder layout and a README.",
                accent: "#c2410c",
                icon: <Hammer size={20} aria-hidden="true" />,
              },
              {
                title: "Workflow",
                href: "/workflows",
                description: "Step-by-step build sequences with the tools, order of work, docs, security checks and deployment steps.",
                accent: "#7b5cff",
                icon: <Route size={20} aria-hidden="true" />,
              },
              {
                title: "Intelligence",
                href: "/intelligence",
                description: "Compare, price, check and maintain your choices before you commit to a stack.",
                accent: "#00978D",
                icon: <Calculator size={20} aria-hidden="true" />,
              },
              {
                title: "Frontend",
                href: "/category/frontend",
                description: "Frameworks, UI kits, styling systems and design tools for the part users see.",
                accent: "#1C4286",
                icon: <Code2 size={20} aria-hidden="true" />,
              },
              {
                title: "Backend",
                href: "/category/backend",
                description: "Backend-as-a-service, app hosting and server platforms for the part users never see.",
                accent: "#1A7444",
                icon: <Database size={20} aria-hidden="true" />,
              },
            ].map((box) => (
              <li key={box.title} className="h-full">
                <ThreeDBox
                  href={box.href}
                  title={box.title}
                  description={box.description}
                  accent={box.accent}
                  icon={box.icon}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Full-bleed poster strip: the promise of the index, repeated like a
          construction hoarding. Pure type, no decoration. */}
      <div className="relative z-10 overflow-hidden border-y-2 border-text bg-[var(--lime)] py-2.5" aria-hidden="true">
        <div className="marquee">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {["Official pricing", "No sponsors", "Live GitHub data", "Licences decoded", "Sources linked", "Independent index"].map(
                  (word, i) => (
                    <span key={`${copy}-${word}`} className="flex items-center gap-4 px-4">
                      <span className="font-poster text-lg uppercase leading-none tracking-wide text-[#14110d] sm:text-xl">{word}</span>
                      <span className="h-2.5 w-2.5 rotate-45 bg-[#14110d]" style={{ opacity: 1 - i * 0.06 }} />
                    </span>
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 xl:px-12">
        {/* ── Categories ──────────────────────────────────── */}
        <section className="py-14" aria-label="Browse by category">
          <SectionHeader icon={<LayoutGrid size={13} aria-hidden="true" />} eyebrow="Browse by layer" title="Find your category" href="/explore" linkLabel="All tools" />
          <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((c, index) => {
              const palette = meta[c.slug];
              const accent = palette?.accent ?? c.accent;
              const accent2 = palette?.accent2 ?? accent;
              return (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="category-card group relative flex h-full flex-col"
                    style={{ ["--accent" as string]: accent, ["--accent-2" as string]: accent2 }}
                  >
                    <div className="flex items-center justify-between gap-3 border-b-2 border-text bg-surface px-4 py-3">
                      <span className="category-tile h-9 w-9">
                        <CategoryIcon name={c.icon} size={17} />
                      </span>
                      <span className="flex items-center gap-2.5">
                        <span className="h-2 w-2 rotate-45" style={{ background: accent2 }} aria-hidden="true" />
                        <span className="category-index text-2xl leading-none">{String(index + 1).padStart(2, "0")}</span>
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-xl font-bold leading-tight tracking-tight text-text">{c.name}</h3>
                      {c.description ? (
                        <p className="mt-2 text-[0.8125rem] leading-relaxed text-[color-mix(in_srgb,var(--text)_78%,var(--accent))]">
                          {c.description}
                        </p>
                      ) : null}
                      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                        <span className="label text-[0.625rem] text-text">{c.toolCount} tools</span>
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-text bg-[#fffdf6] text-text transition duration-200 group-hover:rotate-45 group-hover:bg-[var(--lime)]"
                          aria-hidden="true"
                        >
                          <ArrowUpRight size={15} />
                        </span>
                      </div>
                    </div>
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
            <div className="spectrum-line" aria-hidden="true" />
            <Starburst size={120} className="pointer-events-none absolute -right-8 -top-8 rotate-12 text-[var(--pop-yellow)] opacity-70" />
            <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.85fr_1.35fr] lg:items-start">
              <div>
                <p className="label text-primary">Start with what you are building</p>
                <h3 id="build-heading" className="display-title mt-3 text-3xl text-text sm:text-4xl">
                  Pick a starting{" "}
                  <span className="serif-accent text-primary">point</span>.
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
                        className="group flex h-full items-center gap-3.5 rounded-md border-2 border-line bg-surface px-3.5 py-3.5 shadow-[2px_2px_0_var(--line)] transition hover:-translate-y-0.5 hover:rotate-[0.4deg] hover:border-text hover:shadow-[4px_4px_0_var(--text)]"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 transition group-hover:-rotate-6"
                          style={{
                            color: "#fffdf6",
                            background: color,
                            borderColor: `color-mix(in srgb, ${color} 55%, #14110d)`,
                            boxShadow: `2px 2px 0 color-mix(in srgb, ${color} 35%, transparent)`,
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
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t-2 border-line bg-surface-2 px-6 py-4 text-xs text-muted">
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
