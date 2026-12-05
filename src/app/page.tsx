import { ArrowRight, GitBranch, Gift, Layers, Radio, Search, Tag, Wallet } from "lucide-react";
import Link from "next/link";
import { CommunityPicks } from "@/components/community-picks";
import { FeatureIcon } from "@/components/feature-icon";
import { CategoryIcon } from "@/components/icons";
import { SectionHeader } from "@/components/section-header";
import { ToolCard, categoryMeta } from "@/components/tool-card";
import { FEATURE_GROUPS, featuresIn } from "@/data/features";
import { STACKS } from "@/data/stacks";
import { getAllTools, getCategories, type ToolCardData } from "@/lib/catalog";
import { RelativeTime } from "@/lib/use-now";
import { FREE_MODELS, PAID_MODELS, compactNumber, outboundHref } from "@/lib/utils";

export default async function HomePage() {
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  const meta = categoryMeta(categories);
  const bySlug = new Map(tools.map((t) => [t.slug, t]));

  const featured = tools.filter((t) => t.featured);
  const order = categories.map((c) => c.slug);
  const beginner = diverse(tools.filter((t) => t.beginnerFriendly && !t.featured), order, 8);
  const free = diverse(tools.filter((t) => FREE_MODELS.has(t.pricingModel)), order, 8);
  const openCore = diverse(tools.filter((t) => t.licenseType === "open_source" && PAID_MODELS.has(t.pricingModel)), order, 8);
  // Many tools share a seed timestamp, so ties go to the better-known project.
  const recent = [...tools].sort((a, b) => b.createdAt - a.createdAt || (b.repo?.stars ?? 0) - (a.repo?.stars ?? 0)).slice(0, 4);
  const releases = tools
    .filter((t) => t.repo?.latestRelease)
    .sort((a, b) => b.repo!.latestRelease!.publishedAt - a.repo!.latestRelease!.publishedAt)
    .slice(0, 6);

  const counts = {
    free: tools.filter((t) => FREE_MODELS.has(t.pricingModel)).length,
    paid: tools.filter((t) => PAID_MODELS.has(t.pricingModel)).length,
    oss: tools.filter((t) => t.licenseType === "open_source").length,
    repos: tools.filter((t) => t.repo).length,
    stars: tools.reduce((s, t) => s + (t.repo?.stars ?? 0), 0),
  };

  const stats = [
    { label: "Verified tools", value: String(tools.length) },
    { label: "Categories", value: String(categories.length) },
    { label: "Open source", value: String(counts.oss) },
    { label: "GitHub repos tracked", value: String(counts.repos) },
    { label: "Combined GitHub stars", value: compactNumber(counts.stars) },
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
              <span className="label rounded-full border border-line bg-surface px-3 py-1.5 text-text">Developer tool intelligence</span>
              <span className="label flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-text">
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
              Discover the tools, platforms and AI agents you need to build, launch and scale professional applications — with live open-source data and
              evidence-based intelligence to choose between them.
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
              Press <kbd className="label rounded border border-line bg-surface px-1.5 py-0.5 text-[0.625rem]">Ctrl K</kbd> anywhere to search tools and
              features.
            </p>
          </div>

          {/* Stack preview panel */}
          <Link
            href="/stack-builder?type=saas"
            className="block overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-lg)] transition hover:-translate-y-0.5"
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
                      <span className="h-2 w-2 rounded-sm" style={{ background: accent ?? "#8b6cff" }} aria-hidden="true" />
                      <span className="label text-[0.625rem] text-muted">{layer.role}</span>
                    </span>
                    <span className="font-display text-base font-bold">{tool?.name.replace(/ \(.*\)/, "") ?? layer.tool}</span>
                  </li>
                );
              })}
            </ul>
            <div className="flex h-12 items-center justify-between bg-text px-5 text-ink">
              <span className="label text-[0.625rem]">Recommended · SaaS</span>
              <span className="label text-[0.625rem]">View stack →</span>
            </div>
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 xl:px-12">
        {/* ── Stats ───────────────────────────────────────── */}
        <ul className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-5" aria-label="Catalog statistics">
          {stats.map((s) => (
            <li key={s.label} className="bg-surface px-5 py-5">
              <span className="label block text-[0.625rem] text-muted">{s.label}</span>
              <span className="mt-1 block font-display text-3xl font-bold">{s.value}</span>
            </li>
          ))}
        </ul>

        {/* ── Free / Paid / Open source ───────────────────── */}
        <section className="py-14" aria-label="Browse by pricing and license">
          <SectionHeader index="01" eyebrow="Find tools your way" title="Free, paid or open source" />
          <ul className="grid gap-4 md:grid-cols-3">
            <WayCard href="/explore?view=free" icon={<Gift size={20} aria-hidden="true" />} title="Free Tools" count={counts.free} blurb="No paid plan needed — frameworks, libraries and services that cost $0 to use." />
            <WayCard href="/explore?view=paid" icon={<Wallet size={20} aria-hidden="true" />} title="Paid Tools" count={counts.paid} blurb="Services that sell plans or usage, many with a free tier or trial to start." />
            <WayCard href="/open-source" icon={<GitBranch size={20} aria-hidden="true" />} title="Open Source" count={counts.oss} blurb="OSI-licensed projects with live GitHub stars, activity, releases and health." />
          </ul>
        </section>

        {/* ── Categories ──────────────────────────────────── */}
        <section className="py-10" aria-labelledby="cat-heading">
          <SectionHeader index="02" eyebrow="Browse by layer" title="Every layer of your stack" href="/explore" linkLabel="All tools" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" id="cat-heading">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="panel group flex h-full flex-col gap-3.5 p-5 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-md)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg text-[#0b0b10]" style={{ background: c.accent }}>
                      <CategoryIcon name={c.icon} />
                    </span>
                    <span className="label text-muted">{c.toolCount} tools</span>
                  </div>
                  <h3 className="font-display text-xl font-bold">{c.name}</h3>
                  <p className="text-sm leading-relaxed text-muted">{c.description}</p>
                  <span className="label mt-auto flex items-center gap-1.5 text-text">
                    Explore <ArrowRight size={13} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Intelligence ────────────────────────────────── */}
        <section className="py-14" aria-label="Intelligence tools">
          <SectionHeader index="03" eyebrow="Intelligence" title="Choose, combine and maintain with evidence" href="/intelligence" linkLabel="All 20 tools" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {FEATURE_GROUPS.map((g) => (
              <div key={g.id} className="panel p-5">
                <p className="font-display text-lg font-bold">{g.title}</p>
                <p className="mt-1 text-sm text-muted">{g.blurb}</p>
                <ul className="mt-4 space-y-1">
                  {featuresIn(g.id).map((f) => (
                    <li key={f.href}>
                      <Link href={f.href} className="-mx-2 flex items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-surface-2">
                        <FeatureIcon name={f.icon} size={16} className="shrink-0 text-muted" />
                        {f.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <ToolRail index="04" eyebrow="Editor's picks" title="Popular tools" tools={featured} meta={meta} href="/explore" />
        <CommunityPicks categories={meta} />
        <ToolRail index="05" eyebrow="Start here" title="Recommended for beginners" tools={beginner} meta={meta} href="/explore?traits=beginner" />
        <ToolRail index="06" eyebrow="$0 to use" title="Free developer tools" tools={free} meta={meta} href="/explore?view=free" />
        <ToolRail index="07" eyebrow="Read the source" title="Open source with hosted plans" tools={openCore} meta={meta} href="/explore?view=paid&oss=1" />

        {/* ── Releases ────────────────────────────────────── */}
        {releases.length ? (
          <section className="py-10" aria-label="Latest releases">
            <SectionHeader index="08" eyebrow="Live from GitHub" title="Latest releases" href="/releases" linkLabel="Release feed" />
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {releases.map((t) => (
                <li key={t.slug} className="panel flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <Link href={`/tools/${t.slug}`} className="block truncate font-semibold hover:underline">
                      {t.name}
                    </Link>
                    <a href={outboundHref(t.repo!.latestRelease!.url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 truncate font-mono text-xs text-muted hover:text-text">
                      <Tag size={11} aria-hidden="true" /> {t.repo!.latestRelease!.tag}
                    </a>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
                    <Radio size={12} aria-hidden="true" /> <RelativeTime ms={t.repo!.latestRelease!.publishedAt} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <ToolRail index="09" eyebrow="Fresh in the index" title="Recently added" tools={recent} meta={meta} href="/explore?sort=recent" />

        {/* ── Stack builder CTA ────────────────────────────── */}
        <section className="py-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-text p-8 text-ink sm:p-10 lg:flex-row lg:items-center">
            <div>
              <p className="label opacity-70">Not sure where to start?</p>
              <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Build my tech stack</h2>
              <p className="mt-3 max-w-xl opacity-80">
                Pick what you&apos;re building — SaaS, e-commerce, an AI chatbot, a mobile app — and your requirements. The Stack Architect recommends a tool for
                every layer, then hands off to costs, compatibility and a starter blueprint.
              </p>
            </div>
            <Link href="/stack-builder" className="btn h-[52px] bg-ink px-6 text-text hover:opacity-90">
              Start building <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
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

function WayCard({ href, icon, title, count, blurb }: { href: string; icon: React.ReactNode; title: string; count: number; blurb: string }) {
  return (
    <li>
      <Link href={href} className="panel group flex h-full flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-md)]">
        <span className="flex items-center justify-between">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface-2">{icon}</span>
          <span className="font-display text-3xl font-bold">{count}</span>
        </span>
        <span>
          <span className="block font-display text-xl font-bold">{title}</span>
          <span className="mt-1 block text-sm leading-relaxed text-muted">{blurb}</span>
        </span>
        <span className="label mt-auto flex items-center gap-1.5 text-[0.625rem]">
          Browse <ArrowRight size={12} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
        </span>
      </Link>
    </li>
  );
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
