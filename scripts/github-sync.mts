/**
 * Fetches public repository metadata from the GitHub GraphQL API through the
 * local GitHub CLI (`gh api graphql`). The token never leaves gh's keyring, is
 * never written to disk and is only sent to api.github.com.
 *
 *   npx tsx scripts/github-sync.mts                    # every catalog repo → .cache/github.json
 *   npx tsx scripts/github-sync.mts --repos a/b,c/d    # ad-hoc lookup
 *   npx tsx scripts/github-sync.mts --repos-file f.txt # one owner/name per line
 *   npx tsx scripts/github-sync.mts --print            # also print a summary table
 *   npx tsx scripts/github-sync.mts --push [--prod]    # also upsert into Convex
 *
 * Statistics are stored with the time they were fetched; nothing is invented.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type RepoSnapshot = {
  fullName: string; // as requested (owner/name)
  canonicalName: string; // as GitHub reports it now (differs after a rename)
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
  latestRelease: { tag: string; name: string | null; publishedAt: number; url: string } | null;
  fetchedAt: number;
};

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = join(ROOT, ".cache");
const BATCH = 12;
const NAME_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

const args = process.argv.slice(2);
const has = (flag: string) => args.includes(flag);
const opt = (flag: string) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};

async function catalogRepos(): Promise<string[]> {
  const data = await import("../convex/data/index.ts");
  const names = new Set<string>();
  for (const tool of data.TOOLS) if (tool.repo) names.add(tool.repo);
  for (const project of data.OSS_PROJECTS ?? []) names.add(project.repo);
  return [...names];
}

function repoFragment(alias: string, fullName: string, since: string) {
  const [owner, name] = fullName.split("/");
  return `${alias}: repository(owner: "${owner}", name: "${name}") {
    nameWithOwner description homepageUrl stargazerCount forkCount isArchived isFork pushedAt createdAt
    primaryLanguage { name }
    licenseInfo { spdxId name }
    repositoryTopics(first: 12) { nodes { topic { name } } }
    issues(states: OPEN) { totalCount }
    goodFirst: issues(states: OPEN, labels: ["good first issue"]) { totalCount }
    helpWanted: issues(states: OPEN, labels: ["help wanted"]) { totalCount }
    latestRelease { tagName name publishedAt url }
    contributing: object(expression: "HEAD:CONTRIBUTING.md") { id }
    contributingGh: object(expression: "HEAD:.github/CONTRIBUTING.md") { id }
    defaultBranchRef { target { ... on Commit { history(since: "${since}") { totalCount } } } }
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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Runs a query, retrying gateway timeouts (GitHub answers those with HTML). */
async function runGraphqlWithRetry(query: string): Promise<Record<string, GqlRepo | null> | null> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return runGraphql(query);
    } catch (error) {
      if (attempt === 3) {
        console.warn(`\nBatch failed after retries: ${(error as Error).message.slice(0, 120)}`);
        return null;
      }
      await sleep(2000 * attempt);
    }
  }
  return null;
}

