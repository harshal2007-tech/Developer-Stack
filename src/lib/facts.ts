import { licensesIn } from "@/data/licenses";
import { PRICING } from "@/data/pricing";
import type { ToolCardData } from "./catalog";

/**
 * Verified facts the explorer's quick filters need, computed on the server so
 * the license and pricing tables never ship to the browser.
 *
 * - commercial: every license the tool ships under permits commercial use
 *   (read from the license text; proprietary terms are not inferred).
 * - noCard: the vendor's official pricing page says no credit card is needed.
 */
export type ToolFacts = { commercial: string[]; noCard: string[] };

const NO_CARD = new Set(PRICING.filter((p) => p.freeLimits.some((l) => /no credit card/i.test(l))).map((p) => p.slug));

export function toolFacts(tools: ToolCardData[]): ToolFacts {
  const commercial: string[] = [];
  const noCard: string[] = [];
  for (const t of tools) {
    const licenses = licensesIn(t.license);
    if (licenses.length && licenses.every((l) => l.commercialUse === "allowed" || l.commercialUse === "allowed-with-conditions")) {
      commercial.push(t.slug);
    }
    if (NO_CARD.has(t.slug)) noCard.push(t.slug);
  }
  return { commercial, noCard };
}
