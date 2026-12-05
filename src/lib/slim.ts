import type { Category, ToolCardData } from "./catalog";

// A compact tool record for interactive client features (pickers, stack
// planners, calculators) so pages don't ship the full catalog payload.

export type SlimTool = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  categoryName: string;
  accent: string;
  categories: string[];
  pricingModel: ToolCardData["pricingModel"];
  licenseType: ToolCardData["licenseType"];
  license: string | null;
  kind: ToolCardData["kind"];
  hosting: ToolCardData["hosting"];
  beginnerFriendly: boolean;
  aiPowered: boolean;
  logoUrl: string | null;
  officialUrl: string;
  docsUrl: string | null;
  tags: string[];
  repo: { fullName: string; stars: number; archived: boolean; pushedAt: number | null; fetchedAt: number } | null;
};

export function slimTools(tools: ToolCardData[], categories: Pick<Category, "slug" | "name" | "accent">[]): SlimTool[] {
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  return tools.map((t) => {
    const primary = bySlug.get(t.categories[0]);
    return {
      slug: t.slug,
      name: t.name,
      tagline: t.tagline,
      category: t.categories[0],
      categoryName: primary?.name ?? t.categories[0],
      accent: primary?.accent ?? "#94A3B8",
      categories: t.categories,
      pricingModel: t.pricingModel,
      licenseType: t.licenseType,
      license: t.license,
      kind: t.kind,
      hosting: t.hosting,
      beginnerFriendly: t.beginnerFriendly,
      aiPowered: t.aiPowered,
      logoUrl: t.logoUrl,
      officialUrl: t.officialUrl,
      docsUrl: t.docsUrl ?? null,
      tags: t.tags,
      repo: t.repo
        ? { fullName: t.repo.fullName, stars: t.repo.stars, archived: t.repo.archived, pushedAt: t.repo.pushedAt, fetchedAt: t.repo.fetchedAt }
        : null,
    };
  });
}