function runGraphql(query: string): Record<string, GqlRepo | null> {
  const dir = join(tmpdir(), `das-gh-${process.pid}`);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "query.graphql");
  writeFileSync(file, query);
  try {
    let stdout: string;
    try {
      stdout = execFileSync("gh", ["api", "graphql", "-F", `query=@${file}`], {
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (error) {
      // gh exits non-zero when any alias fails (e.g. NOT_FOUND) but still
      // prints the partial response, which is what we want.
      const out = (error as { stdout?: string }).stdout;
      if (!out) throw error;
      stdout = out;
    }
    const parsed = JSON.parse(stdout) as { data?: Record<string, GqlRepo | null> };
    return parsed.data ?? {};
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function toSnapshot(fullName: string, repo: GqlRepo | null, fetchedAt: number): RepoSnapshot {
  if (!repo) {
    return {
      fullName,
      canonicalName: fullName,
      found: false,
      description: null,
      homepage: null,
      stars: 0,
      forks: 0,
      openIssues: 0,
      goodFirstIssues: 0,
      helpWantedIssues: 0,
      hasContributing: false,
      language: null,
      topics: [],
      licenseSpdx: null,
      licenseName: null,
      archived: false,
      isFork: false,
      pushedAt: null,
      repoCreatedAt: null,
      commitsLast30d: null,
      latestRelease: null,
      fetchedAt,
    };
  }
  const spdx = repo.licenseInfo?.spdxId ?? null;
  return {
    fullName,
    canonicalName: repo.nameWithOwner,
    found: true,
    description: repo.description,
    homepage: repo.homepageUrl || null,
    stars: repo.stargazerCount,
    forks: repo.forkCount,
    openIssues: repo.issues.totalCount,
    goodFirstIssues: repo.goodFirst.totalCount,
    helpWantedIssues: repo.helpWanted.totalCount,
    hasContributing: Boolean(repo.contributing || repo.contributingGh),
    language: repo.primaryLanguage?.name ?? null,
    topics: repo.repositoryTopics.nodes.map((n) => n.topic.name),
    // GitHub reports unrecognised licence files as NOASSERTION.
    licenseSpdx: spdx && spdx !== "NOASSERTION" ? spdx : null,
    licenseName: repo.licenseInfo?.name ?? null,
    archived: repo.isArchived,
    isFork: repo.isFork,
    pushedAt: repo.pushedAt ? Date.parse(repo.pushedAt) : null,
    repoCreatedAt: repo.createdAt ? Date.parse(repo.createdAt) : null,
    commitsLast30d: repo.defaultBranchRef?.target.history?.totalCount ?? null,
    latestRelease: repo.latestRelease
      ? {
          tag: repo.latestRelease.tagName,
          name: repo.latestRelease.name,
          publishedAt: Date.parse(repo.latestRelease.publishedAt),
          url: repo.latestRelease.url,
        }
      : null,
    fetchedAt,
  };
}

async function fetchBatch(batch: string[], since: string): Promise<RepoSnapshot[]> {
  const query = `query { ${batch.map((n, j) => repoFragment(`r${j}`, n, since)).join("\n")} }`;
  const data = await runGraphqlWithRetry(query);
  if (data === null) {
    // Split a batch that keeps timing out; a single repo that still fails is
    // skipped (not recorded as missing) so a flaky request never erases data.
    if (batch.length === 1) return [];
    const mid = Math.ceil(batch.length / 2);
    return [...(await fetchBatch(batch.slice(0, mid), since)), ...(await fetchBatch(batch.slice(mid), since))];
  }
  const fetchedAt = Date.now();
  return batch.map((n, j) => toSnapshot(n, data[`r${j}`] ?? null, fetchedAt));
}

export async function fetchRepos(names: string[]): Promise<RepoSnapshot[]> {
  const valid = names.filter((n) => NAME_RE.test(n));
  const invalid = names.filter((n) => !NAME_RE.test(n));
  if (invalid.length) console.warn(`Skipping invalid names: ${invalid.join(", ")}`);
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const results: RepoSnapshot[] = [];
  for (let i = 0; i < valid.length; i += BATCH) {
    results.push(...(await fetchBatch(valid.slice(i, i + BATCH), since)));
    process.stdout.write(`Fetched ${Math.min(i + BATCH, valid.length)}/${valid.length}\r`);
  }
  process.stdout.write("\n");
  const skipped = valid.length - results.length;
  if (skipped) console.warn(`${skipped} repositories could not be fetched this run and were left unchanged.`);
  return results;
}

function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

function printTable(rows: RepoSnapshot[]) {
  for (const r of rows) {
    if (!r.found) {
      console.log(`MISSING  ${r.fullName}`);
      continue;
    }
    const pushed = r.pushedAt ? new Date(r.pushedAt).toISOString().slice(0, 10) : "-";
    const flags = [r.archived ? "ARCHIVED" : "", r.canonicalName !== r.fullName ? `→${r.canonicalName}` : ""]
      .filter(Boolean)
      .join(" ");
    console.log(
      [
        r.fullName,
        compact(r.stars),
        r.licenseSpdx ?? `?(${r.licenseName ?? "none"})`,
        pushed,
        r.latestRelease?.tag ?? "-",
        flags,
        (r.description ?? "").slice(0, 70),
      ].join(" | "),
    );
  }
}

function pushToConvex(rows: RepoSnapshot[], prod: boolean) {
  const convexBin = join(ROOT, "node_modules", "convex", "bin", "main.js");
  const found = rows.filter((r) => r.found);
  const missing = rows.filter((r) => !r.found).map((r) => r.fullName);
  for (let i = 0; i < found.length; i += 15) {
    const payload = JSON.stringify({ repos: found.slice(i, i + 15), missing: i === 0 ? missing : [] });
    // Invoked without a shell, so the JSON payload is passed as a single argument.
    execFileSync(process.execPath, [convexBin, "run", "repos:upsertSnapshots", payload, ...(prod ? ["--prod"] : [])], {
      cwd: ROOT,
      stdio: ["ignore", "ignore", "inherit"],
    });
    process.stdout.write(`Pushed ${Math.min(i + 15, found.length)}/${found.length}\r`);
  }
  process.stdout.write("\n");
}

async function main() {
  let names: string[];
  const list = opt("--repos");
  const file = opt("--repos-file");
  if (list) names = list.split(",").map((s) => s.trim()).filter(Boolean);
  else if (file) names = readFileSync(file, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"));
  else names = await catalogRepos();
  names = [...new Set(names)];

  const rows = await fetchRepos(names);
  mkdirSync(CACHE_DIR, { recursive: true });
  const out = opt("--out") ?? join(CACHE_DIR, "github.json");
  const previous: Record<string, RepoSnapshot> = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
  for (const r of rows) previous[r.fullName] = r;
  writeFileSync(out, JSON.stringify(previous, null, 1));

  const missing = rows.filter((r) => !r.found);
  console.log(`${rows.length - missing.length} found, ${missing.length} missing → ${out}`);
  if (has("--print")) printTable(rows);
  else if (missing.length) console.log(`Missing: ${missing.map((r) => r.fullName).join(", ")}`);
  if (has("--push")) pushToConvex(rows, has("--prod"));
}

await main();
