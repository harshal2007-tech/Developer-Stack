// Plan prices for the Cost Calculator, taken from each vendor's official
// pricing page (`sourceUrl`) on `verifiedAt`. Only numbers stated on those
// pages are recorded; usage charges are flagged, never estimated. Prices
// change often — the calculator always links back to the source.

export type Plan = {
  name: string;
  /** Base price per month in USD; null when the vendor only quotes custom pricing. */
  monthlyUsd: number | null;
  /** "flat" is per account/team/project; "unit" is per seat, user or other unit. */
  unit: "flat" | "unit";
  /** What one unit is, for unit-priced plans ("seat", "developer", "container"). */
  unitLabel?: string;
  /** Flat plans that include seats and charge for extra ones. */
  includedUnits?: number;
  extraUnitUsd?: number;
  /** The price shown assumes annual billing. */
  annual?: boolean;
  /** Usage on top of the base price is billed separately. */
  usageBased?: boolean;
  note?: string;
};

export type VendorPricing = {
  slug: string;
  sourceUrl: string;
  verifiedAt: string;
  /** "partial" when the page did not show every figure (see `caveat`). */
  confidence: "verified" | "partial";
  freeLimits: string[];
  plans: Plan[];
  caveat?: string;
  /** Per-transaction fees (payments). */
  transactionFee?: { percent: number; fixedUsd: number; label: string };
};

const V = "2026-12-05";

