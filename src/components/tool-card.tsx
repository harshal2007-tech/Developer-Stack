import Link from "next/link";
import type { ToolCardData } from "@/lib/catalog";
import { PRICING_LABEL, cn, outboundHref } from "@/lib/utils";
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

  const chips: string[] = [PRICING_LABEL[tool.pricing]];
  if (tool.openSource) chips.push("Open source");
  if (tool.beginnerFriendly) chips.push("Beginner");
  if (tool.aiPowered) chips.push("AI");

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
        <ul className="flex flex-wrap gap-1.5" aria-label="Attributes">
          {chips.map((chip) => (
            <li key={chip} className="label rounded-[3px] border border-paper-muted px-2 py-1 text-[0.625rem] text-paper-ink">
              {chip}
            </li>
          ))}
        </ul>
        <div className="mt-auto border-t border-paper-line pt-3">
          <p className="label text-[0.625rem] text-paper-muted">Best for</p>
          <p className="mt-1 text-sm font-semibold text-paper-ink">{tool.bestFor}</p>
        </div>
        <div className="flex gap-2">
          <a
            href={outboundHref(tool.officialUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn h-10 flex-1 bg-[#0b0b10] px-3 text-[0.6875rem] text-[#f5f4f8] hover:bg-[#1d1d28]"
            aria-label={`Visit the official ${tool.name} website (opens in a new tab)`}
          >
            Visit site ↗
          </a>
          <Link
            href={`/tools/${tool.slug}`}
            className="btn h-10 flex-1 border-[1.5px] border-[#0b0b10] px-3 text-[0.6875rem] text-[#0b0b10] hover:bg-[#0b0b10]/5"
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
