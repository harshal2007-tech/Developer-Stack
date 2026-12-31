import {
  Archive,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Check,
  CircleDot,
  Columns3,
  GitBranch,
  GitFork,
  Minus,
  ShieldCheck,
  Shuffle,
  Star,
  Tag,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BookmarkButton } from "@/components/bookmark-button";
import { JsonLd } from "@/components/json-ld";
import { ShareButton } from "@/components/share-button";
import { ToolCard, categoryMeta } from "@/components/tool-card";
import { ToolLogo } from "@/components/tool-logo";
import { getCategories, getSlugs, getTool, type ToolDetail } from "@/lib/catalog";
import { HEALTH_HELP, HEALTH_LABEL, HEALTH_TONE, repoHealth } from "@/lib/intel/health";
import { breadcrumbJsonLd, socialMetadata } from "@/lib/seo";
import { TrustBadge } from "@/lib/trust";
import { RelativeTime } from "@/lib/use-now";
import {
  FREE_TO_START,
  HOSTING_LABEL,
  KIND_LABEL,
  LICENSE_TYPE_HELP,
  PRICING_MODEL_HELP,
  PRICING_MODEL_LABEL,
  SITE,
  cn,
  compactNumber,
  displayHost,
  formatDay,
  licenseLabel,
  outboundHref,
} from "@/lib/utils";

export async function generateStaticParams() {
  const { tools } = await getSlugs();
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getTool(slug);
  if (!tool) return { title: "Tool not found" };
  const title = `${tool.name} — ${tool.tagline}`;
  return socialMetadata({
    title,
    description: tool.description.slice(0, 300),
    alternates: { canonical: `/tools/${slug}` },
    openGraph: { title, description: tool.tagline, url: `/tools/${slug}`, type: "article" },
  });
}

