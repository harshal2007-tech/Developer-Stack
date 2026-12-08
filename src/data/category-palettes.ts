// Fresh "paper confetti" category palette. The primary is a light, saturated
// fill that carries ink text on cards and category tiles; the companion is a
// deeper tone for dots, marks and focus details. Every pairing is high
// contrast with ink, so a category always reads as one colour across the site.
//
// The seed in convex/data/categories.ts carries the same primary values so API
// consumers see the same colour. Unknown/admin-created categories fall back to
// their stored accent.
export type CategoryPalette = { accent: string; accent2: string };

export const CATEGORY_PALETTES: Record<string, CategoryPalette> = {
  frontend: { accent: "#6FB4FF", accent2: "#1D4ED8" },
  backend: { accent: "#6FDB9C", accent2: "#0F766E" },
  "ui-ux-design": { accent: "#FF94BE", accent2: "#BE185D" },
  "testing-qa": { accent: "#FFB25E", accent2: "#C2410C" },
  security: { accent: "#FF7A6E", accent2: "#991B1B" },
  deployment: { accent: "#5FDDC9", accent2: "#0F766E" },
  database: { accent: "#BFA8FF", accent2: "#7C3AED" },
  authentication: { accent: "#FFC46B", accent2: "#B45309" },
  "api-integration": { accent: "#7EC8FF", accent2: "#0369A1" },
  "ai-agents": { accent: "#C39BFF", accent2: "#4C1D95" },
  "ai-chatbots": { accent: "#6FE0EA", accent2: "#0E7490" },
  monitoring: { accent: "#9DB9FF", accent2: "#1D4ED8" },
  maintenance: { accent: "#CDEB6F", accent2: "#4D7C0F" },
  "ai-models": { accent: "#FF99D2", accent2: "#BE185D" },
  "mcp-servers": { accent: "#A9B1FF", accent2: "#4338CA" },
  "ai-cli": { accent: "#FF8E78", accent2: "#BE123C" },
  "developer-tools": { accent: "#BFCBDD", accent2: "#334155" },
  learning: { accent: "#FFDB6B", accent2: "#A16207" },
};

export function categoryPalette(slug: string, fallback: string): CategoryPalette {
  return CATEGORY_PALETTES[slug] ?? { accent: fallback, accent2: fallback };
}
