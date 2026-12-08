import { cacheLife, cacheTag } from "next/cache";
import { CATALOG_VERIFIED_AT, CATEGORIES as CATEGORY_SEEDS, TOOLS as CATALOG_TOOLS } from "../../convex/data";
import type { CatalogTool, LicenseType, PricingModel } from "../../convex/data";
import rawSnapshot from "../data/repos.snapshot.json";
import { slimTools } from "./slim";

/**
 * Public catalog reads for Server Components.
 *
 * The catalog is versioned in this repository (`convex/data/*.ts`) and the
 * GitHub statistics are a committed snapshot (`src/data/repos.snapshot.json`,
 * refreshed by `npm run sync:repos` or the weekly GitHub Actions workflow).
 * Every function below answers from that data in memory, so the public site
 * needs no database, no auth service and no network calls at request time:
 * it stays free and cannot be rate-limited or suspended.
 *
 * The shapes deliberately match the old Convex queries so pages and client
 * components needed no changes when the backend was removed.
 */

export const CATALOG_TAG = "catalog";

/** Date the catalog links and facts were last checked (from the seed data). */
const VERIFIED_AT = Date.parse(`${CATALOG_VERIFIED_AT}T00:00:00.000Z`);

export type RepoSummary = {
  fullName: string;
  stars: number;
  forks: number;
  archived: boolean;
  pushedAt: number | null;
  language: string | null;
  licenseSpdx: string | null;
  latestRelease: Release | null;
  fetchedAt: number;
};

export type Release = { tag: string; name: string | null; publishedAt: number; url: string };

export type RepoDetail = {
  fullName: string;
  description: string | null;
  homepage: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  goodFirstIssues: number | null;
  helpWantedIssues: number | null;
  hasContributing: boolean | null;
  language: string | null;
  topics: string[];
  licenseSpdx: string | null;
  licenseName: string | null;
  archived: boolean;
  pushedAt: number | null;
  commitsLast30d: number | null;
  latestRelease: Release | null;
  fetchedAt: number;
  source: "graphql" | "rest";
};

type Snapshot = {
  fullName: string;
  canonicalName: string;
  found: boolean;
  description: string | null;
  homepage: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  goodFirstIssues: number;
  helpWantedIssues: number;
  hasContributing: boolean;
  language: string | null;
  topics: string[];
  licenseSpdx: string | null;
  licenseName: string | null;
  archived: boolean;
  isFork: boolean;
  pushedAt: number | null;
  repoCreatedAt: number | null;
  commitsLast30d: number | null;
  latestRelease: Release | null;
  fetchedAt: number;
};

/** A catalog entry exactly as the old `tools` table stored it. */
type ToolDoc = CatalogTool & {
  slug: string;
  status: "published";
  verificationStatus: "verified";
  featured: boolean;
  createdAt: number;
  updatedAt: number;
  lastVerifiedAt: number;
};

const SNAPSHOT = rawSnapshot as Record<string, Snapshot>;

const TOOLS: ToolDoc[] = CATALOG_TOOLS.map((tool) => ({
  ...tool,
  status: "published" as const,
  verificationStatus: "verified" as const,
  featured: tool.featured ?? false,
  createdAt: VERIFIED_AT,
  updatedAt: VERIFIED_AT,
  lastVerifiedAt: VERIFIED_AT,
}));

const TOOLS_BY_SLUG = new Map(TOOLS.map((tool) => [tool.slug, tool]));
const CATEGORIES_BY_SLUG = new Map(CATEGORY_SEEDS.map((category) => [category.slug, category]));

function publishedTools(): ToolDoc[] {
  return TOOLS;
}

function pricingModelOf(tool: ToolDoc): PricingModel {
  if (tool.pricingModel) return tool.pricingModel;
  return tool.pricing === "free" ? "free_forever" : tool.pricing === "freemium" ? "freemium" : "paid";
}

function licenseTypeOf(tool: ToolDoc): LicenseType {
  if (tool.licenseType) return tool.licenseType;
  return tool.openSource ? "open_source" : "unknown";
}

