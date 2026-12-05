import type { StackRecipe } from "@/data/stacks";
import { TOOL_ROLES, rolesOf } from "@/data/roles";
import type { SlimTool } from "@/lib/slim";
import { FREE_MODELS, FREE_TO_START } from "@/lib/utils";

// Stack Architect: adapts a recipe to the user's constraints. A layer keeps
// its recommended tool when it fits; otherwise the first recipe alternative,
// then the most-starred catalog tool with the same role, that meets every
// constraint. Layers are never silently dropped.

export type Constraints = {
  oss: boolean;
  selfHost: boolean;
  budget: "any" | "free-plan" | "free-forever";
  beginner: boolean;
};

export const NO_CONSTRAINTS: Constraints = { oss: false, selfHost: false, budget: "any", beginner: false };

/** Layers whose job needs a commercial provider; they are not swapped. */
const FIXED: Record<string, string> = {
  stripe: "Card payments need a licensed payment processor, so this layer isn't swapped. Hyperswitch (open source) can orchestrate processors such as Stripe.",
};

export function unmet(tool: SlimTool, c: Constraints): string[] {
  const out: string[] = [];
  if (c.oss && tool.licenseType !== "open_source") out.push("open source");
  if (c.selfHost && (tool.hosting === "managed" || tool.hosting === null)) out.push("self-hostable");
  if (c.budget === "free-plan" && !FREE_TO_START.has(tool.pricingModel)) out.push("free plan");
  if (c.budget === "free-forever" && !FREE_MODELS.has(tool.pricingModel)) out.push("no paid plan");
  if (c.beginner && !tool.beginnerFriendly) out.push("beginner friendly");
  return out;
}

export type ArchitectLayer = {
  role: string;
  tool: SlimTool;
  original: SlimTool;
  swapped: boolean;
  why: string;
  /** Constraints the chosen tool still doesn't meet (no candidate did). */
  unmet: string[];
  alternatives: SlimTool[];
  fixedNote?: string;
};

export function architect(recipe: StackRecipe, tools: Map<string, SlimTool>, c: Constraints): ArchitectLayer[] {
  const used = new Set<string>();
  // Recipes reuse one platform for several layers (e.g. Convex for backend and
  // database); once it's swapped, its replacement covers those layers too.
  const replaced = new Map<string, SlimTool>();
  const layers: ArchitectLayer[] = [];
  for (const layer of recipe.layers) {
    const original = tools.get(layer.tool);
    if (!original) continue;
    const alternatives = layer.alternatives.map((s) => tools.get(s)).filter((t): t is SlimTool => t !== undefined);
    const fixedNote = FIXED[original.slug];
    const misses = unmet(original, c);

    const prior = replaced.get(original.slug);
    if (prior && misses.length && rolesOf(prior.slug).some((r) => rolesOf(original.slug).includes(r))) {
      layers.push({
        role: layer.role,
        tool: prior,
        original,
        swapped: true,
        why: `${prior.name} also covers this layer, replacing ${original.name}.`,
        unmet: [],
        alternatives: [original, ...alternatives.filter((a) => a.slug !== prior.slug)],
      });
      continue;
    }

    if (!misses.length || fixedNote) {
      layers.push({ role: layer.role, tool: original, original, swapped: false, why: layer.why, unmet: fixedNote ? [] : misses, alternatives, fixedNote: misses.length ? fixedNote : undefined });
      used.add(original.slug);
      continue;
    }

    const role = rolesOf(original.slug)[0];
    const sameRole = role
      ? Object.entries(TOOL_ROLES)
          .filter(([slug, roles]) => roles.includes(role) && slug !== original.slug)
          .map(([slug]) => tools.get(slug))
          .filter((t): t is SlimTool => t !== undefined)
          .sort((a, b) => (b.repo?.stars ?? 0) - (a.repo?.stars ?? 0))
      : [];
    // Prefer something not already used in another layer (e.g. a platform
    // chosen for "Backend" shouldn't also replace "Authentication" blindly).
    const pool = [...alternatives, ...sameRole.filter((t) => !alternatives.includes(t))];
    const pick = pool.find((t) => !unmet(t, c).length && !used.has(t.slug)) ?? pool.find((t) => !unmet(t, c).length);

    if (pick) {
      replaced.set(original.slug, pick);
      layers.push({
        role: layer.role,
        tool: pick,
        original,
        swapped: true,
        why: `Swapped from ${original.name}, which isn't ${misses.join(" or ")}. ${pick.tagline}`,
        unmet: [],
        alternatives: [original, ...alternatives.filter((a) => a.slug !== pick.slug)],
      });
      used.add(pick.slug);
    } else {
      layers.push({ role: layer.role, tool: original, original, swapped: false, why: layer.why, unmet: misses, alternatives });
      used.add(original.slug);
    }
  }
  return layers;
}
