/**
 * Verifies the versioned catalog before it is built into the site:
 *   - structural integrity (unique slugs, known categories, valid alternatives)
 *   - minimum tools per category
 *   - every official / docs / GitHub URL responds and doesn't redirect to an
 *     unrelated domain
 *
 * Run: npx tsx scripts/verify-catalog.mts [--offline] [--only-new]
 *   --only-new  only check links of tools added in the catalog expansion
 * Results are also written to .cache/link-check.json.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { ADDED_SLUGS, CATEGORIES, TOOLS } from "../src/data/catalog/index.ts";
import { STACKS } from "../src/data/stacks.ts";

const MIN_PER_CATEGORY = 10;
const offline = process.argv.includes("--offline");
const onlyNew = process.argv.includes("--only-new");

const problems: string[] = [];
const warnings: string[] = [];

// ── Structure ──────────────────────────────────────────────────────────
const slugs = new Set<string>();
for (const tool of TOOLS) {
  if (slugs.has(tool.slug)) problems.push(`duplicate slug: ${tool.slug}`);
  slugs.add(tool.slug);
}
const categorySlugs = new Set(CATEGORIES.map((c) => c.slug));
for (const tool of TOOLS) {
  if (tool.categories.length === 0) problems.push(`${tool.slug}: no categories`);
  for (const c of tool.categories) {
    if (!categorySlugs.has(c)) problems.push(`${tool.slug}: unknown category "${c}"`);
  }
  for (const alt of tool.alternatives) {
    if (!slugs.has(alt)) problems.push(`${tool.slug}: unknown alternative "${alt}"`);
    if (alt === tool.slug) problems.push(`${tool.slug}: lists itself as an alternative`);
  }
  for (const url of [tool.officialUrl, tool.docsUrl, tool.githubUrl, tool.pricingUrl]) {
    if (url && !url.startsWith("https://")) problems.push(`${tool.slug}: non-https url ${url}`);
  }
  if (tool.description.length < 120) warnings.push(`${tool.slug}: short description`);
  if (tool.tagline.split(/\s+/).length > 8) warnings.push(`${tool.slug}: tagline longer than 8 words`);
  if (tool.githubUrl && tool.repo && tool.githubUrl !== `https://github.com/${tool.repo}`) {
    warnings.push(`${tool.slug}: githubUrl and repo differ (${tool.githubUrl} vs ${tool.repo})`);
  }
}

for (const stack of STACKS) {
  for (const layer of stack.layers) {
    for (const slug of [layer.tool, ...layer.alternatives]) {
      if (!slugs.has(slug)) problems.push(`stack ${stack.id}: unknown tool "${slug}" in ${layer.role}`);
    }
  }
}

const counts = new Map<string, number>();
for (const tool of TOOLS) for (const c of tool.categories) counts.set(c, (counts.get(c) ?? 0) + 1);
console.log("\nTools per category:");
for (const cat of CATEGORIES) {
  const n = counts.get(cat.slug) ?? 0;
  console.log(`  ${cat.name.padEnd(24)} ${String(n).padStart(3)}${n < MIN_PER_CATEGORY ? "  ✗ below minimum" : ""}`);
  if (n < MIN_PER_CATEGORY) problems.push(`category ${cat.slug} has only ${n} tools`);
}
console.log(`  ${"Unique tools".padEnd(24)} ${String(TOOLS.length).padStart(3)}`);

// ── Links ──────────────────────────────────────────────────────────────
function registrable(host: string): string {
  const parts = host.replace(/^www\./, "").split(".");
  return parts.slice(-2).join(".");
}

async function check(url: string): Promise<{ status: number; finalUrl: string }> {
  const headers = {
    "user-agent":
      "Mozilla/5.0 (compatible; DeveloperStack-LinkCheck/1.0; +https://github.com/harshal2007-tech/Developer-Stack)",
    accept: "text/html,application/xhtml+xml,*/*",
  };
  // Retry transient network errors; a dead host fails all attempts.
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { redirect: "follow", headers, signal: AbortSignal.timeout(20000) });
      return { status: res.status, finalUrl: res.url };
    } catch (err) {
      if (attempt >= 3) return curlCheck(url, err as Error);
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

// Some hosts reject Node's TLS fingerprint; curl is a second opinion.
function curlCheck(url: string, original: Error): { status: number; finalUrl: string } {
  const out = spawnSync(
    "curl",
    ["-s", "-o", process.platform === "win32" ? "NUL" : "/dev/null", "-L", "--max-time", "25", "-A", "Mozilla/5.0", "-w", "%{http_code} %{url_effective}", url],
    { encoding: "utf8" },
  );
  const [code, finalUrl] = (out.stdout ?? "").trim().split(" ");
  const status = Number(code);
  if (!status) throw original;
  return { status, finalUrl: finalUrl ?? url };
}

async function runLinks() {
  const jobs: { slug: string; kind: string; url: string }[] = [];
  const added = new Set(ADDED_SLUGS);
  for (const t of TOOLS) {
    if (onlyNew && !added.has(t.slug)) continue;
    jobs.push({ slug: t.slug, kind: "official", url: t.officialUrl });
    if (t.docsUrl && t.docsUrl !== t.officialUrl) jobs.push({ slug: t.slug, kind: "docs", url: t.docsUrl });
    if (t.pricingUrl) jobs.push({ slug: t.slug, kind: "pricing", url: t.pricingUrl });
    // Repositories are verified through the GitHub API by scripts/github-sync.mts;
    // only org-level GitHub links are fetched here.
    if (t.githubUrl && !t.repo) jobs.push({ slug: t.slug, kind: "github", url: t.githubUrl });
  }
  // The same discovery page is listed by many tools; check each once.
  for (const url of new Set(TOOLS.map((t) => t.discoveryUrl).filter((u): u is string => Boolean(u)))) {
    jobs.push({ slug: "discovery", kind: "source", url });
  }
  console.log(`\nChecking ${jobs.length} links...`);
  const failures: string[] = [];
  const redirects: string[] = [];
  const results: { slug: string; kind: string; url: string; status: number | null; finalUrl: string | null }[] = [];
  const queue = [...jobs];
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      try {
        const { status, finalUrl } = await check(job.url);
        results.push({ ...job, status, finalUrl });
        // Bot-protection walls (403/429/503 from CDNs) still prove the host is live.
        if (status >= 400 && ![401, 403, 429, 503].includes(status)) {
          failures.push(`${job.slug} [${job.kind}] ${status} ${job.url}`);
        } else if (status >= 400) {
          warnings.push(`${job.slug} [${job.kind}] ${status} (bot protection?) ${job.url}`);
        }
        const from = registrable(new URL(job.url).host);
        const to = registrable(new URL(finalUrl).host);
        if (from !== to) redirects.push(`${job.slug} [${job.kind}] ${job.url} → ${finalUrl}`);
      } catch (err) {
        results.push({ ...job, status: null, finalUrl: null });
        failures.push(`${job.slug} [${job.kind}] ERROR ${(err as Error).message} ${job.url}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 12 }, worker));
  mkdirSync(".cache", { recursive: true });
  writeFileSync(".cache/link-check.json", JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 1));
  if (redirects.length) {
    console.log("\nCross-domain redirects (review):");
    redirects.sort().forEach((r) => console.log("  " + r));
  }
  if (failures.length) {
    console.log("\nBroken links:");
    failures.sort().forEach((f) => console.log("  " + f));
    problems.push(...failures);
  }
}

if (!offline) await runLinks();

if (warnings.length) {
  console.log("\nWarnings:");
  warnings.forEach((w) => console.log("  " + w));
}
if (problems.length) {
  console.log(`\n✗ ${problems.length} problem(s)`);
  problems.forEach((p) => console.log("  " + p));
  process.exit(1);
}
console.log("\n✓ Catalog verified");
