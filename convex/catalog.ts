import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { query, type QueryCtx } from "./_generated/server";

// Public, read-only catalog queries. Only published tools are ever returned.

export type PricingModel = NonNullable<Doc<"tools">["pricingModel"]>;
export type LicenseType = NonNullable<Doc<"tools">["licenseType"]>;

/** Fallbacks for tools created before pricing and license were separated. */
export function pricingModelOf(tool: Doc<"tools">): PricingModel {
  if (tool.pricingModel) return tool.pricingModel;
  return tool.pricing === "free" ? "free_forever" : tool.pricing === "freemium" ? "freemium" : "paid";
}

export function licenseTypeOf(tool: Doc<"tools">): LicenseType {
  if (tool.licenseType) return tool.licenseType;
  return tool.openSource ? "open_source" : "unknown";
}

type RepoMap = Map<string, Doc<"repos">>;

export type RepoSummary = {
  fullName: string;
  stars: number;
  forks: number;
  archived: boolean;
  pushedAt: number | null;
  language: string | null;
  licenseSpdx: string | null;
  latestRelease: Doc<"repos">["latestRelease"];
  fetchedAt: number;
};

function summarize(repo: Doc<"repos"> | undefined): RepoSummary | null {
  if (!repo || !repo.found) return null;
  return {
    fullName: repo.canonicalName,
    stars: repo.stars,
    forks: repo.forks,
    archived: repo.archived,
    pushedAt: repo.pushedAt,
    language: repo.language,
    licenseSpdx: repo.licenseSpdx,
    latestRelease: repo.latestRelease,
    fetchedAt: repo.fetchedAt,
  };
}

async function repoMap(ctx: QueryCtx): Promise<RepoMap> {
  const repos = await ctx.db.query("repos").collect();
  return new Map(repos.map((r) => [r.fullName, r]));
}

async function repoFor(ctx: QueryCtx, tool: Doc<"tools">, repos?: RepoMap) {
  if (!tool.repo) return undefined;
  if (repos) return repos.get(tool.repo);
  return (
    (await ctx.db
      .query("repos")
      .withIndex("by_fullName", (q) => q.eq("fullName", tool.repo!))
      .unique()) ?? undefined
  );
}

export type ToolCard = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  logoUrl: string | null;
  officialUrl: string;
  docsUrl: string | null;
  githubUrl: string | null;
  categories: string[];
  pricing: Doc<"tools">["pricing"];
  pricingModel: PricingModel;
  openSource: boolean;
  licenseType: LicenseType;
  license: string | null;
  kind: Doc<"tools">["kind"] | null;
  hosting: Doc<"tools">["hosting"] | null;
  beginnerFriendly: boolean;
  aiPowered: boolean;
  bestFor: string;
  tags: string[];
  featured: boolean;
  createdAt: number;
  statusNote: string | null;
  verificationStatus: Doc<"tools">["verificationStatus"];
  lastVerifiedAt: number;
  repo: RepoSummary | null;
  // Lower-cased text used for client-side search across names, descriptions,
  // features, use cases, tags, license and repository.
  searchText: string;
};

