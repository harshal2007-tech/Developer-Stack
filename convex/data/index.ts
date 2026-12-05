import { ENRICHMENT } from "./enrichment";
import { AI_TOOLS } from "./tools_ai";
import { BUILD_TOOLS } from "./tools_build";
import { CONNECT_TOOLS } from "./tools_connect";
import { DATA_API_TOOLS } from "./tools_data_api";
import { FRAMEWORK_TOOLS } from "./tools_frameworks";
import { MCP_CLI_TOOLS } from "./tools_mcp_cli";
import { OPERATE_TOOLS } from "./tools_operate";
import { OPS_LEARN_TOOLS } from "./tools_ops_learn";
import { SHIP_TOOLS } from "./tools_ship";
import type { CatalogTool, LicenseType, NewToolSeed, Pricing, PricingModel, ToolSeed } from "./types";

export type { CatalogTool, LicenseType, NewToolSeed, PricingModel, ToolSeed } from "./types";
export { CATEGORIES } from "./categories";

/** Coarse legacy bucket kept in sync with the precise pricing model. */
export function legacyPricing(model: PricingModel): Pricing {
  if (model === "free_forever") return "free";
  if (model === "free_tier" || model === "freemium") return "freemium";
  return "paid";
}

/** Secondary listings for first-release tools in categories added later. */
const EXTRA_CATEGORIES: Record<string, string[]> = {
  "claude-code": ["ai-cli"],
  "gemini-cli": ["ai-cli"],
  "openai-codex": ["ai-cli"],
  aider: ["ai-cli"],
  cursor: ["developer-tools"],
  "devin-desktop": ["developer-tools"],
  vite: ["developer-tools"],
  biome: ["developer-tools"],
};

function fromOriginal(seed: ToolSeed): CatalogTool {
  const meta = ENRICHMENT[seed.slug];
  if (!meta) throw new Error(`Missing enrichment metadata for "${seed.slug}"`);
  const extra = EXTRA_CATEGORIES[seed.slug] ?? [];
  return {
    ...seed,
    ...meta,
    githubUrl: seed.githubUrl,
    categories: [...seed.categories, ...extra.filter((c) => !seed.categories.includes(c))],
    pricing: legacyPricing(meta.pricingModel),
    openSource: meta.licenseType === "open_source",
  };
}

function fromNew(seed: NewToolSeed): CatalogTool {
  return {
    ...seed,
    pricing: legacyPricing(seed.pricingModel),
    openSource: seed.licenseType === "open_source",
  };
}

const ORIGINAL: ToolSeed[] = [...BUILD_TOOLS, ...SHIP_TOOLS, ...CONNECT_TOOLS, ...OPERATE_TOOLS];
const ADDED: NewToolSeed[] = [
  ...FRAMEWORK_TOOLS,
  ...DATA_API_TOOLS,
  ...AI_TOOLS,
  ...MCP_CLI_TOOLS,
  ...OPS_LEARN_TOOLS,
];

export const TOOLS: CatalogTool[] = [...ORIGINAL.map(fromOriginal), ...ADDED.map(fromNew)];

// Fail fast on data mistakes: duplicate slugs or repositories would create
// conflicting records.
{
  const slugs = new Set<string>();
  const repos = new Map<string, string>();
  for (const tool of TOOLS) {
    if (slugs.has(tool.slug)) throw new Error(`Duplicate tool slug "${tool.slug}"`);
    slugs.add(tool.slug);
    if (tool.repo) {
      const key = tool.repo.toLowerCase();
      const owner = repos.get(key);
      if (owner) throw new Error(`Repository ${tool.repo} is used by both "${owner}" and "${tool.slug}"`);
      repos.set(key, tool.slug);
    }
  }
}

/** Slugs of tools added in the catalog expansion (for reporting). */
export const ADDED_SLUGS = ADDED.map((t) => t.slug);

/** Date the catalog links and facts were last checked (ISO). */
export const CATALOG_VERIFIED_AT = "2026-12-05";

export const LICENSE_TYPES: LicenseType[] = ["open_source", "source_available", "proprietary", "unknown"];
