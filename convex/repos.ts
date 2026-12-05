import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { internalAction, internalMutation, internalQuery, query } from "./_generated/server";
import { releaseValidator } from "./schema";

/**
 * GitHub repository snapshots.
 *
 * Sources, in order of preference:
 *  1. scripts/github-sync.mts --push — full GraphQL snapshot from a developer
 *     machine via the GitHub CLI (no token stored anywhere).
 *  2. The hourly `refresh` cron below. With a GITHUB_TOKEN environment
 *     variable (a fine-grained token with public read access only) it uses
 *     GraphQL; without one it falls back to the unauthenticated REST API and
 *     refreshes a small rotating batch to stay inside the 60 requests/hour limit.
 *
 * Failures never erase the last good snapshot.
 */

const snapshotValidator = v.object({
  fullName: v.string(),
  canonicalName: v.string(),
  found: v.boolean(),
  description: v.union(v.string(), v.null()),
  homepage: v.union(v.string(), v.null()),
  stars: v.number(),
  forks: v.number(),
  openIssues: v.number(),
  goodFirstIssues: v.number(),
  helpWantedIssues: v.number(),
  hasContributing: v.boolean(),
  language: v.union(v.string(), v.null()),
  topics: v.array(v.string()),
  licenseSpdx: v.union(v.string(), v.null()),
  licenseName: v.union(v.string(), v.null()),
  archived: v.boolean(),
  isFork: v.boolean(),
  pushedAt: v.union(v.number(), v.null()),
  repoCreatedAt: v.union(v.number(), v.null()),
  commitsLast30d: v.union(v.number(), v.null()),
  latestRelease: v.union(releaseValidator, v.null()),
  fetchedAt: v.number(),
});

type Snapshot = typeof snapshotValidator.type;

const NAME_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

/** Full snapshots from GraphQL (CLI script or token-backed cron). */
export const upsertSnapshots = internalMutation({
  args: { repos: v.array(snapshotValidator), missing: v.optional(v.array(v.string())) },
  handler: async (ctx, { repos, missing = [] }) => {
    let inserted = 0;
    let updated = 0;
    for (const snap of repos) {
      if (!NAME_RE.test(snap.fullName)) continue;
      const existing = await ctx.db
        .query("repos")
        .withIndex("by_fullName", (q) => q.eq("fullName", snap.fullName))
        .unique();
      const doc = { ...snap, source: "graphql" as const, lastAttemptAt: snap.fetchedAt, lastError: undefined };
      if (existing) {
        await ctx.db.patch(existing._id, doc);
        updated++;
      } else {
        await ctx.db.insert("repos", doc);
        inserted++;
      }
    }
    // A definitive "not found" is recorded, but earlier statistics are kept so
    // a renamed or temporarily private repository doesn't lose its history.
    for (const fullName of missing) {
      const existing = await ctx.db
        .query("repos")
        .withIndex("by_fullName", (q) => q.eq("fullName", fullName))
        .unique();
      if (existing) {
        await ctx.db.patch(existing._id, { found: false, lastAttemptAt: Date.now(), lastError: "Repository not found on GitHub" });
      }
    }
    return { inserted, updated, missing: missing.length };
  },
});

/** Partial refresh from the REST API: only the fields REST returns cheaply. */
export const applyRestSnapshot = internalMutation({
  args: {
    fullName: v.string(),
    data: v.object({
      canonicalName: v.string(),
      description: v.union(v.string(), v.null()),
      homepage: v.union(v.string(), v.null()),
      stars: v.number(),
      forks: v.number(),
      openIssuesAndPrs: v.number(),
      language: v.union(v.string(), v.null()),
      topics: v.array(v.string()),
      licenseSpdx: v.union(v.string(), v.null()),
      licenseName: v.union(v.string(), v.null()),
      archived: v.boolean(),
      isFork: v.boolean(),
      pushedAt: v.union(v.number(), v.null()),
      repoCreatedAt: v.union(v.number(), v.null()),
      latestRelease: v.optional(v.union(releaseValidator, v.null())),
    }),
  },
  handler: async (ctx, { fullName, data }) => {
    const now = Date.now();
    const existing = await ctx.db
      .query("repos")
      .withIndex("by_fullName", (q) => q.eq("fullName", fullName))
      .unique();
    const { openIssuesAndPrs, latestRelease, ...rest } = data;
    if (existing) {
      await ctx.db.patch(existing._id, {
        ...rest,
        found: true,
        // REST counts pull requests as issues, so the GraphQL issue count is kept when present.
        openIssues: existing.source === "graphql" ? existing.openIssues : openIssuesAndPrs,
        ...(latestRelease !== undefined ? { latestRelease } : {}),
        fetchedAt: now,
        lastAttemptAt: now,
        lastError: undefined,
      });
    } else {
      await ctx.db.insert("repos", {
        ...rest,
        fullName,
        found: true,
        openIssues: openIssuesAndPrs,
        latestRelease: latestRelease ?? null,
        fetchedAt: now,
        source: "rest",
        lastAttemptAt: now,
      });
    }
  },
});