function repoFor(tool: ToolDoc): Snapshot | undefined {
  return tool.repo ? SNAPSHOT[tool.repo] : undefined;
}

function summarize(repo: Snapshot | undefined): RepoSummary | null {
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
  pricing: ToolDoc["pricing"];
  pricingModel: PricingModel;
  openSource: boolean;
  licenseType: LicenseType;
  license: string | null;
  kind: ToolDoc["kind"] | null;
  hosting: ToolDoc["hosting"] | null;
  beginnerFriendly: boolean;
  aiPowered: boolean;
  bestFor: string;
  tags: string[];
  featured: boolean;
  createdAt: number;
  statusNote: string | null;
  verificationStatus: ToolDoc["verificationStatus"];
  lastVerifiedAt: number;
  repo: RepoSummary | null;
  searchText: string;
};

/** 128px brand mark from the tool's own site, or null if the URL is unusable. */
function faviconUrl(officialUrl: string): string | null {
  try {
    const host = new URL(officialUrl).hostname.replace(/^www\./, "");
    return host ? `https://www.google.com/s2/favicons?domain=${host}&sz=128` : null;
  } catch {
    return null;
  }
}

function toCard(tool: ToolDoc): ToolCard {
  const repo = summarize(repoFor(tool));
  return {
    // The seed slug is stable and unique, so it doubles as the public id.
    id: tool.slug,
    slug: tool.slug,
    name: tool.name,
    tagline: tool.tagline,
    // Brand mark from the tool's own domain. Google's favicon service returns
    // a 128px PNG for nearly every official site and needs no API key; the
    // component falls back to a monogram if the image fails.
    logoUrl: faviconUrl(tool.officialUrl),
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

export type Category = {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  intro: string;
  icon: string;
  accent: string;
  order: number;
  toolCount: number;
};

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const counts = new Map<string, number>();
  for (const tool of publishedTools()) {
    for (const slug of tool.categories) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  return CATEGORY_SEEDS.map((category) => ({
    slug: category.slug,
    name: category.name,
    shortName: category.shortName,
    description: category.description,
    intro: category.intro,
    icon: category.icon,
    accent: category.accent,
    order: category.order,
    toolCount: counts.get(category.slug) ?? 0,
  }));
}

export async function getCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function getAllTools(): Promise<ToolCard[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return [...publishedTools()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(toCard);
}

export type ToolDetail = ToolCard & {
  description: string;
  docsUrl: string | null;
  pricingNote: string | null;
  pricingUrl: string | null;
  licenseNote: string | null;
  repoName: string | null;
  repoDetail: RepoDetail | null;
  repoMissing: boolean;
  discoveredVia: string | null;
  discoveryUrl: string | null;
  features: string[];
  useCases: string[];
  pros: string[];
  cons: string[];
  verificationStatus: ToolDoc["verificationStatus"];
  lastVerifiedAt: number;
  updatedAt: number;
  categoryDetails: { slug: string; name: string; accent: string; icon: string }[];
  alternatives: ToolCard[];
  related: ToolCard[];
  peers: ToolCard[];
};

export async function getTool(slug: string): Promise<ToolDetail | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const tool = TOOLS_BY_SLUG.get(slug);
  if (!tool || tool.status !== "published") return null;

  const all = publishedTools();
  const alternatives = tool.alternatives
    .map((alternative) => TOOLS_BY_SLUG.get(alternative))
    .filter((alternative): alternative is ToolDoc => alternative !== undefined);

  // Related: other tools in the same primary category, excluding alternatives.
  const primary = tool.categories[0];
  const exclude = new Set([tool.slug, ...alternatives.map((alternative) => alternative.slug)]);
  const related = all
    .filter((candidate) => candidate.categories.includes(primary) && !exclude.has(candidate.slug))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name))
    .slice(0, 4);

  // Candidates for the alternatives finder: same primary category, plus
  // anything that lists this tool as an alternative.
  const peers = all.filter(
    (candidate) =>
      candidate.slug !== tool.slug &&
      (candidate.categories.includes(primary) || candidate.alternatives.includes(tool.slug)),
  );

  const repo = repoFor(tool);
  const categoryDetails = tool.categories
    .map((categorySlug) => CATEGORIES_BY_SLUG.get(categorySlug))
    .filter((category): category is NonNullable<typeof category> => category !== undefined)
    .map((category) => ({ slug: category.slug, name: category.name, accent: category.accent, icon: category.icon }));

  return {
    ...toCard(tool),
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
            goodFirstIssues: repo.goodFirstIssues,
            helpWantedIssues: repo.helpWantedIssues,
            hasContributing: repo.hasContributing,
            language: repo.language,
            topics: repo.topics,
            licenseSpdx: repo.licenseSpdx,
            licenseName: repo.licenseName,
            archived: repo.archived,
            pushedAt: repo.pushedAt,
            commitsLast30d: repo.commitsLast30d,
            latestRelease: repo.latestRelease,
            fetchedAt: repo.fetchedAt,
            source: "graphql" as const,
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
    categoryDetails,
    alternatives: alternatives.map(toCard),
    related: related.map(toCard),
    peers: peers.slice(0, 60).map(toCard),
  };
}

