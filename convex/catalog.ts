import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { query, type QueryCtx } from "./_generated/server";

// Public, read-only catalog queries. Only published tools are ever returned.

export type ToolCard = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  logoUrl: string | null;
  officialUrl: string;
  categories: string[];
  pricing: Doc<"tools">["pricing"];
  openSource: boolean;
  beginnerFriendly: boolean;
  aiPowered: boolean;
  bestFor: string;
  tags: string[];
  featured: boolean;
  createdAt: number;
  // Lower-cased text used for client-side search across names, descriptions,
  // features, use cases and tags.
  searchText: string;
};

export async function toCard(ctx: QueryCtx, tool: Doc<"tools">): Promise<ToolCard> {
  return {
    id: tool._id,
    slug: tool.slug,
    name: tool.name,
    tagline: tool.tagline,
    logoUrl: tool.logoStorageId ? await ctx.storage.getUrl(tool.logoStorageId) : null,
    officialUrl: tool.officialUrl,
    categories: tool.categories,
    pricing: tool.pricing,
    openSource: tool.openSource,
    beginnerFriendly: tool.beginnerFriendly,
    aiPowered: tool.aiPowered,
    bestFor: tool.bestFor,
    tags: tool.tags,
    featured: tool.featured,
    createdAt: tool.createdAt,
    searchText: [
      tool.name,
      tool.tagline,
      tool.description,
      tool.bestFor,
      ...tool.tags,
      ...tool.features,
      ...tool.useCases,
      ...tool.categories,
    ]
      .join(" ")
      .toLowerCase(),
  };
}

async function publishedTools(ctx: QueryCtx) {
  return await ctx.db
    .query("tools")
    .withIndex("by_status", (q) => q.eq("status", "published"))
    .collect();
}

export const listCategories = query({
  args: {},
  handler: async (ctx) => {
    const [categories, tools] = await Promise.all([
      ctx.db.query("categories").withIndex("by_order").collect(),
      publishedTools(ctx),
    ]);
    const counts = new Map<string, number>();
    for (const tool of tools) {
      for (const slug of tool.categories) counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
    return categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      shortName: c.shortName,
      description: c.description,
      intro: c.intro,
      icon: c.icon,
      accent: c.accent,
      order: c.order,
      toolCount: counts.get(c.slug) ?? 0,
    }));
  },
});

export const listTools = query({
  args: {},
  handler: async (ctx) => {
    const tools = await publishedTools(ctx);
    tools.sort((a, b) => a.name.localeCompare(b.name));
    return await Promise.all(tools.map((t) => toCard(ctx, t)));
  },
});

export const listSlugs = query({
  args: {},
  handler: async (ctx) => {
    const [tools, categories] = await Promise.all([
      publishedTools(ctx),
      ctx.db.query("categories").collect(),
    ]);
    return {
      tools: tools.map((t) => ({ slug: t.slug, updatedAt: t.updatedAt })),
      categories: categories.map((c) => c.slug),
    };
  },
});

export const getTool = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const tool = await ctx.db
      .query("tools")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (tool === null || tool.status !== "published") return null;

    const alternativeDocs = await Promise.all(
      tool.alternatives.map((alt) =>
        ctx.db
          .query("tools")
          .withIndex("by_slug", (q) => q.eq("slug", alt))
          .unique(),
      ),
    );
    const alternatives = alternativeDocs.filter(
      (t): t is Doc<"tools"> => t !== null && t.status === "published",
    );

    // Related: other tools in the same primary category, excluding alternatives.
    const primary = tool.categories[0];
    const exclude = new Set([tool.slug, ...alternatives.map((a) => a.slug)]);
    const related = (await publishedTools(ctx))
      .filter((t) => t.categories.includes(primary) && !exclude.has(t.slug))
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name))
      .slice(0, 4);

    const categories = await Promise.all(
      tool.categories.map((slug) =>
        ctx.db
          .query("categories")
          .withIndex("by_slug", (q) => q.eq("slug", slug))
          .unique(),
      ),
    );

    return {
      ...(await toCard(ctx, tool)),
      description: tool.description,
      docsUrl: tool.docsUrl ?? null,
      githubUrl: tool.githubUrl ?? null,
      features: tool.features,
      useCases: tool.useCases,
      pros: tool.pros,
      cons: tool.cons,
      verificationStatus: tool.verificationStatus,
      lastVerifiedAt: tool.lastVerifiedAt,
      updatedAt: tool.updatedAt,
      categoryDetails: categories
        .filter((c): c is Doc<"categories"> => c !== null)
        .map((c) => ({ slug: c.slug, name: c.name, accent: c.accent, icon: c.icon })),
      alternatives: await Promise.all(alternatives.map((t) => toCard(ctx, t))),
      related: await Promise.all(related.map((t) => toCard(ctx, t))),
    };
  },
});

/**
 * Tools ranked by how many users bookmarked them — a genuine community signal,
 * empty until people start bookmarking. Scans at most 5,000 bookmarks; swap in
 * an aggregate component if the table grows beyond that.
 */
export const mostBookmarked = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const bookmarks = await ctx.db.query("bookmarks").take(5000);
    const counts = new Map<string, number>();
    for (const b of bookmarks) counts.set(b.toolId, (counts.get(b.toolId) ?? 0) + 1);
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit ?? 8);
    const results = [];
    for (const [toolId, count] of top) {
      const tool = await ctx.db.get(toolId as Doc<"tools">["_id"]);
      if (tool && tool.status === "published") {
        results.push({ ...(await toCard(ctx, tool)), bookmarkCount: count });
      }
    }
    return results;
  },
});
