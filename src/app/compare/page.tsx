import { ArrowUpRight, Check, Minus, Puzzle } from "lucide-react";
import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { FeaturePage } from "@/components/feature-page";
import { CompatibilityChecker } from "@/components/intel/compatibility-checker";
import { UrlToolPicker } from "@/components/intel/url-tool-picker";
import { ComparisonSkeleton, WorkbenchSkeleton } from "@/components/skeletons";
import { ToolLogo } from "@/components/tool-logo";
import { integrationBetween } from "@/data/integrations";
import { FAMILY_LABEL, licensesIn } from "@/data/licenses";
import { pricingFor } from "@/data/pricing";
import { stackPresets } from "@/data/stacks";
import { getSlimTools, getTool, type ToolDetail } from "@/lib/catalog";
import { HEALTH_LABEL, HEALTH_TONE, repoHealth } from "@/lib/intel/health";
import { RelativeTime } from "@/lib/use-now";
import {
  HOSTING_LABEL,
  KIND_LABEL,
  PRICING_MODEL_LABEL,
  cn,
  compactNumber,
  formatDay,
  licenseLabel,
  outboundHref,
} from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "Comparison Lab",
  description: "Compare up to four developer tools side by side: pricing, license, hosting, GitHub activity, maintenance health, features and trade-offs.",
  alternates: { canonical: "/compare" },
});

const MAX = 4;

const POPULAR: { label: string; tools: string[] }[] = [
  { label: "Supabase vs Firebase vs Convex", tools: ["supabase", "firebase", "convex"] },
  { label: "Clerk vs Auth0 vs Better Auth", tools: ["clerk", "auth0", "better-auth"] },
  { label: "Next.js vs Astro vs SvelteKit", tools: ["nextjs", "astro", "sveltekit"] },
  { label: "Playwright vs Cypress", tools: ["playwright", "cypress"] },
  { label: "Vercel vs Netlify vs Render", tools: ["vercel", "netlify", "render"] },
  { label: "Prisma vs Drizzle", tools: ["prisma", "drizzle"] },
  { label: "Claude Code vs Codex vs Gemini CLI", tools: ["claude-code", "openai-codex", "gemini-cli"] },
  { label: "PostHog vs Plausible vs Umami", tools: ["posthog", "plausible", "umami"] },
];

export default function ComparePage({ searchParams }: PageProps<"/compare">) {
  return (
    <FeaturePage
      href="/compare"
      intro="Put tools side by side on pricing, license, hosting, GitHub activity and trade-offs — then check which integrations are officially documented."
    >
      <Suspense fallback={<ComparisonSkeleton />}>
        <CompareViews searchParams={searchParams} />
      </Suspense>
    </FeaturePage>
  );
}

