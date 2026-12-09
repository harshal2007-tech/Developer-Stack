import { Archive, GitFork, Star } from "lucide-react";
import Link from "next/link";
import type { ToolCardData } from "@/lib/catalog";
import { TrustBadge } from "@/lib/trust";
import { RelativeTime } from "@/lib/use-now";
import { PRICING_MODEL_LABEL, cn, compactNumber, licenseLabel, outboundHref } from "@/lib/utils";
import { categoryPalette } from "@/data/category-palettes";
import { BookmarkButton } from "./bookmark-button";
import { ShareButton } from "./share-button";
import { ToolLogo } from "./tool-logo";

export type CategoryMeta = Record<string, { name: string; shortName: string; accent: string; accent2: string }>;

export function ToolCard({
  tool,
  categories,
  focusCategory,
  className,
}: {
  tool: ToolCardData;
  categories: CategoryMeta;
  /** On a category page, every card takes that category's colour. */
  focusCategory?: string;
  className?: string;
}) {
  const ordered =
    focusCategory && tool.categories.includes(focusCategory)
      ? [focusCategory, ...tool.categories.filter((c) => c !== focusCategory)]
      : tool.categories;
  const primary = categories[ordered[0]];
  const accent = primary?.accent ?? "#94A3B8";
  const accent2 = primary?.accent2 ?? accent;
  const categoryLine = ordered
    .slice(0, 2)
    .map((c) => categories[c]?.shortName ?? c)
    .join(" · ");

  // An SPDX id is more useful than "Open source" when we have it.
  const licenseChip =
    tool.licenseType === "open_source" && tool.license && tool.license.length <= 16
      ? tool.license
      : licenseLabel(tool.licenseType, tool.kind);

  return (
    <article
      className={cn("paper-card group flex h-full flex-col overflow-hidden", className)}
      style={{ ["--accent" as string]: accent, ["--accent-2" as string]: accent2 }}
      data-testid="tool-card"
    >
      <header className="tool-card-head flex items-center gap-3 p-4">
        <ToolLogo name={tool.name} logoUrl={tool.logoUrl} accent={accent} className="tool-card-logo" />
        <div className="min-w-0 flex-1">
          <p className="tool-card-kicker label flex items-center gap-1.5 truncate text-[0.625rem]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: accent2 }} aria-hidden="true" />
            <span className="truncate">{categoryLine}</span>
          </p>
          <h3 className="tool-card-title truncate font-display text-xl font-bold">
            <Link
              href={`/tools/${tool.slug}`}
              className="underline-offset-4 transition decoration-text decoration-2 hover:underline"
            >
              {tool.name}
            </Link>
          </h3>
        </div>
        <BookmarkButton slug={tool.slug} name={tool.name} />
      </header>
      <div className="flex flex-1 flex-col gap-3 p-[1.125rem]">
        <p className="text-sm leading-relaxed text-paper-ink">{tool.tagline}</p>
        <ul className="flex flex-wrap gap-1.5" aria-label="Pricing and license">
          <li className="chip" data-testid="pricing-chip">
            {PRICING_MODEL_LABEL[tool.pricingModel]}
          </li>
          <li
            className={cn(
              "chip",
              tool.licenseType === "open_source" && "note-ok",
              tool.licenseType === "source_available" && "note-warn",
            )}
            data-testid="license-chip"
            title={tool.license ?? undefined}
          >
            {licenseChip}
          </li>
          {tool.beginnerFriendly ? <li className="chip">Beginner</li> : null}
          {tool.aiPowered ? <li className="chip">AI</li> : null}
        </ul>
        {tool.repo ? (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-paper-muted">
            <span className="flex items-center gap-1" title={`${tool.repo.stars.toLocaleString("en-US")} GitHub stars`}>
              <Star size={12} aria-hidden="true" />
              <span className="sr-only">GitHub stars:</span>
              {compactNumber(tool.repo.stars)}
            </span>
            <span className="flex items-center gap-1" title="Forks">
              <GitFork size={12} aria-hidden="true" />
              <span className="sr-only">Forks:</span>
              {compactNumber(tool.repo.forks)}
            </span>
            {tool.repo.pushedAt ? (
              <span>
                <RelativeTime ms={tool.repo.pushedAt} prefix="Updated " />
              </span>
            ) : null}
          </p>
        ) : null}
        {tool.repo?.archived || tool.statusNote ? (
          <p className="note-bad flex -rotate-[0.5deg] items-start gap-1.5 rounded-md border-2 px-2.5 py-1.5 text-xs font-medium" role="note">
            <Archive size={13} className="mt-px shrink-0" aria-hidden="true" />
            {tool.repo?.archived ? "Archived on GitHub" : "Status notice"}
          </p>
        ) : null}
        <div className="mt-auto border-t border-paper-line pt-3">
          <p className="flex items-center justify-between gap-2">
            <span className="label text-[0.625rem] text-paper-muted">Best for</span>
            <TrustBadge tool={tool} />
          </p>
          <p className="mt-1 text-sm font-semibold text-paper-ink">{tool.bestFor}</p>
        </div>
        <div className="flex gap-2">
          <a
            href={outboundHref(tool.officialUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary h-10 min-w-0 flex-1 px-2 text-[0.625rem]"
            aria-label={`Visit the official ${tool.name} website (opens in a new tab)`}
          >
            Visit ↗
          </a>
          <Link href={`/tools/${tool.slug}`} className="btn btn-outline h-10 min-w-0 flex-1 px-2 text-[0.625rem]">
            Learn more<span className="sr-only"> about {tool.name}</span>
          </Link>
          <ShareButton title={tool.name} path={`/tools/${tool.slug}`} compact />
        </div>
      </div>
    </article>
  );
}

export function categoryMeta(
  categories: { slug: string; name: string; shortName: string; accent: string }[],
): CategoryMeta {
  return Object.fromEntries(
    categories.map((c) => {
      const palette = categoryPalette(c.slug, c.accent);
      return [c.slug, { name: c.name, shortName: c.shortName, accent: palette.accent, accent2: palette.accent2 }];
    }),
  );
}