const HOSTING_STEP: Record<string, string> = {
  managed: "It runs as a hosted service: you sign up on the website, so there is nothing to install or operate.",
  self_hosted: "You run it on your own server or container, so plan for updates, backups and monitoring.",
  both: "Use the vendor's hosted cloud to start quickly, or self-host it later if you need full control.",
  local: "You install it on your own computer and run it there.",
  library: "You add it to your project as a dependency with your package manager.",
};

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const { slug } = await params;
  const [tool, categories] = await Promise.all([getTool(slug), getCategories()]);
  if (!tool) notFound();

  const meta = categoryMeta(categories);
  const primary = tool.categoryDetails[0];
  const accent = meta[primary?.slug ?? ""]?.accent ?? primary?.accent ?? "#94A3B8";
  const accent2 = meta[primary?.slug ?? ""]?.accent2 ?? accent;
  const license = tool.license ?? licenseLabel(tool.licenseType, tool.kind);
  const freeToStart = FREE_TO_START.has(tool.pricingModel);

  // Describe the official product without inventing ratings or pricing.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.description,
    applicationCategory: "DeveloperApplication",
    url: tool.officialUrl,
    offers: tool.pricingModel === "free_forever" ? { "@type": "Offer", price: "0", priceCurrency: "USD" } : undefined,
    isAccessibleForFree: freeToStart,
    license: tool.licenseType === "open_source" && tool.license ? tool.license : undefined,
    mainEntityOfPage: `${SITE.url}/tools/${tool.slug}`,
  };
  const breadcrumb = breadcrumbJsonLd([
    { name: "Tools", path: "/explore" },
    ...(tool.categoryDetails[0] ? [{ name: tool.categoryDetails[0].name, path: `/category/${tool.categoryDetails[0].slug}` }] : []),
    { name: tool.name, path: `/tools/${tool.slug}` },
  ]);

  const facts: { label: string; value: ReactNode }[] = [
    {
      label: "Category",
      value: (
        <span className="flex flex-wrap gap-x-2">
          {tool.categoryDetails.map((c, i) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="underline-offset-2 hover:underline">
              {c.name}
              {i < tool.categoryDetails.length - 1 ? "," : ""}
            </Link>
          ))}
        </span>
      ),
    },
    {
      label: "Pricing",
      value: (
        <>
          {PRICING_MODEL_LABEL[tool.pricingModel]}
          <span className="mt-0.5 block text-xs font-normal text-paper-muted">{tool.pricingNote ?? PRICING_MODEL_HELP[tool.pricingModel]}</span>
        </>
      ),
    },
    {
      label: "License",
      value: (
        <>
          {license}
          <span className="mt-0.5 block text-xs font-normal text-paper-muted">{tool.licenseNote ?? LICENSE_TYPE_HELP[tool.licenseType]}</span>
        </>
      ),
    },
    ...(tool.kind ? [{ label: "Type", value: KIND_LABEL[tool.kind] }] : []),
    ...(tool.hosting ? [{ label: "How you run it", value: HOSTING_LABEL[tool.hosting] }] : []),
    { label: "Beginner friendly", value: tool.beginnerFriendly ? "Yes" : "Not especially" },
    { label: "Best for", value: tool.bestFor },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />

      <section
        className="relative border-b border-line"
        style={{ ["--accent" as string]: accent, ["--accent-2" as string]: accent2 }}
      >
        <div className="category-rule absolute inset-x-0 top-0" aria-hidden="true" />
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-12 sm:px-8 lg:flex-row lg:items-center xl:px-12">
          <ToolLogo name={tool.name} logoUrl={tool.logoUrl} accent={accent} size={96} className="rounded-lg" />
          <div className="flex-1">
            <nav aria-label="Breadcrumb" className="label text-muted">
              <Link href="/explore" className="hover:underline">Tools</Link> /{" "}
              {primary ? (
                <Link href={`/category/${primary.slug}`} className="hover:underline">
                  {primary.name}
                </Link>
              ) : null}{" "}
              / <span>{tool.name}</span>
            </nav>
            <h1 className="mt-2 break-words font-display text-[2.35rem] font-bold leading-[0.98] tracking-tight sm:text-6xl">{tool.name}</h1>
            <span className="category-rule mt-4 block h-1 w-28" aria-hidden="true" />
            <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">{tool.tagline}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Pricing, license and type">
              <HeroChip>{PRICING_MODEL_LABEL[tool.pricingModel]}</HeroChip>
              <HeroChip>{license}</HeroChip>
              {tool.kind ? <HeroChip>{KIND_LABEL[tool.kind]}</HeroChip> : null}
              {tool.repo ? (
                <HeroChip>
                  <Star size={12} aria-hidden="true" /> {compactNumber(tool.repo.stars)} stars
                </HeroChip>
              ) : null}
            </ul>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-72">
            <a
              href={outboundHref(tool.officialUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary h-[52px]"
              data-testid="visit-official"
            >
              Visit official website <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <p className="text-center text-xs text-muted">Opens {displayHost(tool.officialUrl)} in a new tab</p>
            <div className="grid grid-cols-2 gap-3">
              <Link href={`/compare?tools=${tool.slug}`} className="btn btn-ghost px-2">
                <Columns3 size={15} aria-hidden="true" /> Compare
              </Link>
              <Link href={`/alternatives?tool=${tool.slug}`} className="btn btn-ghost px-2">
                <Shuffle size={15} aria-hidden="true" /> Similar
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <BookmarkButton
                slug={tool.slug}
                name={tool.name}
                variant="full"
                className="h-10 px-2 text-[0.6875rem]"
              />
              <ShareButton
                title={tool.name}
                path={`/tools/${tool.slug}`}
                className="h-10 px-2 text-[0.6875rem]"
              />
            </div>
          </div>
        </div>
      </section>

      {tool.statusNote || tool.repoDetail?.archived ? (
        <div className="border-b note-bad" role="note">
          <p className="mx-auto flex max-w-[1440px] items-start gap-3 px-4 py-4 text-sm sm:px-8 xl:px-12">
            <Archive size={18} className="mt-px shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Status notice: </strong>
              {tool.statusNote ?? "This repository is archived on GitHub and no longer accepts changes."}
            </span>
          </p>
        </div>
      ) : null}

      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_360px] xl:px-12">
        <div className="min-w-0 space-y-12">
          <section>
            <p className="label text-terminal">[ Overview ]</p>
            <p className="mt-4 text-lg leading-relaxed text-muted">{tool.description}</p>
          </section>

          <BeginnerGuide tool={tool} />

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <ListBlock eyebrow="[ Features ]" title="Main features" items={tool.features} color="var(--terminal)" />
            <ListBlock eyebrow="[ Use cases ]" title="What it's used for" items={tool.useCases} color="var(--ring)" />
            <ListBlock eyebrow="[ + ]" title="Advantages" items={tool.pros} color="var(--terminal)" icon="check" />
            <ListBlock eyebrow="[ − ]" title="Limitations" items={tool.cons} color="var(--coral)" icon="minus" />
          </div>

          {tool.repoDetail ? <RepositorySection repo={tool.repoDetail} /> : null}

          <section aria-labelledby="alt-heading">
            <p className="label text-terminal">[ Compare ]</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
              <h2 id="alt-heading" className="font-display text-3xl font-bold">
                Alternatives to {tool.name}
              </h2>
              <Link href={`/alternatives?tool=${tool.slug}`} className="btn btn-ghost">
                <Shuffle size={15} aria-hidden="true" /> Filter alternatives
              </Link>
            </div>
            {tool.alternatives.length ? (
              <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {tool.alternatives.map((t) => (
                  <li key={t.id}>
                    <ToolCard tool={t} categories={meta} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-muted">No direct alternatives are listed yet — the Alternatives Finder ranks similar tools by category and features.</p>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div
            className="paper-card overflow-hidden"
            style={{ ["--accent" as string]: accent, ["--accent-2" as string]: accent2 }}
          >
            <dl>
              {facts.map((f) => (
                <div key={f.label} className="border-b border-paper-line px-5 py-3.5 last:border-0">
                  <dt className="label text-[0.625rem] text-paper-muted">{f.label}</dt>
                  <dd className="mt-1 text-[0.9375rem] font-semibold text-paper-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <TrustPanel tool={tool} />

          <div className="panel space-y-2 p-4">
            <p className="label mb-2 text-muted">Official resources</p>
            <ResourceLink href={tool.officialUrl} icon={<ArrowUpRight size={15} />} label="Website" />
            {tool.docsUrl ? <ResourceLink href={tool.docsUrl} icon={<BookOpen size={15} />} label="Documentation" /> : null}
            {tool.pricingUrl ? <ResourceLink href={tool.pricingUrl} icon={<Tag size={15} />} label="Pricing" /> : null}
            {tool.githubUrl ? <ResourceLink href={tool.githubUrl} icon={<GitBranch size={15} />} label="GitHub" /> : null}
          </div>

          {tool.tags.length ? (
            <ul className="flex flex-wrap gap-2" aria-label="Tags">
              {tool.tags.map((tag) => (
                <li key={tag}>
                  <Link href={`/explore?q=${encodeURIComponent(tag)}`} className="label rounded border border-line px-2 py-1 text-muted hover:text-text">
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </aside>
      </div>

      {tool.related.length ? (
        <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-8 xl:px-12" aria-labelledby="related-heading">
          <p className="label text-terminal">[ More in {primary?.name} ]</p>
          <h2 id="related-heading" className="mt-2 font-display text-3xl font-bold">
            Related tools
          </h2>
          <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tool.related.map((t) => (
              <li key={t.id}>
                <ToolCard tool={t} categories={meta} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function HeroChip({ children }: { children: ReactNode }) {
  return <li className="chip">{children}</li>;
}

/** Plain-language "how do I start" steps, derived only from verified catalog fields. */
function BeginnerGuide({ tool }: { tool: ToolDetail }) {
  const steps: { title: string; body: ReactNode }[] = [
    {
      title: "What it is",
      body: (
        <>
          {tool.kind ? `${KIND_LABEL[tool.kind]}. ` : ""}
          {tool.tagline}
        </>
      ),
    },
    ...(tool.hosting ? [{ title: "How you use it", body: HOSTING_STEP[tool.hosting] }] : []),
    {
      title: "What it costs",
      body: (
        <>
          {PRICING_MODEL_LABEL[tool.pricingModel]} — {tool.pricingNote ?? PRICING_MODEL_HELP[tool.pricingModel]}
        </>
      ),
    },
    {
      title: "Where to start",
      body: tool.docsUrl ? (
        <>
          Work through the official getting-started material:{" "}
          <a href={outboundHref(tool.docsUrl)} target="_blank" rel="noopener noreferrer" className="font-semibold text-text underline underline-offset-2">
            open the official docs ↗
          </a>
          . Free courses are collected in{" "}
          <Link href="/learn" className="font-semibold text-text underline underline-offset-2">
            Groundwork
          </Link>
          .
        </>
      ) : (
        <>
          Start from the official website above. Free courses are collected in{" "}
          <Link href="/learn" className="font-semibold text-text underline underline-offset-2">
            Groundwork
          </Link>
          .
        </>
      ),
    },
  ];
  return (
    <section aria-labelledby="guide-heading" className="panel p-6 sm:p-8">
      <p className="label text-terminal">[ Beginner guide ]</p>
      <h2 id="guide-heading" className="mt-2 font-display text-2xl font-bold">
        Getting started with {tool.name}
      </h2>
      {!tool.beginnerFriendly ? (
        <p className="mt-2 text-sm text-muted">This tool assumes some prior experience — see its limitations below before you start.</p>
      ) : null}
      <ol className="mt-6 grid gap-5 sm:grid-cols-2">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="label flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong text-text">{i + 1}</span>
            <div>
              <p className="font-semibold">{s.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function RepositorySection({ repo }: { repo: NonNullable<ToolDetail["repoDetail"]> }) {
  const health = repoHealth(repo);
  const issuesUrl = `https://github.com/${repo.fullName}/issues?q=${encodeURIComponent('is:issue is:open label:"good first issue"')}`;
  const stats: { label: string; value: ReactNode }[] = [
    { label: "Stars", value: repo.stars.toLocaleString("en-US") },
    { label: "Forks", value: repo.forks.toLocaleString("en-US") },
    { label: "Open issues", value: repo.openIssues.toLocaleString("en-US") },
    { label: "Commits (30 days)", value: repo.commitsLast30d ?? "—" },
    { label: "Language", value: repo.language ?? "—" },
    { label: "Last push", value: repo.pushedAt ? <RelativeTime ms={repo.pushedAt} /> : "—" },
  ];
  return (
    <section aria-labelledby="repo-heading">
      <p className="label text-terminal">[ Open source ]</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h2 id="repo-heading" className="font-display text-3xl font-bold">
          Repository &amp; health
        </h2>
        <a
          href={outboundHref(`https://github.com/${repo.fullName}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="label flex items-center gap-1.5 text-sm text-muted hover:text-text"
        >
          <GitBranch size={14} aria-hidden="true" /> {repo.fullName} ↗
        </a>
      </div>
      {repo.description ? <p className="mt-3 text-muted">{repo.description}</p> : null}

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-surface px-4 py-3.5">
            <dt className="label text-[0.625rem] text-muted">{s.label}</dt>
            <dd className="mt-1 font-display text-xl font-bold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="panel p-5">
          <p className="label text-[0.625rem] text-muted">Maintenance health</p>
          <p className="mt-2 flex items-center gap-3">
            <span className={cn("rounded-full border px-3 py-1 text-sm font-semibold", HEALTH_TONE[health.level])}>{HEALTH_LABEL[health.level]}</span>
            <span className="font-display text-2xl font-bold">{health.score}</span>
            <span className="text-sm text-muted">/ 100</span>
          </p>
          <p className="mt-2 text-sm text-muted">{HEALTH_HELP[health.level]}</p>
          <ul className="mt-4 space-y-1.5 text-sm">
            {health.signals.map((s) => (
              <li key={s.label} className="flex justify-between gap-4">
                <span className="text-muted">{s.label}</span>
                <span className="shrink-0 font-mono text-xs">
                  {s.points}/{s.max}
                </span>
              </li>
            ))}
          </ul>
          <Link href="/trust#health" className="label mt-4 inline-block text-[0.625rem] text-muted hover:text-text">
            How this is scored →
          </Link>
        </div>
        <div className="panel space-y-4 p-5">
          <div>
            <p className="label text-[0.625rem] text-muted">Latest release</p>
            {repo.latestRelease ? (
              <p className="mt-1">
                <a href={outboundHref(repo.latestRelease.url)} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
                  {repo.latestRelease.name || repo.latestRelease.tag} ↗
                </a>
                <span className="block text-sm text-muted">Published {formatDay(repo.latestRelease.publishedAt)}</span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted">No GitHub releases published.</p>
            )}
          </div>
          <div>
            <p className="label text-[0.625rem] text-muted">License on GitHub</p>
            <p className="mt-1 font-semibold">{repo.licenseSpdx && repo.licenseSpdx !== "NOASSERTION" ? repo.licenseSpdx : (repo.licenseName ?? "Not detected")}</p>
          </div>
          <div>
            <p className="label text-[0.625rem] text-muted">Contribute</p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              {repo.goodFirstIssues !== null ? (
                <a href={outboundHref(issuesUrl)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 font-semibold hover:underline">
                  <CircleDot size={14} aria-hidden="true" />
                  {repo.goodFirstIssues} good first issue{repo.goodFirstIssues === 1 ? "" : "s"} ↗
                </a>
              ) : (
                <span className="text-muted">Issue labels not checked.</span>
              )}
              {repo.hasContributing ? <span className="chip">CONTRIBUTING guide</span> : null}
            </p>
          </div>
        </div>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1">
          <Star size={12} aria-hidden="true" /> <GitFork size={12} aria-hidden="true" /> From the GitHub API, fetched <RelativeTime ms={repo.fetchedAt} />
        </span>
        <Link href="/open-source" className="hover:text-text">
          Explore more open-source projects →
        </Link>
      </p>
    </section>
  );
}

function TrustPanel({ tool }: { tool: ToolDetail }) {
  const rows: { label: string; value: ReactNode }[] = [
    {
      label: "Verification status",
      value: <TrustBadge tool={{ ...tool, repo: tool.repoDetail ? { archived: tool.repoDetail.archived } : null }} withDate />,
    },
    {
      label: "Pricing source",
      value: tool.pricingUrl ? (
        <a href={outboundHref(tool.pricingUrl)} target="_blank" rel="noopener noreferrer" className="hover:underline">
          {displayHost(tool.pricingUrl)} pricing page ↗
        </a>
      ) : (
        "Official website"
      ),
    },
    {
      label: "License source",
      value: tool.repoDetail ? "GitHub license detection + project repository" : tool.licenseType === "proprietary" ? "Vendor terms (closed source)" : "Project's published license",
    },
    ...(tool.repoDetail
      ? [{ label: "GitHub data", value: <RelativeTime ms={tool.repoDetail.fetchedAt} prefix="Fetched " /> }]
      : tool.repoMissing
        ? [{ label: "GitHub data", value: "Repository not found — under review" }]
        : []),
    ...(tool.discoveredVia
      ? [
          {
            label: "Discovered via",
            value: tool.discoveryUrl ? (
              <a href={outboundHref(tool.discoveryUrl)} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {tool.discoveredVia} ↗
              </a>
            ) : (
              tool.discoveredVia
            ),
          },
        ]
      : []),
  ];
  return (
    <div className="panel p-5" data-testid="trust-panel">
      <p className="label flex items-center gap-1.5 text-[0.625rem] text-muted">
        <ShieldCheck size={13} aria-hidden="true" /> Trust &amp; verification
      </p>
      <dl className="mt-3 space-y-3">
        {rows.map((r) => (
          <div key={r.label}>
            <dt className="text-xs text-muted">{r.label}</dt>
            <dd className="text-sm font-semibold">{r.value}</dd>
          </div>
        ))}
      </dl>
      <Link href="/trust" className="label mt-4 flex items-center gap-1.5 text-[0.625rem] text-muted hover:text-text">
        <BadgeCheck size={12} aria-hidden="true" /> How listings are verified →
      </Link>
    </div>
  );
}

function ListBlock({
  eyebrow,
  title,
  items,
  color,
  icon,
}: {
  eyebrow: string;
  title: string;
  items: string[];
  color: string;
  icon?: "check" | "minus";
}) {
  if (!items.length) return null;
  return (
    <section>
      <p className="label" style={{ color }}>
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-2xl font-bold">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-[0.9375rem]">
            {icon === "check" ? (
              <Check size={16} className="mt-0.5 shrink-0" style={{ color }} aria-hidden="true" />
            ) : icon === "minus" ? (
              <Minus size={16} className="mt-0.5 shrink-0" style={{ color }} aria-hidden="true" />
            ) : (
              <span className="mt-2 h-2 w-2 shrink-0" style={{ background: color }} aria-hidden="true" />
            )}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ResourceLink({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <a
      href={outboundHref(href)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between rounded px-3 py-2.5 text-sm hover:bg-surface-2"
    >
      <span className="flex items-center gap-3">
        <span className="text-muted" aria-hidden="true">
          {icon}
        </span>
        {label}
      </span>
      <span className="truncate pl-3 text-xs text-muted">{displayHost(href)}</span>
    </a>
  );
}