async function CompareViews({ searchParams }: { searchParams: PageProps<"/compare">["searchParams"] }) {
  const params = await searchParams;
  const mode = params.mode === "compatibility" ? "compatibility" : "compare";
  const raw = typeof params.tools === "string" ? params.tools : "";
  const slugs = [...new Set(raw.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, MAX);

  return (
    <div className="space-y-6">
      <CompareTabs mode={mode} slugs={slugs} />
      {mode === "compatibility" ? (
        <Suspense fallback={<WorkbenchSkeleton panels={1} />}>
          <CompatibilityView />
        </Suspense>
      ) : (
        <Suspense fallback={<ComparisonSkeleton />}>
          <Comparison searchParams={searchParams} />
        </Suspense>
      )}
    </div>
  );
}

async function CompatibilityView() {
  const tools = await getSlimTools();
  return <CompatibilityChecker tools={tools} presets={stackPresets()} />;
}

function CompareTabs({ mode, slugs }: { mode: "compare" | "compatibility"; slugs: string[] }) {
  const qs = slugs.length ? `&tools=${slugs.join(",")}` : "";
  const base = "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition";
  return (
    <nav aria-label="Compare view" className="flex flex-wrap gap-2">
      <Link
        href={`/compare${slugs.length ? `?tools=${slugs.join(",")}` : ""}`}
        aria-current={mode === "compare" ? "page" : undefined}
        className={cn(base, mode === "compare" ? "border-terminal/60 bg-terminal/10 text-terminal" : "border-line bg-surface text-muted hover:border-line-strong hover:text-text")}
      >
        Side by side
      </Link>
      <Link
        href={`/compare?mode=compatibility${qs}`}
        aria-current={mode === "compatibility" ? "page" : undefined}
        className={cn(
          base,
          mode === "compatibility" ? "border-terminal/60 bg-terminal/10 text-terminal" : "border-line bg-surface text-muted hover:border-line-strong hover:text-text",
        )}
      >
        <Puzzle size={14} aria-hidden="true" /> Compatibility
      </Link>
    </nav>
  );
}

async function Comparison({ searchParams }: { searchParams: PageProps<"/compare">["searchParams"] }) {
  const params = await searchParams;
  const raw = typeof params.tools === "string" ? params.tools : "";
  const slugs = [...new Set(raw.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, MAX);
  const [all, details] = await Promise.all([getSlimTools(), Promise.all(slugs.map((s) => getTool(s)))]);
  const tools = details.filter((t): t is ToolDetail => t !== null);

  return (
    <div className="space-y-10">
      <UrlToolPicker tools={all} max={MAX} label="Tools to compare" />
      {tools.length === 0 ? (
        <div className="panel p-6">
          <p className="font-semibold">Popular comparisons</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {POPULAR.map((p) => (
              <li key={p.label}>
                <Link href={`/compare?tools=${p.tools.join(",")}`} className="chip hover:border-line-strong">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <CompareTable tools={tools} />
      )}
    </div>
  );
}

function CompareTable({ tools }: { tools: ToolDetail[] }) {
  const health = tools.map((t) => (t.repoDetail ? repoHealth(t.repoDetail) : null));
  const maxStars = Math.max(...tools.map((t) => t.repo?.stars ?? -1));

  const rows: { label: string; cells: ReactNode[] }[] = [
    { label: "What it is", cells: tools.map((t) => t.tagline) },
    { label: "Best for", cells: tools.map((t) => <strong key={t.slug}>{t.bestFor}</strong>) },
    { label: "Type", cells: tools.map((t) => (t.kind ? KIND_LABEL[t.kind] : "—")) },
    { label: "How you run it", cells: tools.map((t) => (t.hosting ? HOSTING_LABEL[t.hosting] : "—")) },
    {
      label: "Pricing",
      cells: tools.map((t) => {
        const kb = pricingFor(t.slug);
        const paid = kb?.plans.filter((p) => p.monthlyUsd !== null && p.monthlyUsd > 0).sort((a, b) => a.monthlyUsd! - b.monthlyUsd!)[0];
        return (
          <span key={t.slug}>
            <strong>{PRICING_MODEL_LABEL[t.pricingModel]}</strong>
            {t.pricingNote ? <span className="mt-1 block text-xs text-muted">{t.pricingNote}</span> : null}
            {paid ? (
              <span className="mt-1 block text-xs text-muted">
                Paid plans from ${paid.monthlyUsd}/{paid.unit === "unit" ? (paid.unitLabel ?? "unit") : "month"}
                {paid.unit === "unit" ? "/month" : ""}
                {paid.annual ? " (billed annually)" : ""} ·{" "}
                <a href={outboundHref(kb!.sourceUrl)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  source
                </a>
              </span>
            ) : null}
          </span>
        );
      }),
    },
    {
      label: "License",
      cells: tools.map((t) => {
        const infos = licensesIn(t.license);
        return (
          <span key={t.slug}>
            <strong>{t.license ?? licenseLabel(t.licenseType, t.kind)}</strong>
            {infos.length ? (
              <span className="mt-1 block text-xs text-muted">{[...new Set(infos.map((i) => FAMILY_LABEL[i.family]))].join(" · ")}</span>
            ) : null}
          </span>
        );
      }),
    },
    {
      label: "GitHub stars",
      cells: tools.map((t) =>
        t.repo ? (
          <span key={t.slug} className="flex items-center gap-2">
            <strong>{compactNumber(t.repo.stars)}</strong>
            {t.repo.stars === maxStars && tools.length > 1 ? <span className="chip">Most</span> : null}
          </span>
        ) : (
          "Not on GitHub"
        ),
      ),
    },
    {
      label: "Recent activity",
      cells: tools.map((t) =>
        t.repoDetail ? (
          <span key={t.slug}>
            {t.repoDetail.commitsLast30d ?? "—"} commits in 30 days
            <span className="block text-xs text-muted">
              Last push {t.repoDetail.pushedAt ? <RelativeTime ms={t.repoDetail.pushedAt} /> : "unknown"}
            </span>
          </span>
        ) : (
          "—"
        ),
      ),
    },
    {
      label: "Latest release",
      cells: tools.map((t) =>
        t.repoDetail?.latestRelease ? (
          <span key={t.slug}>
            {t.repoDetail.latestRelease.tag}
            <span className="block text-xs text-muted">{formatDay(t.repoDetail.latestRelease.publishedAt)}</span>
          </span>
        ) : (
          "—"
        ),
      ),
    },
    {
      label: "Maintenance health",
      cells: health.map((h, i) =>
        h ? (
          <span key={tools[i].slug} className={cn("inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold", HEALTH_TONE[h.level])}>
            {HEALTH_LABEL[h.level]} · {h.score}
          </span>
        ) : (
          "—"
        ),
      ),
    },
    { label: "Beginner friendly", cells: tools.map((t) => <YesNo key={t.slug} value={t.beginnerFriendly} />) },
    { label: "Main features", cells: tools.map((t) => <List key={t.slug} items={t.features} />) },
    { label: "Advantages", cells: tools.map((t) => <List key={t.slug} items={t.pros} />) },
    { label: "Limitations", cells: tools.map((t) => <List key={t.slug} items={t.cons} />) },
  ];

  const pairs: { a: ToolDetail; b: ToolDetail }[] = [];
  for (let i = 0; i < tools.length; i++) for (let j = i + 1; j < tools.length; j++) pairs.push({ a: tools[i], b: tools[j] });
  const documented = pairs.map((p) => ({ ...p, integration: integrationBetween(p.a.slug, p.b.slug) })).filter((p) => p.integration);

  return (
    <div className="space-y-8">
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[720px] table-fixed border-collapse text-sm" data-testid="compare-table">
          <caption className="sr-only">Side-by-side comparison</caption>
          <colgroup>
            <col className="w-44" />
            {tools.map((t) => (
              <col key={t.slug} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-line bg-surface-2">
              <th scope="col" className="p-4 text-left">
                <span className="sr-only">Attribute</span>
              </th>
              {tools.map((t) => (
                <th key={t.slug} scope="col" className="p-4 text-left align-top">
                  <div className="flex items-center gap-3">
                    <ToolLogo name={t.name} logoUrl={t.logoUrl} accent={t.categoryDetails[0]?.accent ?? "#94A3B8"} size={40} />
                    <div className="min-w-0">
                      <Link href={`/tools/${t.slug}`} className="block truncate font-display text-lg font-bold hover:underline">
                        {t.name}
                      </Link>
                      <a href={outboundHref(t.officialUrl)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-normal text-muted hover:text-text">
                        Official site <ArrowUpRight size={11} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line align-top last:border-0">
                <th scope="row" className="label p-4 text-left text-[0.625rem] font-normal text-muted">
                  {row.label}
                </th>
                {row.cells.map((cell, i) => (
                  <td key={tools[i].slug} className="p-4 leading-relaxed">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tools.length > 1 ? (
        <section className="panel p-6" aria-labelledby="together">
          <h2 id="together" className="font-display text-xl font-bold">
            Using them together
          </h2>
          {documented.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {documented.map((p) => (
                <li key={`${p.a.slug}-${p.b.slug}`}>
                  <strong>
                    {p.a.name} + {p.b.name}:
                  </strong>{" "}
                  <a href={outboundHref(p.integration!.url)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    {p.integration!.summary}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">No officially documented integrations between these tools — they are usually alternatives to each other.</p>
          )}
          <Link
            href={`/compare?mode=compatibility&tools=${tools.map((t) => t.slug).join(",")}`}
            className="label mt-4 inline-block text-[0.625rem] text-muted hover:text-text"
          >
            Full compatibility check →
          </Link>
        </section>
      ) : null}

      <p className="text-xs text-muted">
        Prices and GitHub figures come from official pricing pages and the GitHub API; always confirm current pricing on the vendor&apos;s site before buying.
      </p>
    </div>
  );
}

function YesNo({ value }: { value: boolean }) {
  return value ? (
    <span className="flex items-center gap-1.5">
      <Check size={15} className="text-ok" aria-hidden="true" /> Yes
    </span>
  ) : (
    <span className="flex items-center gap-1.5 text-muted">
      <Minus size={15} aria-hidden="true" /> Not especially
    </span>
  );
}

function List({ items }: { items: string[] }) {
  if (!items.length) return <span className="text-muted">—</span>;
  return (
    <ul className="list-disc space-y-1 pl-4">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}
