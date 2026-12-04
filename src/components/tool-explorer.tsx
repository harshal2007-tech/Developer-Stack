"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import type { ToolCardData } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { ToolCard, type CategoryMeta } from "./tool-card";

const PAGE_SIZE = 24;
const RECENT_MS = 30 * 24 * 60 * 60 * 1000;

const FILTERS = [
  { key: "free", label: "Free", test: (t: ToolCardData) => t.pricing === "free" },
  { key: "freemium", label: "Freemium", test: (t: ToolCardData) => t.pricing === "freemium" },
  { key: "paid", label: "Paid", test: (t: ToolCardData) => t.pricing === "paid" },
  { key: "open-source", label: "Open source", test: (t: ToolCardData) => t.openSource },
  { key: "beginner", label: "Beginner friendly", test: (t: ToolCardData) => t.beginnerFriendly },
  { key: "ai", label: "AI powered", test: (t: ToolCardData) => t.aiPowered },
  { key: "recent", label: "Recently added", test: (t: ToolCardData) => Date.now() - t.createdAt < RECENT_MS },
] as const;

const PRICING_KEYS = new Set(["free", "freemium", "paid"]);
type SortKey = "relevant" | "az" | "recent";

function score(tool: ToolCardData, terms: string[]): number {
  let total = 0;
  const name = tool.name.toLowerCase();
  for (const term of terms) {
    if (name === term) total += 100;
    else if (name.startsWith(term)) total += 60;
    else if (name.includes(term)) total += 40;
    else if (tool.tags.some((t) => t.includes(term))) total += 25;
    else if (tool.tagline.toLowerCase().includes(term)) total += 15;
    else if (tool.searchText.includes(term)) total += 8;
    else return 0; // every term must match somewhere
  }
  return total + (tool.featured ? 2 : 0);
}

