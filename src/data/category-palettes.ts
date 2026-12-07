// Paired category colours adapted from Sanzo Wada's combinations on
// colors.elwyn.co. The primary is the category's public colour; the secondary
// is its companion tone, used sparingly on rules, markers and card edges.
//
// The seed in convex/data/categories.ts carries the same primary values so
// API consumers see the same colour. Unknown/admin-created categories fall
// back to their stored accent.
export type CategoryPalette = { accent: string; accent2: string };

export const CATEGORY_PALETTES: Record<string, CategoryPalette> = {
  frontend: { accent: "#1C4286", accent2: "#FFDD00" },
  backend: { accent: "#1A7444", accent2: "#1C4286" },
  "ui-ux-design": { accent: "#F27291", accent2: "#FBE6A0" },
  "testing-qa": { accent: "#C56127", accent2: "#B2B73E" },
  security: { accent: "#CC1236", accent2: "#005B8D" },
  deployment: { accent: "#00978D", accent2: "#B5B1D8" },
  database: { accent: "#B73F74", accent2: "#005B8D" },
  authentication: { accent: "#F37420", accent2: "#111314" },
  "api-integration": { accent: "#40456A", accent2: "#A7D4E4" },
  "ai-agents": { accent: "#A36AA5", accent2: "#66629C" },
  "ai-chatbots": { accent: "#0093A5", accent2: "#D96629" },
  monitoring: { accent: "#006EB8", accent2: "#A7D4E4" },
  maintenance: { accent: "#6B7140", accent2: "#D6B43E" },
  "ai-models": { accent: "#501345", accent2: "#C7D14F" },
  "mcp-servers": { accent: "#4F4086", accent2: "#C0A9B3" },
  "ai-cli": { accent: "#DA525D", accent2: "#00B49B" },
  "developer-tools": { accent: "#34454C", accent2: "#7A4456" },
  learning: { accent: "#C19F2C", accent2: "#B5DECC" },
};

export function categoryPalette(slug: string, fallback: string): CategoryPalette {
  return CATEGORY_PALETTES[slug] ?? { accent: fallback, accent2: fallback };
}
