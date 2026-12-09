"use client";

import { useMemo, useState } from "react";
import { ROLES, rolesOf } from "@/data/roles";
import type { ToolCardData } from "@/lib/catalog";
import { FREE_MODELS, FREE_TO_START, KIND_LABEL, cn } from "@/lib/utils";
import { ToolCard, type CategoryMeta } from "../tool-card";

type Base = Pick<ToolCardData, "slug" | "name" | "categories" | "tags" | "kind" | "hosting">;

const CONSTRAINTS = [
  { key: "oss", label: "Open source", test: (t: ToolCardData) => t.licenseType === "open_source" },
  { key: "free", label: "No paid plan needed", test: (t: ToolCardData) => FREE_MODELS.has(t.pricingModel) },
  { key: "freeplan", label: "Has a free plan", test: (t: ToolCardData) => FREE_TO_START.has(t.pricingModel) },
  { key: "self", label: "Self-hostable", test: (t: ToolCardData) => t.hosting !== "managed" && t.hosting !== null },
  { key: "beginner", label: "Beginner friendly", test: (t: ToolCardData) => t.beginnerFriendly },
  {
    key: "active",
    label: "Pushed in the last 6 months",
    test: (t: ToolCardData) => Boolean(t.repo && !t.repo.archived && t.repo.pushedAt && t.repo.fetchedAt - t.repo.pushedAt < 183 * 86_400_000),
  },
] as const;

type Key = (typeof CONSTRAINTS)[number]["key"];

export function AlternativesResults({
  base,
  curated,
  candidates,
  categories,
}: {
  base: Base;
  curated: string[];
  candidates: ToolCardData[];
  categories: CategoryMeta;
}) {
  const [active, setActive] = useState<Set<Key>>(new Set());
  const toggle = (k: Key) =>
    setActive((s) => {
      const next = new Set(s);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  const ranked = useMemo(() => {
    const baseTags = new Set(base.tags);
    const baseRoles = rolesOf(base.slug);
    return candidates
      .map((t) => {
        const reasons: string[] = [];
        let score = 0;
        const isCurated = curated.includes(t.slug);
        if (isCurated) {
          score += 50;
          reasons.push(`Listed as an alternative to ${base.name}`);
        }
        const sharedRoles = rolesOf(t.slug).filter((r) => baseRoles.includes(r));
        if (sharedRoles.length) {
          score += 30;
          reasons.push(`Same role: ${sharedRoles.map((r) => ROLES[r].label).join(", ")}`);
        }
        const sharedCats = t.categories.filter((c) => base.categories.includes(c));
        if (sharedCats.length) {
          score += sharedCats.length * 6;
          reasons.push(`Same category: ${sharedCats.map((c) => categories[c]?.name ?? c).join(", ")}`);
        }
        const sharedTags = t.tags.filter((tag) => baseTags.has(tag));
        if (sharedTags.length) {
          score += Math.min(sharedTags.length, 4) * 5;
          reasons.push(`Shared tags: ${sharedTags.slice(0, 4).join(", ")}`);
        }
        const sameKind = Boolean(t.kind && t.kind === base.kind);
        if (sameKind) {
          score += 6;
          reasons.push(`Also a ${KIND_LABEL[t.kind!].toLowerCase()}`);
        }
        if (t.hosting && t.hosting === base.hosting) score += 3;
        // A broad category alone isn't enough: require a stated alternative,
        // the same role, or real overlap in tags.
        const relevant =
          isCurated || sharedRoles.length > 0 || (sharedCats.length > 0 && sharedTags.length >= 2) || (sameKind && sharedTags.length >= 1);
        return { tool: t, score, reasons, relevant };
      })
      .filter((r) => r.relevant)
      .sort((a, b) => b.score - a.score || (b.tool.repo?.stars ?? 0) - (a.tool.repo?.stars ?? 0));
  }, [candidates, curated, base, categories]);

  const filtered = ranked.filter((r) => [...active].every((k) => CONSTRAINTS.find((c) => c.key === k)!.test(r.tool)));

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="label mb-3 text-muted">Must be</legend>
        <div className="flex flex-wrap gap-2">
          {CONSTRAINTS.map((c) => {
            const on = active.has(c.key);
            const count = ranked.filter((r) => c.test(r.tool)).length;
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(c.key)}
                className={cn("label flex h-9 items-center gap-2 rounded-full border px-4", on ? "border-cta bg-cta text-cta-ink" : "border-line hover:border-line-strong")}
              >
                {c.label} <span className={on ? "opacity-80" : "text-muted"}>{count}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <p className="label text-muted" aria-live="polite" data-testid="alt-count">
        {filtered.length} {filtered.length === 1 ? "alternative" : "alternatives"} to {base.name}
      </p>
      {filtered.length ? (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.slice(0, 24).map((r) => (
            <li key={r.tool.slug} className="flex flex-col gap-2">
              <ToolCard tool={r.tool} categories={categories} />
              <ul className="space-y-0.5 px-1 text-xs text-muted" aria-label={`Why ${r.tool.name} matches`}>
                {r.reasons.slice(0, 3).map((reason) => (
                  <li key={reason}>• {reason}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel p-8 text-center text-muted">No alternatives meet every constraint. Try removing one.</p>
      )}
    </div>
  );
}