export async function getSlugs(): Promise<{
  tools: { slug: string; updatedAt: number }[];
  categories: string[];
}> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return {
    tools: publishedTools().map((tool) => ({ slug: tool.slug, updatedAt: tool.updatedAt })),
    categories: CATEGORY_SEEDS.map((category) => category.slug),
  };
}

export type RepoRow = {
  slug: string;
  name: string;
  tagline: string;
  categories: string[];
  pricingModel: PricingModel;
  licenseType: LicenseType;
  license: string | null;
  kind: ToolDoc["kind"] | null;
  hosting: ToolDoc["hosting"] | null;
  beginnerFriendly: boolean;
  docsUrl: string | null;
  officialUrl: string;
  statusNote: string | null;
  repoName: string;
  repo: RepoDetail | null;
};

/**
 * Every published tool backed by a public GitHub repository, with the full
 * repository snapshot. Powers the Open Source Explorer, release feed and
 * stack health monitor.
 */
export async function getRepositories(): Promise<RepoRow[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows: RepoRow[] = [];
  for (const tool of publishedTools()) {
    if (!tool.repo) continue;
    const repo = repoFor(tool);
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
              homepage: repo.homepage,
              stars: repo.stars,
              forks: repo.forks,
              openIssues: repo.openIssues,
              goodFirstIssues: repo.goodFirstIssues,
              helpWantedIssues: repo.helpWantedIssues,
              hasContributing: repo.hasContributing,
              language: repo.language,
              topics: repo.topics,
              licenseSpdx: repo.licenseSpdx,
              licenseName: repo.licenseName,
              archived: repo.archived,
              pushedAt: repo.pushedAt,
              commitsLast30d: repo.commitsLast30d,
              latestRelease: repo.latestRelease,
              fetchedAt: repo.fetchedAt,
              source: "graphql" as const,
            }
          : null,
    });
  }
  return rows.sort((a, b) => (b.repo?.stars ?? -1) - (a.repo?.stars ?? -1) || a.name.localeCompare(b.name));
}

export type RepoStatus = {
  total: number;
  newestFetchedAt: number | null;
  oldestFetchedAt: number | null;
  failing: number;
};

/** Freshness of the committed GitHub snapshot, for the transparency panel. */
export async function getRepoStatus(): Promise<RepoStatus> {
  const fetched = Object.values(SNAPSHOT)
    .filter((repo) => repo.found)
    .map((repo) => repo.fetchedAt);
  if (fetched.length === 0) return { total: 0, newestFetchedAt: null, oldestFetchedAt: null, failing: 0 };
  return {
    total: fetched.length,
    newestFetchedAt: Math.max(...fetched),
    oldestFetchedAt: Math.min(...fetched),
    failing: Object.values(SNAPSHOT).filter((repo) => !repo.found).length,
  };
}

/** The whole catalog in the compact shape interactive features use. */
export async function getSlimTools() {
  const [tools, categories] = await Promise.all([getAllTools(), getCategories()]);
  return slimTools(tools, categories);
}

export type ToolCardData = Awaited<ReturnType<typeof getAllTools>>[number];