export const PRICING: VendorPricing[] = [
  {
    slug: "vercel",
    sourceUrl: "https://vercel.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["Fast Data Transfer 100 GB / month", "1M CDN requests / month", "1M function invocations / month", "1 developer seat"],
    plans: [
      { name: "Hobby", monthlyUsd: 0, unit: "flat" },
      {
        name: "Pro",
        monthlyUsd: 20,
        unit: "flat",
        includedUnits: 1,
        extraUnitUsd: 20,
        unitLabel: "deploying seat",
        usageBased: true,
        note: "Includes $20/month usage credit; usage beyond it is billed on demand. Viewer seats are free.",
      },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "Vercel's terms (vercel.com/legal/terms) limit the Hobby plan to personal or non-commercial use.",
  },
  {
    slug: "netlify",
    sourceUrl: "https://www.netlify.com/pricing/",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["300 credits / month (hard limit)", "1 concurrent build", "500 projects"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Personal", monthlyUsd: 9, unit: "flat", usageBased: true, note: "1,000 credits/month; 500 extra credits for $5." },
      { name: "Pro", monthlyUsd: 20, unit: "flat", usageBased: true, note: "Unlimited members; base tier of 3,000 credits; $10 per 1,500 extra credits." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "render",
    sourceUrl: "https://render.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["Free web service compute (512 MB RAM, limitations apply)", "5 GB bandwidth / month, then $0.15 per GB"],
    plans: [
      { name: "Hobby", monthlyUsd: 0, unit: "flat", usageBased: true, note: "Plus compute for each service." },
      { name: "Pro", monthlyUsd: 25, unit: "flat", usageBased: true, note: "Plus compute; e.g. a 0.5 CPU / 512 MB instance is listed at $7/month." },
      { name: "Scale", monthlyUsd: 499, unit: "flat", usageBased: true, note: "Plus compute." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "railway",
    sourceUrl: "https://railway.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["$5 of monthly usage credits", "Up to 1 vCPU / 0.5 GB RAM per service", "1 project, 3 services"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Hobby", monthlyUsd: 5, unit: "flat", usageBased: true, note: "$5 minimum usage, which includes $5 of credits." },
      { name: "Pro", monthlyUsd: 20, unit: "flat", usageBased: true, note: "$20 minimum usage, which includes $20 of credits; unlimited seats." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "fly-io",
    sourceUrl: "https://fly.io/pricing/",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["$5 of usage every month", "Up to 3 Machines", "Credit card required"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Pay As You Go", monthlyUsd: 0, unit: "flat", usageBased: true, note: "No minimum spend; e.g. shared-cpu-1x 256 MB is listed at $2.19/month." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "cloudflare",
    sourceUrl: "https://developers.cloudflare.com/workers/platform/pricing/",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["100,000 Workers requests per day", "10 ms CPU time per invocation", "Static asset requests free and unlimited"],
    plans: [
      { name: "Workers Free", monthlyUsd: 0, unit: "flat" },
      { name: "Workers Paid", monthlyUsd: 5, unit: "flat", usageBased: true, note: "10M requests included, then $0.30 per million; no egress charges." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "Workers pricing only; other Cloudflare products are priced separately.",
  },
  {
    slug: "supabase",
    sourceUrl: "https://supabase.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["50,000 monthly active users", "500 MB database", "5 GB egress", "Projects pause after 1 week of inactivity"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Pro", monthlyUsd: 25, unit: "flat", usageBased: true, note: "Includes $10/month compute credits; extra projects from $10/month; usage over quotas billed." },
      { name: "Team", monthlyUsd: 599, unit: "flat", usageBased: true },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "firebase",
    sourceUrl: "https://firebase.google.com/docs/projects/billing/firebase-pricing-plans",
    verifiedAt: V,
    confidence: "partial",
    freeLimits: ["50,000 MAU for Authentication", "20,000 Firestore writes and 50,000 reads per day", "10 GB Hosting storage and 10 GB transfer"],
    plans: [
      { name: "Spark", monthlyUsd: 0, unit: "flat" },
      { name: "Blaze", monthlyUsd: 0, unit: "flat", usageBased: true, note: "Pay as you go beyond no-cost quotas; no fixed fee is listed." },
    ],
    caveat: "Blaze unit prices were not captured; use Firebase's own calculator for usage.",
  },
  {
    slug: "convex",
    sourceUrl: "https://www.convex.dev/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["1,000,000 function calls / month", "0.5 GB database storage", "20 GB-hours action compute / month"],
    plans: [
      { name: "Free & Starter", monthlyUsd: 0, unit: "flat", usageBased: true, note: "Starter is pay as you go, e.g. $2.20 per extra million function calls." },
      { name: "Professional", monthlyUsd: 25, unit: "unit", unitLabel: "developer", usageBased: true, note: "25M function calls and 50 GB storage included." },
      { name: "Business & Enterprise", monthlyUsd: 2500, unit: "flat", note: "$2,500 monthly minimum." },
    ],
  },
  {
    slug: "neon",
    sourceUrl: "https://neon.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["100 CU-hours per project / month", "1 GB storage per project", "100 projects", "No credit card required"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Launch", monthlyUsd: 0, unit: "flat", usageBased: true, note: "No fixed fee: $0.106 per CU-hour and $0.35 per GB-month. Neon lists $15/month as typical spend." },
      { name: "Scale", monthlyUsd: 0, unit: "flat", usageBased: true, note: "No fixed fee: $0.222 per CU-hour and $0.35 per GB-month." },
    ],
  },
  {
    slug: "turso",
    sourceUrl: "https://turso.tech/pricing",
    verifiedAt: V,
    confidence: "partial",
    freeLimits: ["100 databases", "5 GB storage", "500M rows read / month"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Developer", monthlyUsd: 4.99, unit: "flat", annual: true, usageBased: true },
      { name: "Scaler", monthlyUsd: 24.92, unit: "flat", annual: true, usageBased: true },
      { name: "Pro", monthlyUsd: 416.58, unit: "flat", annual: true, usageBased: true },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "Prices appear to be annual-billing rates; monthly-billing prices were not shown.",
  },
  {
    slug: "upstash",
    sourceUrl: "https://upstash.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["250 MB data", "10 GB bandwidth / month", "500K commands / month", "1 database"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Pay as You Go", monthlyUsd: 0, unit: "unit", unitLabel: "database", usageBased: true, note: "$0.20 per 100K commands; first 10 databases have no per-database charge." },
      { name: "Fixed 250MB", monthlyUsd: 10, unit: "unit", unitLabel: "database", note: "+$5 per extra region." },
      { name: "Fixed 1GB", monthlyUsd: 20, unit: "unit", unitLabel: "database" },
      { name: "Fixed 5GB", monthlyUsd: 100, unit: "unit", unitLabel: "database" },
    ],
  },
  {
    slug: "planetscale",
    sourceUrl: "https://planetscale.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: [],
    plans: [
      { name: "Postgres single node (from)", monthlyUsd: 5, unit: "unit", unitLabel: "cluster", usageBased: true, note: "Starting price; resource-based. 100 GB egress included." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "No free plan is listed.",
  },
  {
    slug: "mongodb",
    sourceUrl: "https://www.mongodb.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["512 MB storage (M0)", "Shared RAM and vCPU"],
    plans: [
      { name: "Free (M0)", monthlyUsd: 0, unit: "unit", unitLabel: "cluster" },
      { name: "Flex", monthlyUsd: 8, unit: "unit", unitLabel: "cluster", usageBased: true, note: "$8 base, up to $30/month depending on usage." },
      { name: "Dedicated (from M10)", monthlyUsd: 56.94, unit: "unit", unitLabel: "cluster", usageBased: true, note: "Starting price, billed hourly." },
    ],
  },
  {
    slug: "appwrite",
    sourceUrl: "https://appwrite.io/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["75K monthly active users", "5 GB bandwidth", "2 GB storage", "Projects pause after 1 week of inactivity"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Pro", monthlyUsd: 25, unit: "flat", usageBased: true, note: "Unlimited members; additional projects $15." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "A $10 Start plan exists only in selected countries.",
  },
  {
    slug: "digitalocean",
    sourceUrl: "https://www.digitalocean.com/pricing/app-platform",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["3 static-site apps", "1 GiB transfer per static app"],
    plans: [
      { name: "Free Tier", monthlyUsd: 0, unit: "flat" },
      { name: "Paid (1 vCPU / 512 MiB)", monthlyUsd: 5, unit: "unit", unitLabel: "container", usageBased: true },
      { name: "Paid (1 vCPU / 1 GiB)", monthlyUsd: 10, unit: "unit", unitLabel: "container", usageBased: true },
    ],
    caveat: "App Platform pricing; Droplets start at $4/month.",
  },
  {
    slug: "clerk",
    sourceUrl: "https://clerk.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["50,000 monthly retained users per app", "Up to 3 dashboard seats", "Unlimited applications"],
    plans: [
      { name: "Hobby", monthlyUsd: 0, unit: "flat" },
      { name: "Pro", monthlyUsd: 20, unit: "flat", annual: true, usageBased: true, note: "50,000 MRU included per app, then $0.02 per MRU." },
      { name: "Business", monthlyUsd: 250, unit: "flat", annual: true, usageBased: true, note: "10 dashboard seats included." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "auth0",
    sourceUrl: "https://auth0.com/pricing",
    verifiedAt: V,
    confidence: "partial",
    freeLimits: ["Up to 25,000 monthly active users", "5 Organizations"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Essentials (500 MAU)", monthlyUsd: 35, unit: "flat", note: "Price scales with MAU." },
      { name: "Professional (500 MAU)", monthlyUsd: 240, unit: "flat", note: "Price scales with MAU." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "Prices shown at the page's default of 500 MAU; the billing period was not stated.",
  },
  {
    slug: "workos",
    sourceUrl: "https://workos.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["AuthKit free up to 1 million users"],
    plans: [
      { name: "AuthKit", monthlyUsd: 0, unit: "flat", note: "Free up to 1M users; $2,500/month per additional million." },
      { name: "SSO connection", monthlyUsd: 125, unit: "unit", unitLabel: "connection", note: "$125 each for connections 1–15; lower rates above that." },
    ],
  },
  {
    slug: "kinde",
    sourceUrl: "https://kinde.com/pricing/",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["10,500 monthly active users", "5 monthly active organizations"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Pro", monthlyUsd: 25, unit: "flat", usageBased: true },
      { name: "Plus", monthlyUsd: 75, unit: "flat", usageBased: true },
      { name: "Scale", monthlyUsd: 250, unit: "flat", usageBased: true },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "Kinde billing for your customers adds a per-transaction fee (0.7% on Free and Pro).",
  },
  {
    slug: "stytch",
    sourceUrl: "https://stytch.com/pricing",
    verifiedAt: V,
    confidence: "partial",
    freeLimits: ["10,000 monthly active users and agents", "5 SSO or SCIM connections", "1,000 M2M tokens"],
    plans: [
      { name: "Pay as you go", monthlyUsd: 0, unit: "flat", usageBased: true, note: "Usage above the free tier is billed; SSO/SCIM $125 per connection." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "Per-user overage rates were not shown.",
  },
  {
    slug: "sentry",
    sourceUrl: "https://sentry.io/pricing/",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["1 user", "5k errors", "5M spans", "50 replays"],
    plans: [
      { name: "Developer", monthlyUsd: 0, unit: "flat" },
      { name: "Team", monthlyUsd: 26, unit: "flat", annual: true, usageBased: true, note: "Unlimited users; 50k errors included." },
      { name: "Business", monthlyUsd: 80, unit: "flat", annual: true, usageBased: true },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "posthog",
    sourceUrl: "https://posthog.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["1M analytics events / month", "5K session recordings / month", "1M feature flag requests / month"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Pay-as-you-go", monthlyUsd: 0, unit: "flat", usageBased: true, note: "Same free allowance monthly; e.g. $0.000198 per identified event after 1M." },
    ],
  },
  {
    slug: "better-stack",
    sourceUrl: "https://betterstack.com/pricing",
    verifiedAt: V,
    confidence: "partial",
    freeLimits: ["10 monitors and heartbeats", "1 status page", "100,000 exceptions / month"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Responder", monthlyUsd: 29, unit: "unit", unitLabel: "license", usageBased: true },
      { name: "Observability Nano", monthlyUsd: 25, unit: "flat", annual: true },
      { name: "Observability Micro", monthlyUsd: 100, unit: "flat", annual: true },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "The Responder price does not say whether it is monthly or annual billing.",
  },
  {
    slug: "axiom",
    sourceUrl: "https://axiom.co/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["500 GB / month data loading", "25 GB storage", "30-day retention"],
    plans: [
      { name: "Personal", monthlyUsd: 0, unit: "flat" },
      { name: "Axiom Cloud", monthlyUsd: 25, unit: "flat", usageBased: true, note: "Platform fee plus usage." },
    ],
  },
  {
    slug: "logrocket",
    sourceUrl: "https://logrocket.com/pricing",
    verifiedAt: V,
    confidence: "partial",
    freeLimits: [],
    plans: [
      { name: "Starting price (25,000 sessions)", monthlyUsd: 176, unit: "flat", annual: true, note: "Calculator default; plan attribution unclear." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "No permanent free plan — a 14-day trial only. Price depends on sessions, seats and retention.",
  },
  {
    slug: "new-relic",
    sourceUrl: "https://newrelic.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["100 GB data ingest / month", "1 full platform user"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      {
        name: "Standard",
        monthlyUsd: 10,
        unit: "flat",
        includedUnits: 1,
        extraUnitUsd: 99,
        unitLabel: "full platform user",
        usageBased: true,
        note: "$10 for the first user, $99 per additional (max 5); $0.40/GB beyond 100 GB.",
      },
      { name: "Pro", monthlyUsd: 349, unit: "unit", unitLabel: "full platform user", annual: true, usageBased: true, note: "$418.80/user on monthly pay as you go." },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "stripe",
    sourceUrl: "https://stripe.com/us/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["No setup or monthly fees"],
    plans: [
      { name: "Standard", monthlyUsd: 0, unit: "flat", note: "+0.5% for manually entered cards, +1.5% international, +1% currency conversion." },
      { name: "Custom", monthlyUsd: null, unit: "flat" },
    ],
    transactionFee: { percent: 2.9, fixedUsd: 0.3, label: "2.9% + 30¢ per successful transaction for domestic cards" },
  },
  {
    slug: "github-actions",
    sourceUrl: "https://github.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["2,000 CI/CD minutes / month", "500 MB Packages storage", "Free for public repositories"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Team", monthlyUsd: 4, unit: "unit", unitLabel: "user", usageBased: true, note: "3,000 minutes/month; Linux 2-core $0.006/min after." },
      { name: "Enterprise", monthlyUsd: 21, unit: "unit", unitLabel: "user", usageBased: true, note: "50,000 minutes/month." },
    ],
  },
  {
    slug: "github-copilot",
    sourceUrl: "https://github.com/features/copilot/plans",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["2,000 completions / month", "For individuals only"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "unit", unitLabel: "user" },
      { name: "Pro", monthlyUsd: 10, unit: "unit", unitLabel: "user" },
      { name: "Pro+", monthlyUsd: 39, unit: "unit", unitLabel: "user" },
      { name: "Business", monthlyUsd: 19, unit: "unit", unitLabel: "seat", usageBased: true, note: "Pooled AI credits; overage $0.01 per credit." },
      { name: "Enterprise", monthlyUsd: 39, unit: "unit", unitLabel: "seat", usageBased: true },
    ],
  },
  {
    slug: "cursor",
    sourceUrl: "https://grok.com/pricing",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["Limited chat requests", "Limited Grok Build agent requests"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "unit", unitLabel: "user" },
      { name: "Plus", monthlyUsd: 8, unit: "unit", unitLabel: "user" },
      { name: "Premium", monthlyUsd: 30, unit: "unit", unitLabel: "user", note: "Third-party models in Grok Build are billed separately." },
      { name: "Super", monthlyUsd: 100, unit: "unit", unitLabel: "user", note: "Third-party models in Grok Build are billed separately." },
      { name: "Ultra", monthlyUsd: 200, unit: "unit", unitLabel: "user", note: "Third-party models in Grok Build are billed separately." },
    ],
    caveat: "Cursor is now Grok Build; it is sold through Grok's bundled personal plans. Prices exclude taxes.",
  },
  {
    slug: "postman",
    sourceUrl: "https://www.postman.com/pricing/",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["Single user", "100 AI credits"],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Solo", monthlyUsd: 9, unit: "flat", annual: true },
      { name: "Team", monthlyUsd: 19, unit: "unit", unitLabel: "user", annual: true, usageBased: true },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
  },
  {
    slug: "browserstack",
    sourceUrl: "https://www.browserstack.com/pricing",
    verifiedAt: V,
    confidence: "partial",
    freeLimits: [],
    plans: [
      { name: "Freelancer (Live)", monthlyUsd: 12.5, unit: "flat", annual: true, note: "$19 month-to-month; 1 user." },
      { name: "Team (Live, 5 users)", monthlyUsd: 150, unit: "flat", annual: true },
      { name: "Team Ultimate (5 users)", monthlyUsd: 375, unit: "flat", annual: true },
      { name: "Enterprise", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "No permanent free plan. The page did not make clear whether $150 is the Team or Team Pro price.",
  },
  {
    slug: "snyk",
    sourceUrl: "https://snyk.io/plans/",
    verifiedAt: V,
    confidence: "partial",
    freeLimits: [],
    plans: [
      { name: "Free", monthlyUsd: 0, unit: "flat" },
      { name: "Small teams (from)", monthlyUsd: 25, unit: "flat", note: "Only the starting price was visible." },
      { name: "Enterprise (credit-based)", monthlyUsd: null, unit: "flat" },
    ],
    caveat: "Free-plan limits and small-team details did not render on the page.",
  },
  {
    slug: "figma",
    sourceUrl: "https://www.figma.com/pricing/",
    verifiedAt: V,
    confidence: "verified",
    freeLimits: ["Unlimited drafts", "Up to 500 AI credits / month"],
    plans: [
      { name: "Starter", monthlyUsd: 0, unit: "flat" },
      { name: "Professional", monthlyUsd: 16, unit: "unit", unitLabel: "full seat", note: "Dev seat $12, Collab seat $3." },
      { name: "Organization", monthlyUsd: 55, unit: "unit", unitLabel: "full seat", annual: true },
      { name: "Enterprise", monthlyUsd: 90, unit: "unit", unitLabel: "full seat", annual: true },
    ],
  },
];

/** Vendors we tried to verify but could not (kept out of the calculator). */
export const PRICING_UNVERIFIED: { slug: string; reason: string }[] = [
  { slug: "datadog", reason: "Datadog's pricing pages could not be read (they redirect to a bot check), so no prices are shown." },
];

const BY_SLUG = new Map(PRICING.map((p) => [p.slug, p]));

export function pricingFor(slug: string) {
  return BY_SLUG.get(slug);
}

/** Monthly base cost of a plan for a number of units/seats (null = custom quote). */
export function planCost(plan: Plan, units: number): number | null {
  if (plan.monthlyUsd === null) return null;
  if (plan.unit === "unit") return plan.monthlyUsd * Math.max(1, units);
  const extra = plan.includedUnits && plan.extraUnitUsd ? Math.max(0, units - plan.includedUnits) * plan.extraUnitUsd : 0;
  return plan.monthlyUsd + extra;
}