export function ToolExplorer({
  tools,
  categories,
  categoryOptions,
  placeholder = "Search developer tools, AI agents, platforms...",
}: {
  tools: ToolCardData[];
  categories: CategoryMeta;
  /** Show a category filter (Explore page); omitted on category pages. */
  categoryOptions?: { slug: string; name: string }[];
  placeholder?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [active, setActive] = useState<Set<string>>(
    () => new Set((params.get("filters") ?? "").split(",").filter(Boolean)),
  );
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [sort, setSort] = useState<SortKey>((params.get("sort") as SortKey) || "relevant");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);
  const deferredQuery = useDeferredValue(query);

  // Keep the URL in sync so filtered views are shareable and survive reloads.
  useEffect(() => {
    const next = new URLSearchParams();
    if (deferredQuery.trim()) next.set("q", deferredQuery.trim());
    if (active.size) next.set("filters", [...active].join(","));
    if (category) next.set("category", category);
    if (sort !== "relevant") next.set("sort", sort);
    const qs = next.toString();
    const current = params.toString();
    if (qs !== current) router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- params is read only for comparison
  }, [deferredQuery, active, category, sort, pathname, router]);

  // Start from the first page whenever the result set changes (adjusting state
  // during render, as React recommends, instead of in an effect).
  const resultKey = `${deferredQuery}|${[...active].join(",")}|${category}|${sort}`;
  const [lastResultKey, setLastResultKey] = useState(resultKey);
  if (resultKey !== lastResultKey) {
    setLastResultKey(resultKey);
    setVisible(PAGE_SIZE);
  }

  const results = useMemo(() => {
    const terms = deferredQuery.toLowerCase().split(/\s+/).filter(Boolean);
    const pricing = [...active].filter((k) => PRICING_KEYS.has(k));
    const traits = FILTERS.filter((f) => !PRICING_KEYS.has(f.key) && active.has(f.key));

    const scored: { tool: ToolCardData; score: number }[] = [];
    for (const tool of tools) {
      if (category && !tool.categories.includes(category)) continue;
      // Pricing filters are alternatives (OR); trait filters must all match (AND).
      if (pricing.length && !pricing.includes(tool.pricing)) continue;
      if (!traits.every((f) => f.test(tool))) continue;
      const s = terms.length ? score(tool, terms) : 1;
      if (s > 0) scored.push({ tool, score: s });
    }

    scored.sort((a, b) => {
      if (sort === "az") return a.tool.name.localeCompare(b.tool.name);
      if (sort === "recent") return b.tool.createdAt - a.tool.createdAt || a.tool.name.localeCompare(b.tool.name);
      if (terms.length) return b.score - a.score || a.tool.name.localeCompare(b.tool.name);
      return Number(b.tool.featured) - Number(a.tool.featured) || a.tool.name.localeCompare(b.tool.name);
    });
    return scored.map((s) => s.tool);
  }, [tools, deferredQuery, active, category, sort]);

  function toggle(key: string) {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function reset() {
    setQuery("");
    setActive(new Set());
    setCategory("");
    setSort("relevant");
  }

  const hasFilters = query || active.size || category || sort !== "relevant";

  const filterPanel = (
    <div className="space-y-6">
      {categoryOptions ? (
        <fieldset>
          <legend className="label mb-3 text-muted">Category</legend>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="field"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categoryOptions.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </fieldset>
      ) : null}
      <fieldset>
        <legend className="label mb-3 text-muted">Pricing</legend>
        <div className="space-y-2.5">
          {FILTERS.filter((f) => PRICING_KEYS.has(f.key)).map((f) => (
            <FilterCheckbox key={f.key} label={f.label} checked={active.has(f.key)} onChange={() => toggle(f.key)} />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label mb-3 text-muted">Traits</legend>
        <div className="space-y-2.5">
          {FILTERS.filter((f) => !PRICING_KEYS.has(f.key)).map((f) => (
            <FilterCheckbox key={f.key} label={f.label} checked={active.has(f.key)} onChange={() => toggle(f.key)} />
          ))}
        </div>
      </fieldset>
      {hasFilters ? (
        <button type="button" onClick={reset} className="btn btn-ghost w-full">
          Clear all
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
      <aside className="panel hidden w-64 shrink-0 p-5 lg:sticky lg:top-24 lg:block" aria-label="Filters">
        <p className="label mb-5 text-terminal">Filters</p>
        {filterPanel}
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search tools</span>
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="field pl-10"
              autoComplete="off"
              data-testid="tool-search"
            />
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="btn btn-ghost lg:hidden"
              aria-expanded={showFilters}
              aria-controls="mobile-filters"
            >
              <SlidersHorizontal size={15} aria-hidden="true" /> Filters{active.size ? ` (${active.size})` : ""}
            </button>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="field w-auto min-w-44"
              aria-label="Sort tools"
            >
              <option value="relevant">Most relevant</option>
              <option value="az">A–Z</option>
              <option value="recent">Recently added</option>
            </select>
          </div>
        </div>

        {showFilters ? (
          <div id="mobile-filters" className="panel mt-3 p-5 lg:hidden">
            {filterPanel}
          </div>
        ) : null}

        {active.size ? (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
            {[...active].map((key) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => toggle(key)}
                  className="label flex items-center gap-1.5 rounded border border-terminal px-2.5 py-1.5 text-terminal"
                >
                  {FILTERS.find((f) => f.key === key)?.label ?? key}
                  <X size={12} aria-hidden="true" />
                  <span className="sr-only">Remove filter</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <p className="label mt-5 text-muted" aria-live="polite" data-testid="result-count">
          {results.length === 1 ? "1 tool" : `${results.length} tools`}
          {deferredQuery.trim() ? ` matching “${deferredQuery.trim()}”` : ""}
        </p>

        {results.length === 0 ? (
          <div className="panel mt-6 flex flex-col items-center gap-4 px-6 py-16 text-center">
            <p className="font-display text-2xl font-bold">No tools match</p>
            <p className="max-w-md text-muted">Try a broader search term or remove a filter.</p>
            <button type="button" onClick={reset} className="btn btn-outline">
              Reset search
            </button>
          </div>
        ) : (
          <>
            <ul className={cn("mt-6 grid gap-6 sm:grid-cols-2", categoryOptions ? "xl:grid-cols-3" : "xl:grid-cols-3")}>
              {results.slice(0, visible).map((tool) => (
                <li key={tool.id}>
                  <ToolCard tool={tool} categories={categories} />
                </li>
              ))}
            </ul>
            {visible < results.length ? (
              <div className="mt-10 flex justify-center">
                <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn btn-outline">
                  Show more ({results.length - visible} left)
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function FilterCheckbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-text">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-[var(--terminal)]" />
      {label}
    </label>
  );
}
