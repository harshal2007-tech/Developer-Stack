/** Legacy coarse pricing bucket, derived from `pricingModel` (kept for compatibility). */
export type Pricing = "free" | "freemium" | "paid";

/**
 * How a tool is priced. Pricing is independent of licensing: a tool can be
 * free and proprietary, or paid and open source.
 *
 * - free_forever: no paid plan needed, ever (most open-source software).
 * - free_tier:    a commercial service with a permanent, usage-capped free plan.
 * - freemium:     a free plan with features or seats gated behind paid plans.
 * - free_trial:   time-limited trial or credits only, then payment.
 * - paid:         requires a paid plan or subscription.
 * - usage_based:  pay-as-you-go with no permanent free allowance.
 * - unknown:      not verified.
 */
export type PricingModel =
  | "free_forever"
  | "free_tier"
  | "freemium"
  | "free_trial"
  | "paid"
  | "usage_based"
  | "unknown";

/**
 * - open_source:      an OSI-approved license (open-core projects count when the core is OSI-licensed).
 * - source_available: code or weights are public but the license restricts use (FSL, BUSL, SSPL,
 *                     Sustainable Use, Llama/Gemma model licenses …).
 * - proprietary:      closed source / commercial license.
 * - unknown:          not verified.
 */
export type LicenseType = "open_source" | "source_available" | "proprietary" | "unknown";

export type ToolKind =
  | "product" // hosted product or SaaS
  | "platform" // infrastructure / cloud platform
  | "framework"
  | "library"
  | "runtime"
  | "database"
  | "model" // AI model family (weights)
  | "mcp_server"
  | "cli"
  | "api"
  | "standard" // specification or protocol
  | "learning";

/** Where it runs: a managed service, something you run, both, a local app, or a library you install. */
export type Hosting = "managed" | "self_hosted" | "both" | "local" | "library";

export type ToolMeta = {
  pricingModel: PricingModel;
  /** Short qualifier, e.g. "Free for public repositories". */
  pricingNote?: string;
  /** Official pricing page used as the source. */
  pricingUrl?: string;
  licenseType: LicenseType;
  /** SPDX identifier when one exists, otherwise the license's own name. */
  license?: string;
  /** Restrictions or open-core caveats worth knowing before adopting. */
  licenseNote?: string;
  /** GitHub repository as owner/name — the source for live repository statistics. */
  repo?: string;
  kind: ToolKind;
  hosting: Hosting;
  /** Lifecycle notice from the project itself (archived, deprecated, moved…). */
  statusNote?: string;
};

type ToolContent = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  officialUrl: string;
  docsUrl?: string;
  githubUrl?: string;
  categories: string[];
  beginnerFriendly: boolean;
  aiPowered: boolean;
  bestFor: string;
  features: string[];
  useCases: string[];
  pros: string[];
  cons: string[];
  alternatives: string[];
  tags: string[];
  featured?: boolean;
};

/** Original seed shape (first catalog release); metadata lives in enrichment.ts. */
export type ToolSeed = ToolContent & { pricing: Pricing; openSource: boolean };

/** Seeds added from the catalog expansion carry their metadata inline. */
export type NewToolSeed = ToolContent &
  ToolMeta & {
    /** Where the listing was discovered (attribution), e.g. "FreeStack". */
    discoveredVia?: string;
    /** Page on the discovery source that listed it. */
    discoveryUrl?: string;
  };

/** Fully resolved catalog entry written to the database. */
export type CatalogTool = ToolContent &
  ToolMeta & {
    pricing: Pricing;
    openSource: boolean;
    discoveredVia?: string;
    discoveryUrl?: string;
  };
