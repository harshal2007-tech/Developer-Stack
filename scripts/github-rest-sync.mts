/**
 * Fetches GitHub REST API data category by category and writes a separate,
 * additive overlay for the Open Source Explorer.
 *
 *   npm run sync:github-api
 *   npm run sync:github-api -- --auto-new --pages 3
 *   npm run sync:github-api -- --enrich-existing --refresh
 *   npm run sync:github-api -- --categories frontend,database --dry-run
 *
 * The script never edits `src/data/repos.snapshot.json`. Existing catalog
 * repositories are enriched in the overlay; genuinely new repositories are
 * only added after their details (latest release, 30-day commits and starter
 * issues) have been fetched, so the UI never turns "not fetched" into "none".
 *
 * Optional authentication:
 *   GITHUB_TOKEN=... npm run sync:github-api
 *
 * The token is read only from the environment, used only for api.github.com,
 * and never written to the overlay or its cache.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CATEGORIES, TOOLS } from "../convex/data/index.ts";
import type { GitHubApiRelease, GitHubApiRepository, GitHubApiSnapshot } from "../src/lib/github-api-types.ts";
import {
  GitHubAuthError,
  GitHubRateLimitError,
  GitHubRestClient,
  timestamp,
  type GitHubRepo,
} from "./lib/github-rest.mts";
import { AI_CATEGORIES, AUTO_QUALITY, CATEGORY_SYNC } from "./lib/github-rest-config.mts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SNAPSHOT_PATH = join(ROOT, "src/data/repos.snapshot.json");
const DAY = 24 * 60 * 60 * 1000;

const args = process.argv.slice(2);
const has = (flag: string) => args.includes(flag);
const opt = (flag: string) => {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
};
const intArg = (flag: string, fallback: number, min: number, max: number) => {
  const raw = opt(flag);
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? Math.min(max, Math.max(min, Math.floor(value))) : fallback;
};

if (has("--help") || has("-h")) {
  console.log(`GitHub REST sync

Options:
  --out <file>                 output overlay (default src/data/github-api.snapshot.json)
  --cache-dir <dir>            HTTP cache (default .cache/github-rest)
  --pages <n>                  search pages per category (default 2)
  --max-new-per-category <n>   reviewed/auto additions per category (default 1)
  --categories <a,b>           limit to specific category slugs
  --auto-new                   opt in to the quality-gated automatic candidates
  --enrich-existing            refresh all 318 existing repos, not just search matches
  --refresh                    revalidate cached HTTP responses
  --no-cache                   disable the disk HTTP cache
  --max-wait <seconds>         longest rate-limit wait before stopping (default 90)
  --dry-run                    print the result without writing
`);
  process.exit(0);
}

type ExistingEntry = {
  requestedFullName: string;
  categories: string[];
};

type SnapshotRepo = { canonicalName: string; found: boolean };
type RawSnapshot = Record<string, SnapshotRepo>;

type Discovered = {
  repo: GitHubRepo;
  categories: Set<string>;
  existing?: ExistingEntry;
  selected: boolean;
  selection: "curated" | "auto";
};

const warnings: string[] = [];
const warn = (message: string) => {
  if (!warnings.includes(message)) warnings.push(message);
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function unique(values: Iterable<string>) {
  return [...new Set(values)].filter(Boolean);
}

function loadJson<T>(path: string): T | null {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T;
  } catch {
    return null;
  }
}

const rawSnapshot = loadJson<RawSnapshot>(SNAPSHOT_PATH);
if (!rawSnapshot) {
  console.error(`Could not read ${SNAPSHOT_PATH}; the sync needs the existing snapshot as its reference.`);
  process.exit(1);
}

const existingEntries = new Map<string, ExistingEntry>();
const existingByName = new Map<string, ExistingEntry>();

for (const tool of TOOLS) {
  if (!tool.repo) continue;
  const key = normalize(tool.repo);
  const entry = existingEntries.get(key);
  if (entry) {
    entry.categories = unique([...entry.categories, ...tool.categories]);
  } else {
    existingEntries.set(key, { requestedFullName: tool.repo, categories: [...tool.categories] });
  }
}

for (const [requested, snapshot] of Object.entries(rawSnapshot)) {
  const entry = existingEntries.get(normalize(requested));
  if (entry && snapshot.canonicalName) existingByName.set(normalize(snapshot.canonicalName), entry);
}

const outPath = resolve(ROOT, opt("--out") ?? "src/data/github-api.snapshot.json");
const cacheDir = has("--no-cache") ? undefined : resolve(ROOT, opt("--cache-dir") ?? ".cache/github-rest");
const pagesPerCategory = intArg("--pages", 2, 1, 10);
const maxNewPerCategory = intArg("--max-new-per-category", 1, 0, 10);
const maxWaitMs = intArg("--max-wait", 90, 5, 3_600) * 1_000;
const autoNew = has("--auto-new");
const enrichExisting = has("--enrich-existing");
const refresh = has("--refresh");
const dryRun = has("--dry-run");
const token = process.env.GITHUB_TOKEN?.trim() || undefined;

const requestedCategories = (opt("--categories") ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);
const categorySlugs = requestedCategories.length ? requestedCategories : Object.keys(CATEGORY_SYNC);
for (const slug of categorySlugs) {
  if (!CATEGORY_SYNC[slug]) warn(`Unknown category "${slug}" ignored.`);
}
const activeCategories = categorySlugs.filter((slug) => Boolean(CATEGORY_SYNC[slug]));
const knownCategories = new Set(CATEGORIES.map((category) => category.slug));

let previous: GitHubApiSnapshot | null = null;
if (existsSync(outPath)) {
  const parsed = loadJson<GitHubApiSnapshot>(outPath);
  if (parsed && parsed.version === 1 && parsed.source === "github-rest" && parsed.repositories && typeof parsed.repositories === "object") {
    previous = parsed;
  } else {
    warn(`Ignored an invalid previous overlay at ${outPath}.`);
  }
}

const previousById = new Map<string, GitHubApiRepository>();
for (const [key, record] of Object.entries(previous?.repositories ?? {})) {
  if (!record || !Number.isFinite(record.id)) continue;
  previousById.set(String(record.id), record);
  if (key !== String(record.id)) warn(`Previous overlay had repository ${record.id} under key "${key}"; re-keyed by id.`);
}

function matchExisting(repo: GitHubRepo): ExistingEntry | undefined {
  const prior = previousById.get(String(repo.id));
  if (prior?.existingCatalogRepo && prior.requestedFullName) {
    const byPrior = existingEntries.get(normalize(prior.requestedFullName));
    if (byPrior) return byPrior;
  }
  return existingByName.get(normalize(repo.full_name));
}

function coreRecord(
  repo: GitHubRepo,
  options: {
    requestedFullName: string | null;
    categories: string[];
    selection: GitHubApiRepository["selection"];
    existing: boolean;
    fetchedAt: number;
  },
): GitHubApiRepository {
  const licenseSpdx = repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" ? repo.license.spdx_id : null;
  return {
    id: repo.id,
    fullName: repo.full_name,
    requestedFullName: options.requestedFullName,
    owner: repo.owner.login,
    name: repo.name,
    htmlUrl: repo.html_url,
    description: repo.description,
    homepage: repo.homepage,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    openIssues: Number.isFinite(repo.open_issues_count) ? repo.open_issues_count : null,
    openIssuesIncludesPullRequests: true,
    goodFirstIssues: null,
    helpWantedIssues: null,
    hasContributing: null,
    language: repo.language,
    topics: repo.topics ?? [],
    licenseSpdx,
    licenseName: repo.license?.name ?? null,
    archived: repo.archived,
    isFork: repo.fork,
    repoCreatedAt: timestamp(repo.created_at),
    updatedAt: timestamp(repo.updated_at),
    pushedAt: timestamp(repo.pushed_at),
    commitsLast30d: null,
    latestRelease: null,
    categories: unique(options.categories.filter((category) => knownCategories.has(category))),
    discoveredIn: unique(options.categories),
    existingCatalogRepo: options.existing,
    selection: options.selection,
    fetchedAt: options.fetchedAt,
    detailsFetchedAt: null,
  };
}

function mergeRecord(previousRecord: GitHubApiRepository | undefined, next: GitHubApiRepository): GitHubApiRepository {
  if (!previousRecord) return next;
  const hasDetails = next.detailsFetchedAt !== null;
  return {
    ...previousRecord,
    ...next,
    // A search-only refresh must not erase details that a previous run fetched.
    goodFirstIssues: hasDetails ? next.goodFirstIssues : previousRecord.goodFirstIssues,
    helpWantedIssues: hasDetails ? next.helpWantedIssues : previousRecord.helpWantedIssues,
    commitsLast30d: hasDetails ? next.commitsLast30d : previousRecord.commitsLast30d,
    latestRelease: hasDetails ? next.latestRelease : previousRecord.latestRelease,
    hasContributing: next.hasContributing ?? previousRecord.hasContributing,
    detailsFetchedAt: next.detailsFetchedAt ?? previousRecord.detailsFetchedAt,
    requestedFullName: next.requestedFullName ?? previousRecord.requestedFullName,
    categories: unique([...previousRecord.categories, ...next.categories]),
    discoveredIn: unique([...previousRecord.discoveredIn, ...next.discoveredIn]),
    existingCatalogRepo: previousRecord.existingCatalogRepo || next.existingCatalogRepo,
    selection: previousRecord.existingCatalogRepo || next.existingCatalogRepo
      ? "existing"
      : previousRecord.selection === "curated"
        ? "curated"
        : next.selection,
    fetchedAt: Math.max(previousRecord.fetchedAt, next.fetchedAt),
  };
}

function autoQuality(repo: GitHubRepo, category: string) {
  const full = normalize(repo.full_name);
  if (repo.archived || repo.fork) return false;
  if (!repo.license?.spdx_id || repo.license.spdx_id === "NOASSERTION") return false;
  if (!repo.description || repo.description.trim().length < AUTO_QUALITY.minDescriptionLength) return false;
  if (repo.stargazers_count < AUTO_QUALITY.minStars || repo.forks_count < AUTO_QUALITY.minForks) return false;
  if ((repo.topics?.length ?? 0) < AUTO_QUALITY.minTopics) return false;
  const pushedAt = timestamp(repo.pushed_at);
  const createdAt = timestamp(repo.created_at);
  if (pushedAt === null || Date.now() - pushedAt > AUTO_QUALITY.maxDaysSincePush * DAY) return false;
  if (createdAt === null || Date.now() - createdAt < AUTO_QUALITY.minAgeDays * DAY) return false;
  if (!AI_CATEGORIES.has(category) && AUTO_QUALITY.aiTerms.test(`${repo.name} ${repo.description} ${(repo.topics ?? []).join(" ")}`)) {
    return false;
  }
  if (category !== "learning" && AUTO_QUALITY.listLike.test(`${repo.name} ${repo.description}`)) return false;
  if (/(awesome|skills?|roadmap|tutorial|course|examples?|cheat.?sheet)/i.test(full)) return false;
  return true;
}

function releaseFrom(raw: Awaited<ReturnType<GitHubRestClient["latestRelease"]>>): GitHubApiRelease | null {
  if (!raw) return null;
  const publishedAt = timestamp(raw.published_at);
  if (publishedAt === null) {
    warn(`Release ${raw.tag_name} has no published_at; it was not counted.`);
    return null;
  }
  return { tag: raw.tag_name, name: raw.name, publishedAt, url: raw.html_url };
}

async function enrichNew(
  repo: GitHubRepo,
  categories: string[],
  selection: "curated" | "auto",
): Promise<GitHubApiRepository | null> {
  const detail = (await client.repository(repo.owner.login, repo.name)) ?? repo;
  const now = Date.now();
  const record = coreRecord(detail, {
    requestedFullName: null,
    categories,
    selection,
    existing: false,
    fetchedAt: now,
  });

  // This endpoint is the one field where "not fetched" would visibly become
  // "None", so a non-404 failure skips the repository rather than guessing.
  let latestRelease: GitHubApiRelease | null;
  try {
    latestRelease = releaseFrom(await client.latestRelease(detail.owner.login, detail.name));
  } catch (error) {
    if (error instanceof GitHubRateLimitError || error instanceof GitHubAuthError) throw error;
    warn(`Could not verify the latest release for ${detail.full_name}: ${(error as Error).message}`);
    return null;
  }

  const since = new Date(Date.now() - 30 * DAY).toISOString();
  let commitsLast30d: number | null = null;
  let goodFirstIssues: number | null = null;
  let helpWantedIssues: number | null = null;

  try {
    commitsLast30d = await client.countCommitsSince(detail.owner.login, detail.name, since);
  } catch (error) {
    if (error instanceof GitHubRateLimitError || error instanceof GitHubAuthError) throw error;
    warn(`Commit count unavailable for ${detail.full_name}; left unknown.`);
  }
  try {
    goodFirstIssues = await client.countIssuesWithLabel(detail.owner.login, detail.name, "good first issue");
  } catch (error) {
    if (error instanceof GitHubRateLimitError || error instanceof GitHubAuthError) throw error;
    warn(`Good-first-issue count unavailable for ${detail.full_name}; left unknown.`);
  }
  try {
    helpWantedIssues = await client.countIssuesWithLabel(detail.owner.login, detail.name, "help wanted");
  } catch (error) {
    if (error instanceof GitHubRateLimitError || error instanceof GitHubAuthError) throw error;
    warn(`Help-wanted count unavailable for ${detail.full_name}; left unknown.`);
  }

  return {
    ...record,
    goodFirstIssues,
    helpWantedIssues,
    commitsLast30d,
    latestRelease,
    detailsFetchedAt: now,
  };
}

const client = new GitHubRestClient({
  token,
  cacheDir,
  refresh,
  maxWaitMs,
  userAgent: "developer-ai-stack-rest-sync (+https://github.com/harshal2007-tech/DeveloperAI-Stack)",
});

const discovered = new Map<number, Discovered>();
const nameIndex = new Map<string, number>();
const categoryCandidates = new Map<string, number>();
const categorySelected = new Map<string, Set<string>>();
const searchStats = new Map<string, { totalCount: number; pagesFetched: number }>();

function observe(repo: GitHubRepo, category: string): Discovered {
  const full = normalize(repo.full_name);
  const priorId = nameIndex.get(full);
  if (priorId && priorId !== repo.id) {
    warn(`GitHub returned ${repo.full_name} as both id ${priorId} and ${repo.id}; kept id ${priorId}.`);
    const prior = discovered.get(priorId)!;
    prior.categories.add(category);
    return prior;
  }
  const existing = matchExisting(repo);
  const current = discovered.get(repo.id);
  if (current) {
    current.categories.add(category);
    if (existing && !current.existing) current.existing = existing;
    return current;
  }
  const item: Discovered = {
    repo,
    categories: new Set([category]),
    existing,
    selected: false,
    selection: "auto",
  };
  discovered.set(repo.id, item);
  nameIndex.set(normalize(repo.full_name), repo.id);
  return item;
}

function markSelected(item: Discovered, category: string, selection: "curated" | "auto") {
  if (item.existing) return;
  item.selected = true;
  item.selection = item.selection === "curated" ? "curated" : selection;
  item.categories.add(category);
  const set = categorySelected.get(category) ?? new Set<string>();
  set.add(item.repo.full_name);
  categorySelected.set(category, set);
}

let stopForLimit = false;
let searchPages = 0;

for (const category of activeCategories) {
  if (stopForLimit) break;
  const config = CATEGORY_SYNC[category];
  const preferred = new Set(config.preferred.map(normalize));
  const preferredSeen = new Set<string>();
  const autoIds: number[] = [];
  let page = 1;
  let pagesFetched = 0;
  let totalCount = 0;
  let candidates = 0;

  while (pagesFetched < pagesPerCategory && !stopForLimit) {
    try {
      const result = await client.searchRepositories(config.query, { page, perPage: 100 });
      searchPages++;
      pagesFetched++;
      totalCount = result.totalCount;
      for (const repo of result.items) {
        candidates++;
        const item = observe(repo, category);
        const full = normalize(repo.full_name);
        if (preferred.has(full)) preferredSeen.add(full);
        if (!item.existing && !preferred.has(full)) autoIds.push(repo.id);
        if (!item.existing && preferred.has(full)) markSelected(item, category, "curated");
      }
      if (!result.nextPage || result.nextPage === page) break;
      page = result.nextPage;
    } catch (error) {
      if (error instanceof GitHubRateLimitError || error instanceof GitHubAuthError) {
        warn(`${category}: ${error.message}`);
        stopForLimit = true;
        break;
      }
      warn(`${category} search failed: ${(error as Error).message}`);
      break;
    }
  }

  // A reviewed repository can be outside the first pages (or renamed). Look it
  // up directly so the sync is not at the mercy of search ranking.
  for (const name of config.preferred) {
    if (stopForLimit || preferredSeen.has(normalize(name))) continue;
    const [owner, repoName] = name.split("/");
    if (!owner || !repoName) {
      warn(`Invalid preferred repository "${name}".`);
      continue;
    }
    try {
      const repo = await client.repository(owner, repoName);
      if (!repo) {
        warn(`Preferred repository ${name} was not found.`);
        continue;
      }
      if (repo.archived || repo.fork) {
        warn(`Preferred repository ${name} is archived or a fork; skipped.`);
        continue;
      }
      const item = observe(repo, category);
      if (item.existing) {
        categoryCandidates.set(category, (categoryCandidates.get(category) ?? 0) + 1);
      } else {
        markSelected(item, category, "curated");
      }
    } catch (error) {
      if (error instanceof GitHubRateLimitError || error instanceof GitHubAuthError) {
        warn(`${category}: ${error.message}`);
        stopForLimit = true;
        break;
      }
      warn(`Preferred repository ${name} lookup failed: ${(error as Error).message}`);
    }
  }

  if (autoNew && !stopForLimit) {
    const selectedCount = categorySelected.get(category)?.size ?? 0;
    if (selectedCount < maxNewPerCategory) {
      const candidatesForAuto = unique(autoIds.map(String))
        .map((id) => discovered.get(Number(id)))
        .filter((item): item is Discovered => Boolean(item) && !item!.existing && !item!.selected)
        .filter((item) => autoQuality(item.repo, category))
        .sort((a, b) => b.repo.stargazers_count - a.repo.stargazers_count);
      for (const item of candidatesForAuto) {
        if ((categorySelected.get(category)?.size ?? 0) >= maxNewPerCategory) break;
        markSelected(item, category, "auto");
      }
    }
  }

  categoryCandidates.set(category, candidates);
  searchStats.set(category, { totalCount, pagesFetched });
  if (!categorySelected.has(category)) categorySelected.set(category, new Set());
}

// Start from the previous overlay so a failed or rate-limited run never erases
// repositories that an earlier run verified.
const records = new Map<string, GitHubApiRepository>();
for (const [id, record] of previousById) records.set(id, record);

const fetchedExisting = new Set<string>();
for (const item of discovered.values()) {
  if (!item.existing) continue;
  const record = coreRecord(item.repo, {
    requestedFullName: item.existing.requestedFullName,
    categories: [...item.existing.categories, ...item.categories],
    selection: "existing",
    existing: true,
    fetchedAt: Date.now(),
  });
  records.set(String(record.id), mergeRecord(records.get(String(record.id)), record));
  fetchedExisting.add(normalize(item.existing.requestedFullName));
}

let addedNew = 0;
for (const item of discovered.values()) {
  if (!item.selected || item.existing) continue;
  if (stopForLimit) break;
  try {
    const enriched = await enrichNew(item.repo, [...item.categories], item.selection);
    if (enriched) {
      records.set(String(enriched.id), mergeRecord(records.get(String(enriched.id)), enriched));
      addedNew++;
    } else {
      const prior = records.get(String(item.repo.id));
      if (prior) {
        records.set(String(prior.id), mergeRecord(prior, coreRecord(item.repo, {
          requestedFullName: prior.requestedFullName,
          categories: [...prior.categories, ...item.categories],
          selection: prior.selection,
          existing: prior.existingCatalogRepo,
          fetchedAt: Date.now(),
        })));
      }
    }
  } catch (error) {
    if (error instanceof GitHubRateLimitError || error instanceof GitHubAuthError) {
      warn(`${item.repo.full_name}: ${error.message}`);
      stopForLimit = true;
      break;
    }
    warn(`Could not add ${item.repo.full_name}: ${(error as Error).message}`);
    const prior = records.get(String(item.repo.id));
    if (prior) {
      records.set(String(prior.id), mergeRecord(prior, coreRecord(item.repo, {
        requestedFullName: prior.requestedFullName,
        categories: [...prior.categories, ...item.categories],
        selection: prior.selection,
        existing: prior.existingCatalogRepo,
        fetchedAt: Date.now(),
      })));
    }
  }
}

let enrichedExisting = 0;
if (enrichExisting && !stopForLimit) {
  for (const entry of existingEntries.values()) {
    if (stopForLimit) break;
    if (fetchedExisting.has(normalize(entry.requestedFullName))) continue;
    const [owner, repoName] = entry.requestedFullName.split("/");
    if (!owner || !repoName) continue;
    try {
      const repo = await client.repository(owner, repoName);
      if (!repo) {
        warn(`Existing repository ${entry.requestedFullName} was not found by the REST API; kept the snapshot.`);
        continue;
      }
      const record = coreRecord(repo, {
        requestedFullName: entry.requestedFullName,
        categories: entry.categories,
        selection: "existing",
        existing: true,
        fetchedAt: Date.now(),
      });
      records.set(String(record.id), mergeRecord(records.get(String(record.id)), record));
      enrichedExisting++;
    } catch (error) {
      if (error instanceof GitHubRateLimitError || error instanceof GitHubAuthError) {
        warn(`${entry.requestedFullName}: ${error.message}`);
        stopForLimit = true;
        break;
      }
      warn(`Could not enrich ${entry.requestedFullName}; kept the snapshot.`);
    }
  }
}

const categories: GitHubApiSnapshot["categories"] = {};
for (const category of activeCategories) {
  const config = CATEGORY_SYNC[category];
  categories[category] = {
    query: config.query,
    fetchedAt: Date.now(),
    totalCount: 0,
    pagesFetched: 0,
    candidates: categoryCandidates.get(category) ?? 0,
    selected: [...(categorySelected.get(category) ?? new Set<string>())],
  };
}

// Keep the search totals from the run rather than inventing them.
for (const category of activeCategories) {
  const summary = categories[category];
  const stats = searchStats.get(category);
  if (summary && stats) {
    summary.totalCount = stats.totalCount;
    summary.pagesFetched = stats.pagesFetched;
  }
}

const sortedRepositories: Record<string, GitHubApiRepository> = {};
for (const record of [...records.values()].sort((a, b) => a.id - b.id)) {
  sortedRepositories[String(record.id)] = record;
}

const overlay: GitHubApiSnapshot = {
  version: 1,
  source: "github-rest",
  generatedAt: Date.now(),
  authenticated: Boolean(token),
  categories,
  repositories: sortedRepositories,
  warnings: unique(warnings).slice(0, 100),
};

const existingMatched = [...records.values()].filter((record) => record.existingCatalogRepo).length;
const newRecords = [...records.values()].filter((record) => !record.existingCatalogRepo);
const curated = newRecords.filter((record) => record.selection === "curated").length;
const auto = newRecords.filter((record) => record.selection === "auto").length;

console.log(`GitHub REST sync ${token ? "(authenticated)" : "(unauthenticated)"}`);
console.log(`  categories: ${activeCategories.length}, search pages fetched: ${searchPages}`);
console.log(`  existing repos matched: ${existingMatched}/${existingEntries.size}`);
console.log(`  new repos: ${newRecords.length} (${curated} reviewed, ${auto} automatic)`);
console.log(`  enrichment passes: ${enrichedExisting} existing, ${addedNew} new with details`);
if (warnings.length) {
  console.log(`  warnings: ${warnings.length}`);
  for (const warning of warnings.slice(0, 8)) console.log(`    - ${warning}`);
  if (warnings.length > 8) console.log(`    … ${warnings.length - 8} more in the overlay`);
}
const coreRate = client.rateLimit("core");
const searchRate = client.rateLimit("search");
if (coreRate.remaining !== null) console.log(`  core rate remaining: ${coreRate.remaining}/${coreRate.limit ?? "?"}`);
if (searchRate.remaining !== null) console.log(`  search rate remaining: ${searchRate.remaining}/${searchRate.limit ?? "?"}`);

if (dryRun) {
  console.log("Dry run: nothing written.");
} else {
  await mkdir(dirname(outPath), { recursive: true });
  const temp = `${outPath}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(overlay, null, 2), "utf8");
  await rename(temp, outPath);
  console.log(`  wrote: ${outPath}`);
}
