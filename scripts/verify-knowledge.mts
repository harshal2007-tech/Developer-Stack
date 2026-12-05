/**
 * Checks every source URL in the intelligence knowledge bases (src/data/*):
 * integrations, licenses, migrations, pricing, setup, readiness, build-vs-buy
 * and API presets. Same rules as verify-catalog: https only, a successful
 * response (bot walls are warnings) and cross-domain redirects flagged.
 *
 *   npm run verify:knowledge
 */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { API_PRESETS } from "../src/data/apis";
import { CAPABILITIES } from "../src/data/build-vs-buy";
import { INTEGRATIONS } from "../src/data/integrations";
import { LICENSES } from "../src/data/licenses";
import { MIGRATIONS } from "../src/data/migrations";
import { PRICING } from "../src/data/pricing";
import { READINESS } from "../src/data/readiness";
import { SETUP } from "../src/data/setup";

type Job = { source: string; url: string };
const jobs: Job[] = [];
const add = (source: string, url: string | undefined) => {
  if (url && url.startsWith("http")) jobs.push({ source, url });
};

for (const i of INTEGRATIONS) add(`integration ${i.a}+${i.b}`, i.url);
for (const l of LICENSES) add(`license ${l.id}`, l.textUrl);
for (const m of MIGRATIONS) {
  add(`migration ${m.from}->${m.to}`, m.guideUrl);
  for (const u of m.extraUrls) add(`migration ${m.from}->${m.to} (extra)`, u);
}
for (const p of PRICING) add(`pricing ${p.slug}`, p.sourceUrl);
for (const s of SETUP) add(`setup ${s.slug}`, s.docsUrl);
for (const r of READINESS) add(`readiness ${r.id}`, r.guide.url);
for (const c of CAPABILITIES) add(`build-vs-buy ${c.id}`, c.guide.url);
for (const a of API_PRESETS) add(`api ${a.id} docs`, a.docsUrl);

const problems: string[] = [];
for (const j of jobs) if (!j.url.startsWith("https://")) problems.push(`${j.source}: non-https ${j.url}`);

const unique = [...new Map(jobs.map((j) => [j.url, j])).values()];
const UA = "Mozilla/5.0 (compatible; DeveloperAIStack-LinkCheck/1.0)";

function registrable(host: string) {
  return host.replace(/^www\./, "").split(".").slice(-2).join(".");
}

async function check(url: string): Promise<{ status: number; finalUrl: string }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,*/*" }, signal: AbortSignal.timeout(20000) });
      return { status: res.status, finalUrl: res.url };
    } catch (err) {
      if (attempt === 1) {
        // Some hosts reject Node's TLS fingerprint; curl is a second opinion.
        const out = spawnSync("curl", ["-sL", "-o", process.platform === "win32" ? "NUL" : "/dev/null", "-w", "%{http_code} %{url_effective}", "-A", UA, url], { encoding: "utf8" });
        const [code, finalUrl] = out.stdout.trim().split(" ");
        if (Number(code)) return { status: Number(code), finalUrl: finalUrl ?? url };
        throw err;
      }
    }
  }
  throw new Error("unreachable");
}

const failures: string[] = [];
const warnings: string[] = [];
const redirects: string[] = [];
const queue = [...unique];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      try {
        const { status, finalUrl } = await check(job.url);
        if (status >= 400 && ![401, 403, 429, 503].includes(status)) failures.push(`${status} ${job.url}  (${job.source})`);
        else if (status >= 400) warnings.push(`${status} (bot protection?) ${job.url}  (${job.source})`);
        if (registrable(new URL(job.url).host) !== registrable(new URL(finalUrl).host)) redirects.push(`${job.url} → ${finalUrl}  (${job.source})`);
      } catch (err) {
        failures.push(`unreachable ${job.url}  (${job.source}): ${(err as Error).message}`);
      }
    }
  }),
);

writeFileSync(".cache/knowledge-check.json", JSON.stringify({ checked: unique.length, failures, warnings, redirects, problems }, null, 2));
console.log(`Checked ${unique.length} unique knowledge-base URLs (${jobs.length} references).`);
if (redirects.length) console.log(`\nCross-domain redirects (review):\n  ${redirects.sort().join("\n  ")}`);
if (warnings.length) console.log(`\nWarnings:\n  ${warnings.sort().join("\n  ")}`);
if (problems.length || failures.length) {
  console.log(`\nFailures:\n  ${[...problems, ...failures].sort().join("\n  ")}`);
  process.exit(1);
}
console.log("\nAll knowledge-base links OK.");
