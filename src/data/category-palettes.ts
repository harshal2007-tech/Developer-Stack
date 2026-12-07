// Category colour pairs adapted from Sanzo Wada's combinations on
// colors.elwyn.co, deepened for stronger contrast on warm paper. The primary
// is the category's public colour; the companion tone appears only in small
// markers and logo tiles. Card rules always use the primary, never a split.
//
// The seed in convex/data/categories.ts carries the same primary values so
// API consumers see the same colour. Unknown/admin-created categories fall
// back to their stored accent.
export type CategoryPalette = { accent: string; accent2: string };

export const CATEGORY_PALETTES: Record<string, CategoryPalette> = {
  frontend: { accent: "#163A75", accent2: "#C99700" },
  backend: { accent: "#12603A", accent2: "#245A8D" },
  "ui-ux-design": { accent: "#C94F6D", accent2: "#B08A2E" },
  "testing-qa": { accent: "#A84A18", accent2: "#7C8126" },
  security: { accent: "#A80E2C", accent2: "#00507A" },
  deployment: { accent: "#00756D", accent2: "#6F6A9E" },
  database: { accent: "#96305D", accent2: "#00507A" },
  authentication: { accent: "#C85A0A", accent2: "#1A1C1E" },
  "api-integration": { accent: "#303552", accent2: "#3F7C8C" },
  "ai-agents": { accent: "#844F88", accent2: "#4F4B7A" },
  "ai-chatbots": { accent: "#007A8A", accent2: "#B34A16" },
  monitoring: { accent: "#005A99", accent2: "#3F7C8C" },
  maintenance: { accent: "#555A2E", accent2: "#A8871A" },
  "ai-models": { accent: "#3D0B35", accent2: "#8A932E" },
  "mcp-servers": { accent: "#3B2F6B", accent2: "#8C6F7A" },
  "ai-cli": { accent: "#B8323E", accent2: "#007D6C" },
  "developer-tools": { accent: "#26343A", accent2: "#5E3242" },
  learning: { accent: "#8A6A0A", accent2: "#3E7A66" },
};

export function categoryPalette(slug: string, fallback: string): CategoryPalette {
  return CATEGORY_PALETTES[slug] ?? { accent: fallback, accent2: fallback };
}
