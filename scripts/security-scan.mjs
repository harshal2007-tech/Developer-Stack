#!/usr/bin/env node
/**
 * Lightweight repository security gate for CI and local verification.
 * Runs without external services so it works in every environment.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const failures = [];
const notes = [];

const skipPath = (file) =>
  file === "package-lock.json" ||
  file === "scripts/security-scan.mjs" ||
  /^(docs\/screenshots|design|presentation-assets)\//.test(file);

const binaryExt = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|pdf|pptx?|zip|gz|mp4|webm)$/i;

const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);

// 1. Secret-like strings in tracked text files.
const secretRules = [
  ["private key block", /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/],
  ["GitHub fine-grained token", /\bgithub_pat_[A-Za-z0-9_]{40,}\b/],
  ["AWS access key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["Stripe live key", /\bsk_live_[0-9A-Za-z]{20,}\b/],
  ["OpenAI-style key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/],
  ["Slack token", /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Slack webhook", /hooks\.slack\.com\/services\/[A-Za-z0-9/]+/],
  ["Cloudflare token assignment", /CLOUDFLARE_API_TOKEN\s*[:=]\s*["']?[A-Za-z0-9_-]{30,}/],
  ["Convex deploy key", /CONVEX_DEPLOY_KEY\s*[:=]\s*\S+/],
  ["generic secret assignment", /(?:api[_-]?key|client[_-]?secret|auth[_-]?token|access[_-]?token|password)\s*[:=]\s*["'][A-Za-z0-9_\-./+]{24,}["']/i],
];

let scanned = 0;
for (const file of tracked) {
  if (skipPath(file) || binaryExt.test(file)) continue;
  let text;
  try {
    if (statSync(file).size > 2_000_000) continue;
    text = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  if (text.includes("\0")) continue;
  scanned += 1;
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    for (const [name, rule] of secretRules) {
      if (rule.test(lines[i])) {
        failures.push(`${file}:${i + 1}: possible ${name}`);
      }
    }
  }
}
notes.push(`Scanned ${scanned} tracked text files for secret-like patterns.`);

// 2. Environment files must not be tracked (only the placeholder example is allowed).
for (const file of tracked) {
  if (/(^|\/)\.env($|\.)/.test(file) && file !== ".env.example") {
    failures.push(`Tracked environment file: ${file}`);
  }
}

// 3. Required security headers must be present in both the Worker and static asset policies.
const requiredHeaders = [
  "Content-Security-Policy",
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "script-src-attr 'none'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "Strict-Transport-Security",
  "X-Content-Type-Options",
  "X-Frame-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "Cross-Origin-Opener-Policy",
  "Cross-Origin-Resource-Policy",
  "X-Permitted-Cross-Domain-Policies",
];
for (const file of ["public/_headers", "next.config.ts"]) {
  const text = readFileSync(file, "utf8");
  for (const header of requiredHeaders) {
    if (!text.includes(header)) failures.push(`${file} is missing required security control: ${header}`);
  }
}

// 4. Cloudflare deployment hardening and no browser source maps in built assets.
const wrangler = readFileSync("wrangler.jsonc", "utf8");
if (!/"preview_urls"\s*:\s*false/.test(wrangler)) failures.push("wrangler.jsonc must keep preview_urls disabled");
if (!/"workers_dev"\s*:\s*true/.test(wrangler)) failures.push("wrangler.jsonc must keep the workers.dev deployment");
if (!/"redact_query_string"\s*:\s*true/.test(wrangler)) failures.push("wrangler.jsonc must redact query strings from observability logs");

const walk = (dir) => {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
};

for (const dir of [".open-next/assets", ".next/static"]) {
  const maps = walk(dir).filter((file) => file.endsWith(".map"));
  if (maps.length) failures.push(`Public source maps found in ${dir}: ${maps.slice(0, 3).join(", ")}`);
  const envFiles = walk(dir).filter((file) => /(^|[\\/])\.env(\.|$)/.test(file));
  if (envFiles.length) failures.push(`Environment files found in ${dir}: ${envFiles.slice(0, 3).join(", ")}`);
}

// 5. Public security contact file must be valid RFC 9116-style text.
const securityTxt = "public/.well-known/security.txt";
if (!existsSync(securityTxt)) {
  failures.push("Missing public/.well-known/security.txt");
} else {
  const text = readFileSync(securityTxt, "utf8");
  for (const field of ["Contact:", "Expires:", "Preferred-Languages:", "Canonical:"]) {
    if (!text.includes(field)) failures.push(`${securityTxt} is missing ${field}`);
  }
}

if (failures.length) {
  console.error("Security scan failed:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log("Security scan passed.");
for (const note of notes) console.log(`  - ${note}`);