export async function toCard(ctx: QueryCtx, tool: Doc<"tools">, repos?: RepoMap): Promise<ToolCard> {
  const repo = summarize(await repoFor(ctx, tool, repos));
  return {
    id: tool._id,
    slug: tool.slug,
    name: tool.name,
    tagline: tool.tagline,
    logoUrl: tool.logoStorageId ? await ctx.storage.getUrl(tool.logoStorageId) : null,
    officialUrl: tool.officialUrl,
    docsUrl: tool.docsUrl ?? null,
    githubUrl: tool.githubUrl ?? null,
    categories: tool.categories,
    pricing: tool.pricing,
    pricingModel: pricingModelOf(tool),
    openSource: tool.openSource,
    licenseType: licenseTypeOf(tool),
    license: tool.license ?? null,
    kind: tool.kind ?? null,
    hosting: tool.hosting ?? null,
    beginnerFriendly: tool.beginnerFriendly,
    aiPowered: tool.aiPowered,
    bestFor: tool.bestFor,
    tags: tool.tags,
    featured: tool.featured,
    createdAt: tool.createdAt,
    statusNote: tool.statusNote ?? (repo?.archived ? "This repository is archived on GitHub." : null),
    verificationStatus: tool.verificationStatus,
    lastVerifiedAt: tool.lastVerifiedAt,
    repo,
    searchText: [
      tool.name,
      tool.tagline,
      tool.description,
      tool.bestFor,
      tool.license ?? "",
      tool.kind ?? "",
      tool.repo ?? "",
      repo?.language ?? "",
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
    const [tools, repos] = await Promise.all([publishedTools(ctx), repoMap(ctx)]);
    tools.sort((a, b) => a.name.localeCompare(b.name));
    return await Promise.all(tools.map((t) => toCard(ctx, t, repos)));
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

/**
 * Every published tool backed by a public GitHub repository, with the full
 * repository snapshot. Powers the Open Source Explorer, release feed and
 * stack health monitor.
 */
export const listRepositories = query({
  args: {},
  handler: async (ctx) => {
    const [tools, repos] = await Promise.all([publishedTools(ctx), repoMap(ctx)]);
    const rows = [];
    for (const tool of tools) {
      if (!tool.repo) continue;
      const repo = repos.get(tool.repo);
      rows.push({
        slug: tool.slug,
        name: tool.name,
        tagline: tool.tagline,
        categories: tool.categories,
        pricingModel: pricingModelOf(tool),
        licenseType: licenseTypeOf(tool),
        license: tool.license ?? null,
        kind: tool.kind ?? null,
        hosting: tool.hosting ?? null,
        beginnerFriendly: tool.beginnerFriendly,
        docsUrl: tool.docsUrl ?? null,
        officialUrl: tool.officialUrl,
        statusNote: tool.statusNote ?? null,
        repoName: tool.repo,
        repo:
          repo && repo.found
            ? {
                fullName: repo.canonicalName,
                description: repo.description,
                stars: repo.stars,
                forks: repo.forks,
                openIssues: repo.openIssues,
                goodFirstIssues: repo.goodFirstIssues ?? null,
                helpWantedIssues: repo.helpWantedIssues ?? null,
                hasContributing: repo.hasContributing ?? null,
                language: repo.language,
                topics: repo.topics,
                licenseSpdx: repo.licenseSpdx,
                archived: repo.archived,
                pushedAt: repo.pushedAt,
                commitsLast30d: repo.commitsLast30d ?? null,
                latestRelease: repo.latestRelease,
                fetchedAt: repo.fetchedAt,
              }
            : null,
      });
    }
    rows.sort((a, b) => (b.repo?.stars ?? -1) - (a.repo?.stars ?? -1) || a.name.localeCompare(b.name));
    return rows;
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

    const [all, repos] = await Promise.all([publishedTools(ctx), repoMap(ctx)]);
    const bySlug = new Map(all.map((t) => [t.slug, t]));
    const alternatives = tool.alternatives
      .map((alt) => bySlug.get(alt))
      .filter((t): t is Doc<"tools"> => t !== undefined);

    // Related: other tools in the same primary category, excluding alternatives.
    const primary = tool.categories[0];
    const exclude = new Set([tool.slug, ...alternatives.map((a) => a.slug)]);
    const related = all
      .filter((t) => t.categories.includes(primary) && !exclude.has(t.slug))
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name))
      .slice(0, 4);

    // Candidates for the alternatives finder: same primary category, plus
    // anything that lists this tool as an alternative.
    const peers = all.filter(
      (t) => t.slug !== tool.slug && (t.categories.includes(primary) || t.alternatives.includes(tool.slug)),
    );

    const categories = await Promise.all(
      tool.categories.map((s) =>
        ctx.db
          .query("categories")
          .withIndex("by_slug", (q) => q.eq("slug", s))
          .unique(),
      ),
    );

    const repo = await repoFor(ctx, tool, repos);

    return {
      ...(await toCard(ctx, tool, repos)),
      description: tool.description,
      docsUrl: tool.docsUrl ?? null,
      pricingNote: tool.pricingNote ?? null,
      pricingUrl: tool.pricingUrl ?? null,
      licenseNote: tool.licenseNote ?? null,
      repoName: tool.repo ?? null,
      repoDetail:
        repo && repo.found
          ? {
              fullName: repo.canonicalName,
              description: repo.description,
              homepage: repo.homepage,
              stars: repo.stars,
              forks: repo.forks,
              openIssues: repo.openIssues,
              goodFirstIssues: repo.goodFirstIssues ?? null,
              helpWantedIssues: repo.helpWantedIssues ?? null,
              hasContributing: repo.hasContributing ?? null,
              language: repo.language,
              topics: repo.topics,
              licenseSpdx: repo.licenseSpdx,
              licenseName: repo.licenseName,
              archived: repo.archived,
              pushedAt: repo.pushedAt,
              commitsLast30d: repo.commitsLast30d ?? null,
              latestRelease: repo.latestRelease,
              fetchedAt: repo.fetchedAt,
              source: repo.source,
            }
          : null,
      repoMissing: Boolean(tool.repo && repo && !repo.found),
      discoveredVia: tool.discoveredVia ?? null,
      discoveryUrl: tool.discoveryUrl ?? null,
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
      alternatives: await Promise.all(alternatives.map((t) => toCard(ctx, t, repos))),
      related: await Promise.all(related.map((t) => toCard(ctx, t, repos))),
      peers: await Promise.all(peers.slice(0, 60).map((t) => toCard(ctx, t, repos))),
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
