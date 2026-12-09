import type { ToolCardData } from "./catalog";

export type PricingModel = ToolCardData["pricingModel"];
export type LicenseType = ToolCardData["licenseType"];
export type ToolKind = NonNullable<ToolCardData["kind"]>;
export type Hosting = NonNullable<ToolCardData["hosting"]>;

/** Legacy coarse labels (kept for existing data and admin). */
export const PRICING_LABEL: Record<ToolCardData["pricing"], string> = {
  free: "Free",
  freemium: "Freemium",
  paid: "Paid",
};

export const PRICING_MODEL_LABEL: Record<PricingModel, string> = {
  free_forever: "Free forever",
  free_tier: "Free tier",
  freemium: "Freemium",
  free_trial: "Free trial",
  paid: "Paid",
  usage_based: "Usage-based",
  unknown: "Pricing not verified",
};

export const PRICING_MODEL_HELP: Record<PricingModel, string> = {
  free_forever: "No paid plan is needed to use it.",
  free_tier: "A commercial service with a permanent, usage-capped free plan.",
  freemium: "A free plan, with features or seats gated behind paid plans.",
  free_trial: "Time-limited trial or credits only — then you pay.",
  paid: "Requires a paid plan or subscription.",
  usage_based: "Pay-as-you-go, with no permanent free allowance.",
  unknown: "We could not verify how this is priced.",
};

/**
 * Free vs paid describes pricing; open source describes the licence, so they
 * combine independently (a free tool can be proprietary, a paid one open core).
 * "Free Tools" need no paid plan at all. "Paid Tools" sell plans or usage —
 * many still let you start on a free tier or trial, which the card shows.
 */
export const FREE_MODELS = new Set<PricingModel>(["free_forever"]);
export const PAID_MODELS = new Set<PricingModel>(["free_tier", "freemium", "free_trial", "paid", "usage_based"]);
/** Can be used at $0 for ongoing (possibly capped) use. */
export const FREE_TO_START = new Set<PricingModel>(["free_forever", "free_tier", "freemium"]);

export const LICENSE_TYPE_LABEL: Record<LicenseType, string> = {
  open_source: "Open source",
  source_available: "Source available",
  proprietary: "Commercial license",
  unknown: "License not verified",
};

export const LICENSE_TYPE_HELP: Record<LicenseType, string> = {
  open_source: "Released under an OSI-approved license (for open-core projects, the core).",
  source_available: "Code or weights are public, but the license restricts some uses.",
  proprietary: "Closed source, used under the vendor's commercial terms.",
  unknown: "We could not verify the license.",
};

/** Models get licence wording that distinguishes open weights from open source. */
export function licenseLabel(licenseType: LicenseType, kind: ToolKind | null | undefined) {
  if (kind === "model") {
    if (licenseType === "open_source") return "Open weights · OSI license";
    if (licenseType === "source_available") return "Open weights · Restricted";
  }
  return LICENSE_TYPE_LABEL[licenseType];
}

export const KIND_LABEL: Record<ToolKind, string> = {
  product: "Product",
  platform: "Platform",
  framework: "Framework",
  library: "Library",
  runtime: "Runtime",
  database: "Database",
  model: "AI model",
  mcp_server: "MCP server",
  cli: "CLI tool",
  api: "API",
  standard: "Standard",
  learning: "Learning resource",
};

export const HOSTING_LABEL: Record<Hosting, string> = {
  managed: "Managed service",
  self_hosted: "Self-hosted",
  both: "Self-host or cloud",
  local: "Runs locally",
  library: "Install as a dependency",
};

// Prefer an explicit site URL. On Vercel, fall back to the project's stable
// production domain (available in previews too) so preview builds never emit
// localhost canonicals, then to the deployment URL for other hosts.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
  "http://localhost:3000";

export const SITE = {
  name: "Developer AI Stack",
  tagline: "Use smarter Build better",
  description:
    "Discover, compare and verify the tools, open-source projects, AI models and MCP servers you need to build, launch and scale professional applications.",
  url: siteUrl.replace(/\/$/, ""),
};

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** Hostname without "www." for display next to outbound links. */
export function displayHost(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * Outbound link to an external product. Only https URLs are rendered; anything
 * else becomes "#" so a bad record can't produce a javascript: link.
 */
export function outboundHref(url: string) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return "#";
    return u.toString();
  } catch {
    return "#";
  }
}

export function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function formatDay(ms: number) {
  return new Date(ms).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** 1234 → "1.2k", 152000 → "152k". */
export function compactNumber(n: number) {
  if (n < 1000) return String(n);
  if (n < 10_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  if (n < 1_000_000) return `${Math.round(n / 1000)}k`;
  return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
}

const DAY = 24 * 60 * 60 * 1000;

/** Coarse relative time ("today", "3 days ago", "5 months ago"). Pass `now` from useNow(). */
export function timeAgo(ms: number, now: number) {
  const days = Math.floor((now - ms) / DAY);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30.44);
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`;
  const years = Math.floor(days / 365.25);
  return years === 1 ? "1 year ago" : `${years} years ago`;
}

export function daysSince(ms: number, now: number) {
  return Math.floor((now - ms) / DAY);
}