export const recordFailure = internalMutation({
  args: { fullNames: v.array(v.string()), error: v.string() },
  handler: async (ctx, { fullNames, error }) => {
    const now = Date.now();
    for (const fullName of fullNames) {
      const existing = await ctx.db
        .query("repos")
        .withIndex("by_fullName", (q) => q.eq("fullName", fullName))
        .unique();
      if (existing) await ctx.db.patch(existing._id, { lastAttemptAt: now, lastError: error.slice(0, 200) });
    }
  },
});

/** Repositories referenced by published tools, least recently attempted first. */
export const staleRepos = internalQuery({
  args: { limit: v.number() },
  handler: async (ctx, { limit }) => {
    const [tools, repos] = await Promise.all([
      ctx.db.query("tools").withIndex("by_status", (q) => q.eq("status", "published")).collect(),
      ctx.db.query("repos").collect(),
    ]);
    const byName = new Map(repos.map((r) => [r.fullName, r]));
    const names = [...new Set(tools.map((t) => t.repo).filter((r): r is string => Boolean(r && NAME_RE.test(r))))];
    const attempted = (name: string) => byName.get(name)?.lastAttemptAt ?? byName.get(name)?.fetchedAt ?? 0;
    return names.sort((a, b) => attempted(a) - attempted(b)).slice(0, limit);
  },
});

/** Transparency data for the UI: how fresh the repository statistics are. */
export const status = query({
  args: {},
  handler: async (ctx) => {
    const repos = await ctx.db.query("repos").collect();
    if (repos.length === 0) return { total: 0, newestFetchedAt: null, oldestFetchedAt: null, failing: 0 };
    const fetched = repos.map((r) => r.fetchedAt);
    return {
      total: repos.length,
      newestFetchedAt: Math.max(...fetched),
      oldestFetchedAt: Math.min(...fetched),
      failing: repos.filter((r) => r.lastError).length,
    };
  },
});

// ── Refresh (cron) ─────────────────────────────────────────

const USER_AGENT = "DeveloperAIStack-RepoRefresh (+https://github.com/harshal2007-tech/DeveloperAI-Stack)";

function graphqlFragment(alias: string, fullName: string, since: string) {
  const [owner, name] = fullName.split("/");
  return `${alias}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {
    nameWithOwner description homepageUrl stargazerCount forkCount isArchived isFork pushedAt createdAt
    primaryLanguage { name } licenseInfo { spdxId name }
    repositoryTopics(first: 12) { nodes { topic { name } } }
    issues(states: OPEN) { totalCount }
    goodFirst: issues(states: OPEN, labels: ["good first issue"]) { totalCount }
    helpWanted: issues(states: OPEN, labels: ["help wanted"]) { totalCount }
    latestRelease { tagName name publishedAt url }
    contributing: object(expression: "HEAD:CONTRIBUTING.md") { id }
    contributingGh: object(expression: "HEAD:.github/CONTRIBUTING.md") { id }
    defaultBranchRef { target { ... on Commit { history(since: ${JSON.stringify(since)}) { totalCount } } } }
  }`;
}

type GqlRepo = {
  nameWithOwner: string;
  description: string | null;
  homepageUrl: string | null;
  stargazerCount: number;
  forkCount: number;
  isArchived: boolean;
  isFork: boolean;
  pushedAt: string | null;
  createdAt: string | null;
  primaryLanguage: { name: string } | null;
  licenseInfo: { spdxId: string | null; name: string } | null;
  repositoryTopics: { nodes: { topic: { name: string } }[] };
  issues: { totalCount: number };
  goodFirst: { totalCount: number };
  helpWanted: { totalCount: number };
  latestRelease: { tagName: string; name: string | null; publishedAt: string; url: string } | null;
  contributing: { id: string } | null;
  contributingGh: { id: string } | null;
  defaultBranchRef: { target: { history?: { totalCount: number } } } | null;
};

function fromGraphql(fullName: string, r: GqlRepo, fetchedAt: number): Snapshot {
  const spdx = r.licenseInfo?.spdxId ?? null;
  return {
    fullName,
    canonicalName: r.nameWithOwner,
    found: true,
    description: r.description,
    homepage: r.homepageUrl || null,
    stars: r.stargazerCount,
    forks: r.forkCount,
    openIssues: r.issues.totalCount,
    goodFirstIssues: r.goodFirst.totalCount,
    helpWantedIssues: r.helpWanted.totalCount,
    hasContributing: Boolean(r.contributing || r.contributingGh),
    language: r.primaryLanguage?.name ?? null,
    topics: r.repositoryTopics.nodes.map((n) => n.topic.name),
    licenseSpdx: spdx && spdx !== "NOASSERTION" ? spdx : null,
    licenseName: r.licenseInfo?.name ?? null,
    archived: r.isArchived,
    isFork: r.isFork,
    pushedAt: r.pushedAt ? Date.parse(r.pushedAt) : null,
    repoCreatedAt: r.createdAt ? Date.parse(r.createdAt) : null,
    commitsLast30d: r.defaultBranchRef?.target.history?.totalCount ?? null,
    latestRelease: r.latestRelease
      ? { tag: r.latestRelease.tagName, name: r.latestRelease.name, publishedAt: Date.parse(r.latestRelease.publishedAt), url: r.latestRelease.url }
      : null,
    fetchedAt,
  };
}

