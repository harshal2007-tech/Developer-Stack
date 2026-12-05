import { Archive, GitFork, Star } from "lucide-react";
import Link from "next/link";
import type { ToolCardData } from "@/lib/catalog";
import { RelativeTime } from "@/lib/use-now";
import { PRICING_MODEL_LABEL, cn, compactNumber, licenseLabel, outboundHref } from "@/lib/utils";
import { BookmarkButton } from "./bookmark-button";
import { ToolLogo } from "./tool-logo";

export type CategoryMeta = Record<string, { name: string; shortName: string; accent: string }>;

export function ToolCard({
  tool,
  categories,
  className,
}: {
  tool: ToolCardData;
  categories: CategoryMeta;
  className?: string;
}) {
  const primary = categories[tool.categories[0]];
  const accent = primary?.accent ?? "#8B6CFF";
  const categoryLine = tool.categories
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
      className={cn("paper-card flex h-full flex-col overflow-hidden", className)}
      style={{ ["--accent" as string]: accent }}
      data-testid="tool-card"
    >
      <header className="flex items-center gap-3 p-4" style={{ background: accent }}>
        <ToolLogo name={tool.name} logoUrl={tool.logoUrl} accent={accent} />
        <div className="min-w-0 flex-1">
          <p className="label truncate text-[0.625rem] text-[#0b0b10]">{categoryLine}</p>
          <h3 className="truncate font-display text-xl font-bold text-[#0b0b10]">
            <Link href={`/tools/${tool.slug}`} className="hover:underline">
              {tool.name}
            </Link>
          </h3>
        </div>
        <BookmarkButton toolId={tool.id} toolName={tool.name} />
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
              tool.licenseType === "open_source" && "border-emerald-600/30 bg-emerald-50 text-emerald-800",
              tool.licenseType === "source_available" && "border-amber-600/30 bg-amber-50 text-amber-900",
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
          <p className="flex items-start gap-1.5 rounded-md bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-800" role="note">
            <Archive size={13} className="mt-px shrink-0" aria-hidden="true" />
            {tool.repo?.archived ? "Archived on GitHub" : "Status notice"}
          </p>
        ) : null}
        <div className="mt-auto border-t border-paper-line pt-3">
          <p className="label text-[0.625rem] text-paper-muted">Best for</p>
          <p className="mt-1 text-sm font-semibold text-paper-ink">{tool.bestFor}</p>
        </div>
        <div className="flex gap-2">
          <a
            href={outboundHref(tool.officialUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn h-10 flex-1 bg-[#0f1115] px-3 text-[0.6875rem] text-white hover:bg-[#262a33]"
            aria-label={`Visit the official ${tool.name} website (opens in a new tab)`}
          >
            Visit site ↗
          </a>
          <Link
            href={`/tools/${tool.slug}`}
            className="btn h-10 flex-1 border border-[#0f1115] px-3 text-[0.6875rem] text-[#0f1115] hover:bg-[#0f1115]/5"
          >
            Learn more
          </Link>
        </div>
      </div>
    </article>
  );
}

export function categoryMeta(
  categories: { slug: string; name: string; shortName: string; accent: string }[],
): CategoryMeta {
  return Object.fromEntries(
    categories.map((c) => [c.slug, { name: c.name, shortName: c.shortName, accent: c.accent }]),
  );
}