export const refresh = internalAction({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const token = process.env.GITHUB_TOKEN;
    const names: string[] = await ctx.runQuery(internal.repos.staleRepos, { limit: limit ?? (token ? 120 : 25) });
    if (names.length === 0) return { mode: token ? "graphql" : "rest", refreshed: 0 };

    if (token) {
      const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      let refreshed = 0;
      for (let i = 0; i < names.length; i += 12) {
        const batch = names.slice(i, i + 12);
        const query = `query { ${batch.map((n, j) => graphqlFragment(`r${j}`, n, since)).join("\n")} }`;
        try {
          const res = await fetch("https://api.github.com/graphql", {
            method: "POST",
            headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": USER_AGENT },
            body: JSON.stringify({ query }),
          });
          if (!res.ok) throw new Error(`GitHub GraphQL responded ${res.status}`);
          const body = (await res.json()) as { data?: Record<string, GqlRepo | null> };
          const data = body.data ?? {};
          const fetchedAt = Date.now();
          const found = batch.flatMap((n, j) => (data[`r${j}`] ? [fromGraphql(n, data[`r${j}`]!, fetchedAt)] : []));
          // Only names GitHub explicitly answered with null count as missing.
          const missing = body.data ? batch.filter((_, j) => data[`r${j}`] === null) : [];
          await ctx.runMutation(internal.repos.upsertSnapshots, { repos: found, missing });
          refreshed += found.length;
        } catch (error) {
          await ctx.runMutation(internal.repos.recordFailure, { fullNames: batch, error: (error as Error).message });
          break; // stop on errors (often rate limits); the next run retries
        }
      }
      return { mode: "graphql", refreshed };
    }

    // Unauthenticated REST fallback: two requests per repository.
    let refreshed = 0;
    for (const fullName of names) {
      try {
        const res = await fetch(`https://api.github.com/repos/${fullName}`, {
          headers: { accept: "application/vnd.github+json", "user-agent": USER_AGENT },
        });
        if (res.status === 403 || res.status === 429) {
          await ctx.runMutation(internal.repos.recordFailure, { fullNames: [fullName], error: "GitHub rate limit reached" });
          break;
        }
        if (res.status === 404) {
          await ctx.runMutation(internal.repos.upsertSnapshots, { repos: [], missing: [fullName] });
          continue;
        }
        if (!res.ok) throw new Error(`GitHub REST responded ${res.status}`);
        const r = (await res.json()) as {
          full_name: string;
          description: string | null;
          homepage: string | null;
          stargazers_count: number;
          forks_count: number;
          open_issues_count: number;
          language: string | null;
          topics?: string[];
          license: { spdx_id: string | null; name: string } | null;
          archived: boolean;
          fork: boolean;
          pushed_at: string | null;
          created_at: string | null;
        };
        let latestRelease: Snapshot["latestRelease"] | undefined;
        const rel = await fetch(`https://api.github.com/repos/${fullName}/releases/latest`, {
          headers: { accept: "application/vnd.github+json", "user-agent": USER_AGENT },
        });
        if (rel.ok) {
          const j = (await rel.json()) as { tag_name: string; name: string | null; published_at: string; html_url: string };
          latestRelease = { tag: j.tag_name, name: j.name, publishedAt: Date.parse(j.published_at), url: j.html_url };
        } else if (rel.status === 404) {
          latestRelease = null;
        }
        const spdx = r.license?.spdx_id ?? null;
        await ctx.runMutation(internal.repos.applyRestSnapshot, {
          fullName,
          data: {
            canonicalName: r.full_name,
            description: r.description,
            homepage: r.homepage || null,
            stars: r.stargazers_count,
            forks: r.forks_count,
            openIssuesAndPrs: r.open_issues_count,
            language: r.language,
            topics: r.topics ?? [],
            licenseSpdx: spdx && spdx !== "NOASSERTION" ? spdx : null,
            licenseName: r.license?.name ?? null,
            archived: r.archived,
            isFork: r.fork,
            pushedAt: r.pushed_at ? Date.parse(r.pushed_at) : null,
            repoCreatedAt: r.created_at ? Date.parse(r.created_at) : null,
            latestRelease,
          },
        });
        refreshed++;
        if (res.headers.get("x-ratelimit-remaining") === "0") break;
      } catch (error) {
        await ctx.runMutation(internal.repos.recordFailure, { fullNames: [fullName], error: (error as Error).message });
      }
    }
    return { mode: "rest", refreshed };
  },
});

export type RepoDoc = Doc<"repos">;
