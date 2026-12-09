"use client";

import { Boxes, Check, CreditCard, GitBranch, Gift, LayoutGrid, RotateCcw, Search, Server, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { ToolCardData } from "@/lib/catalog";
import type { ToolFacts } from "@/lib/facts";
import { useNow } from "@/lib/use-now";
import {
  FREE_TO_START,
  PAID_MODELS,
  PRICING_MODEL_LABEL,
  cn,
  type Hosting,
  type PricingModel,
  type ToolKind,
} from "@/lib/utils";
import { ToolCard, type CategoryMeta } from "./tool-card";

const PAGE_SIZE = 24;
const RECENT_MS = 30 * 24 * 60 * 60 * 1000;
const UPDATED_MS = 30 * 24 * 60 * 60 * 1000;

const KIND_FILTERS: { key: string; label: string; test: (kind: ToolKind) => boolean }[] = [
  { key: "app", label: "App or platform", test: (k) => k === "product" || k === "platform" },
  { key: "code", label: "Framework or library", test: (k) => k === "framework" || k === "library" || k === "runtime" },
  { key: "model", label: "AI model", test: (k) => k === "model" },
  { key: "mcp", label: "MCP server", test: (k) => k === "mcp_server" },
  { key: "api", label: "API or CLI", test: (k) => k === "api" || k === "cli" },
];

const HOST_FILTERS: { key: string; label: string; test: (host: Hosting) => boolean }[] = [
  { key: "managed", label: "Cloud / managed", test: (h) => h === "managed" },
  { key: "self", label: "Self-hosted", test: (h) => h === "self_hosted" || h === "both" },
  { key: "local", label: "Local / install", test: (h) => h === "local" || h === "library" },
];

type TraitCtx = { now: number | null; commercial: Set<string>; noCard: Set<string> };

/** `quick` traits also appear as one-click chips under the three main filters. */
const TRAITS: { key: string; label: string; quick?: true; test: (t: ToolCardData, ctx: TraitCtx) => boolean }[] = [
  { key: "beginner", label: "Beginner friendly", quick: true, test: (t) => t.beginnerFriendly },
  { key: "commercial", label: "Commercial use", quick: true, test: (t, c) => c.commercial.has(t.slug) },
  { key: "free-plan", label: "Free tier", quick: true, test: (t) => FREE_TO_START.has(t.pricingModel) },
  { key: "no-card", label: "No credit card", test: (t, c) => c.noCard.has(t.slug) },
  {
    key: "updated",
    label: "Recently updated",
    test: (t, c) => c.now !== null && t.repo?.pushedAt != null && c.now - t.repo.pushedAt < UPDATED_MS,
  },
  { key: "ai", label: "AI powered", test: (t) => t.aiPowered },
  { key: "repo", label: "Has a GitHub repository", test: (t) => t.repo !== null },
  { key: "maintained", label: "Not archived", test: (t) => !t.repo?.archived },
  { key: "recent", label: "Recently added", test: (t, c) => c.now !== null && c.now - t.createdAt < RECENT_MS },
];

const TRAIT_HELP: Record<string, string> = {
  commercial: "Every license the tool uses permits commercial use",
  "free-plan": "Free forever, a free tier or freemium",
  "no-card": "Official pricing page says no card is needed",
  updated: "GitHub activity in the last 30 days",
};

type SortKey = "relevant" | "az" | "recent" | "stars";
type View = "" | "free" | "paid";

/** Old ?filters= values (used by earlier links) mapped to the new filters. */
const LEGACY: Record<string, { price?: PricingModel[]; oss?: true; trait?: string }> = {
  free: { price: ["free_forever"] },
  freemium: { price: ["freemium", "free_tier"] },
  paid: { price: ["paid", "usage_based", "free_trial"] },
  "open-source": { oss: true },
  beginner: { trait: "beginner" },
  ai: { trait: "ai" },
  recent: { trait: "recent" },
};

function readList(params: URLSearchParams, key: string) {
  return (params.get(key) ?? "").split(",").filter(Boolean);
}

function initialState(params: URLSearchParams) {
  const price = new Set(readList(params, "price") as PricingModel[]);
  const traits = new Set(readList(params, "traits"));
  let oss = params.get("oss") === "1";
  for (const key of readList(params, "filters")) {
    const legacy = LEGACY[key];
    legacy?.price?.forEach((p) => price.add(p));
    if (legacy?.oss) oss = true;
    if (legacy?.trait) traits.add(legacy.trait);
  }
  const view = params.get("view");
  return {
    query: params.get("q") ?? "",
    view: (view === "free" || view === "paid" ? view : "") as View,
    oss,
    price,
    kind: new Set(readList(params, "kind")),
    host: new Set(readList(params, "host")),
    traits,
    category: params.get("category") ?? "",
    sort: ((params.get("sort") as SortKey) || "relevant") as SortKey,
  };
}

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
  focusCategory,
  facts,
  highlights,
  placeholder = "Search tools, open-source projects, AI models, MCP servers...",
  label = "tools",
}: {
  tools: ToolCardData[];
  categories: CategoryMeta;
  /** Show a category filter (Explore page); omitted on category pages. */
  categoryOptions?: { slug: string; name: string }[];
  /** Category page slug: every card takes this category's colour. */
  focusCategory?: string;
  /** Server-verified facts behind the commercial-use and no-card filters. */
  facts?: ToolFacts;
  /** Curated rails shown under the filters until any filter or search is used. */
  highlights?: ReactNode;
  placeholder?: string;
  /** Noun for the free/paid/open-source toggles, e.g. "Frontend tools". */
  label?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const now = useNow();
  const ctx = useMemo<TraitCtx>(
    () => ({ now, commercial: new Set(facts?.commercial ?? []), noCard: new Set(facts?.noCard ?? []) }),
    [now, facts],
  );

  // The first render is the full, server-rendered index. URL filters are applied
  // after hydration so crawlers and slow devices get cards immediately instead
  // of an empty Suspense fallback (and the footer no longer jumps once it
  // resolves). URL state stays shareable: the effect below writes it back.
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>("");
  const [oss, setOss] = useState(false);
  const [price, setPrice] = useState<Set<PricingModel>>(() => new Set());
  const [kind, setKind] = useState<Set<string>>(() => new Set());
  const [host, setHost] = useState<Set<string>>(() => new Set());
  const [traits, setTraits] = useState<Set<string>>(() => new Set());
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortKey>("relevant");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);
  const [urlReady, setUrlReady] = useState(false);
  const deferredQuery = useDeferredValue(query);

  // Deep links are read by a tiny client boundary under its own Suspense. The
  // explorer itself never calls `useSearchParams`, so the full index is still
  // prerendered — crawlers and slow devices see cards, not a loading message.
  const applyParams = useCallback((params: URLSearchParams) => {
    const init = initialState(params);
    if (init.query) setQuery(init.query);
    if (init.view) setView(init.view);
    if (init.oss) setOss(true);
    if (init.price.size) setPrice(init.price);
    if (init.kind.size) setKind(init.kind);
    if (init.host.size) setHost(init.host);
    if (init.traits.size) setTraits(init.traits);
    if (init.category) setCategory(init.category);
    if (init.sort !== "relevant") setSort(init.sort);
    setUrlReady(true);
  }, []);

  // Keep the URL in sync so filtered views are shareable and survive reloads.
  // Wait until the deep-link read above is done so it cannot be overwritten.
  useEffect(() => {
    if (!urlReady) return;
    const next = new URLSearchParams();
    if (deferredQuery.trim()) next.set("q", deferredQuery.trim());
    if (view) next.set("view", view);
    if (oss) next.set("oss", "1");
    if (price.size) next.set("price", [...price].join(","));
    if (kind.size) next.set("kind", [...kind].join(","));
    if (host.size) next.set("host", [...host].join(","));
    if (traits.size) next.set("traits", [...traits].join(","));
    if (category) next.set("category", category);
    if (sort !== "relevant") next.set("sort", sort);
    const qs = next.toString();
    if (qs !== window.location.search.replace(/^\?/, "")) {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  }, [urlReady, deferredQuery, view, oss, price, kind, host, traits, category, sort, pathname, router]);

  const filterKey = [deferredQuery, view, oss, [...price], [...kind], [...host], [...traits], category, sort].join("|");
  // Start from the first page whenever the result set changes (adjusting state
  // during render, as React recommends, instead of in an effect).
  const [lastKey, setLastKey] = useState(filterKey);
  if (filterKey !== lastKey) {
    setLastKey(filterKey);
    setVisible(PAGE_SIZE);
  }

  const inScope = useMemo(
    () => (category ? tools.filter((t) => t.categories.includes(category)) : tools),
    [tools, category],
  );

  // Each count reflects the other active option, so "Paid" shows how many paid
  // tools are open source once "Open Source" is on (and vice versa).
  const segmentCounts = useMemo(() => {
    const isOss = (t: ToolCardData) => t.licenseType === "open_source";
    const inView = (t: ToolCardData) =>
      view === "free" ? FREE_TO_START.has(t.pricingModel) : view === "paid" ? PAID_MODELS.has(t.pricingModel) : true;
    return {
      free: inScope.filter((t) => FREE_TO_START.has(t.pricingModel) && (!oss || isOss(t))).length,
      paid: inScope.filter((t) => PAID_MODELS.has(t.pricingModel) && (!oss || isOss(t))).length,
      oss: inScope.filter((t) => isOss(t) && inView(t)).length,
    };
  }, [inScope, view, oss]);

  const results = useMemo(() => {
    const terms = deferredQuery.toLowerCase().split(/\s+/).filter(Boolean);
    const activeTraits = TRAITS.filter((t) => traits.has(t.key));
    const scored: { tool: ToolCardData; score: number }[] = [];
    for (const tool of inScope) {
      if (view === "free" && !FREE_TO_START.has(tool.pricingModel)) continue;
      if (view === "paid" && !PAID_MODELS.has(tool.pricingModel)) continue;
      if (oss && tool.licenseType !== "open_source") continue;
      // Options inside one group are alternatives (OR); groups combine (AND).
      if (price.size && !price.has(tool.pricingModel)) continue;
      if (kind.size && !(tool.kind && KIND_FILTERS.some((f) => kind.has(f.key) && f.test(tool.kind!)))) continue;
      if (host.size && !(tool.hosting && HOST_FILTERS.some((f) => host.has(f.key) && f.test(tool.hosting!)))) continue;
      if (!activeTraits.every((t) => t.test(tool, ctx))) continue;
      const s = terms.length ? score(tool, terms) : 1;
      if (s > 0) scored.push({ tool, score: s });
    }
    scored.sort((a, b) => {
      if (sort === "az") return a.tool.name.localeCompare(b.tool.name);
      if (sort === "recent") return b.tool.createdAt - a.tool.createdAt || a.tool.name.localeCompare(b.tool.name);
      if (sort === "stars") return (b.tool.repo?.stars ?? -1) - (a.tool.repo?.stars ?? -1) || a.tool.name.localeCompare(b.tool.name);
      if (terms.length) return b.score - a.score || a.tool.name.localeCompare(b.tool.name);
      return Number(b.tool.featured) - Number(a.tool.featured) || a.tool.name.localeCompare(b.tool.name);
    });
    return scored.map((s) => s.tool);
  }, [inScope, deferredQuery, view, oss, price, kind, host, traits, sort, ctx]);

  // Quick chips with nothing to show in this scope are hidden, not shown empty.
  const quickTraits = useMemo(
    () =>
      TRAITS.filter((t) => t.quick)
        .map((t) => ({ ...t, count: inScope.filter((tool) => t.test(tool, ctx)).length }))
        .filter((t) => t.count > 0 || traits.has(t.key)),
    [inScope, ctx, traits],
  );

  function toggleIn<T>(set: Set<T>, value: T, update: (next: Set<T>) => void) {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    update(next);
  }

  function reset() {
    setQuery("");
    setView("");
    setOss(false);
    setPrice(new Set());
    setKind(new Set());
    setHost(new Set());
    setTraits(new Set());
    setCategory("");
    setSort("relevant");
  }

  const activeChips: { key: string; label: string; remove: () => void }[] = [
    ...(view ? [{ key: "view", label: view === "free" ? "Free tools" : "Paid tools", remove: () => setView("") }] : []),
    ...(oss ? [{ key: "oss", label: "Open source", remove: () => setOss(false) }] : []),
    ...[...price].map((p) => ({ key: `p-${p}`, label: PRICING_MODEL_LABEL[p], remove: () => toggleIn(price, p, setPrice) })),
    ...[...kind].map((k) => ({
      key: `k-${k}`,
      label: KIND_FILTERS.find((f) => f.key === k)?.label ?? k,
      remove: () => toggleIn(kind, k, setKind),
    })),
    ...[...host].map((h) => ({
      key: `h-${h}`,
      label: HOST_FILTERS.find((f) => f.key === h)?.label ?? h,
      remove: () => toggleIn(host, h, setHost),
    })),
    ...[...traits].map((t) => ({
      key: `t-${t}`,
      label: TRAITS.find((x) => x.key === t)?.label ?? t,
      remove: () => toggleIn(traits, t, setTraits),
    })),
  ];
  const hasFilters = Boolean(query || category || sort !== "relevant" || activeChips.length);
  const showHighlights = Boolean(highlights) && !hasFilters;
  const panelFilterCount = kind.size + host.size + traits.size + (category ? 1 : 0);

  const filterPanel = (
    <div className="space-y-6">
      {categoryOptions ? (
        <fieldset>
          <legend className="label mb-3 flex items-center gap-2 text-muted">
            <LayoutGrid size={13} aria-hidden="true" /> Category
          </legend>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="field" aria-label="Filter by category">
            <option value="">All categories</option>
            {categoryOptions.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </fieldset>
      ) : null}
      <FilterGroup legend="Tool type" icon={<Boxes size={13} aria-hidden="true" />}>
        {KIND_FILTERS.filter((f) => tools.some((t) => t.kind && f.test(t.kind))).map((f) => (
          <FilterCheckbox key={f.key} label={f.label} checked={kind.has(f.key)} onChange={() => toggleIn(kind, f.key, setKind)} />
        ))}
      </FilterGroup>

      <FilterGroup legend="How you run it" icon={<Server size={13} aria-hidden="true" />}>
        {HOST_FILTERS.filter((f) => tools.some((t) => t.hosting && f.test(t.hosting))).map((f) => (
          <FilterCheckbox key={f.key} label={f.label} checked={host.has(f.key)} onChange={() => toggleIn(host, f.key, setHost)} />
        ))}
      </FilterGroup>

      <FilterGroup legend="Good for" icon={<Sparkles size={13} aria-hidden="true" />}>
        {TRAITS.filter((t) => t.key === "beginner" || t.key === "ai").map((t) => (
          <FilterCheckbox key={t.key} label={t.label} checked={traits.has(t.key)} onChange={() => toggleIn(traits, t.key, setTraits)} />
        ))}
      </FilterGroup>

      {hasFilters ? (
        <button type="button" onClick={reset} className="btn btn-ghost w-full">
          <RotateCcw size={13} aria-hidden="true" /> Clear all filters
        </button>
      ) : null}
    </div>
  );

  return (
    <div>
      <Suspense fallback={null}>
        <UrlParamsSync onChange={applyParams} />
      </Suspense>
      {/* The three primary options: open source and pricing stay visible above the results. */}
      <div role="group" aria-label={`Filter ${label} by open source and pricing`} className="grid grid-cols-1 gap-3 sm:grid-cols-3" data-testid="segment-filters">
        <SegmentButton
          icon={<GitBranch size={18} aria-hidden="true" />}
          title="Open Source"
          hint="OSI-approved license"
          count={segmentCounts.oss}
          pressed={oss}
          tone="#1f7a45"
          onClick={() => setOss((v) => !v)}
          testId="segment-oss"
        />
        <SegmentButton
          icon={<Gift size={18} aria-hidden="true" />}
          title="Free"
          hint="Free forever or a usable free tier"
          count={segmentCounts.free}
          pressed={view === "free"}
          tone="#0f7f8a"
          onClick={() => setView((v) => (v === "free" ? "" : "free"))}
          testId="segment-free"
        />
        <SegmentButton
          icon={<CreditCard size={18} aria-hidden="true" />}
          title="Paid"
          hint="Paid plans or usage pricing"
          count={segmentCounts.paid}
          pressed={view === "paid"}
          tone="#c2410c"
          onClick={() => setView((v) => (v === "paid" ? "" : "paid"))}
          testId="segment-paid"
        />
      </div>
      {quickTraits.length ? (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Quick filters" data-testid="quick-filters">
          {quickTraits.map((t) => {
            const on = traits.has(t.key);
            return (
              <li key={t.key}>
                <button
                  type="button"
                  aria-pressed={on}
                  title={TRAIT_HELP[t.key]}
                  onClick={() => toggleIn(traits, t.key, setTraits)}
                  className={cn(
                    "flex h-8 items-center gap-1.5 rounded-sm border px-3 text-xs font-semibold transition",
                    on ? "border-terminal bg-terminal/15 text-terminal" : "border-line bg-surface text-text hover:border-terminal/50 hover:bg-surface-2",
                  )}
                >
                  {on ? <Check size={12} aria-hidden="true" /> : null}
                  {t.label}
                  <span className={cn("font-mono text-[0.625rem]", on ? "opacity-80" : "text-muted")}>{t.count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {showHighlights ? <div className="mt-10 space-y-12">{highlights}</div> : null}

      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start">
        <aside
          className="panel hidden w-64 shrink-0 p-5 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto"
          aria-label="Filters"
        >
          <div className="mb-5 flex items-center justify-between gap-2">
            <p className="label flex items-center gap-2 text-text">
              <SlidersHorizontal size={13} aria-hidden="true" /> Filters
            </p>
            {panelFilterCount ? (
              <span className="label rounded-sm border border-line bg-surface-2 px-2 py-0.5 text-[0.625rem] text-muted">{panelFilterCount}</span>
            ) : null}
          </div>
          {filterPanel}
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Search {label}</span>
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
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="btn btn-ghost lg:hidden"
                aria-expanded={showFilters}
                aria-controls="mobile-filters"
              >
                <SlidersHorizontal size={15} aria-hidden="true" /> Filters{panelFilterCount ? ` (${panelFilterCount})` : ""}
              </button>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="field w-auto min-w-0 flex-1 sm:min-w-44 sm:flex-none" aria-label="Sort tools">
                <option value="relevant">Most relevant</option>
                <option value="az">A–Z</option>
                <option value="stars">Most GitHub stars</option>
                <option value="recent">Recently added</option>
              </select>
            </div>
          </div>

          {showFilters ? (
            <div id="mobile-filters" className="panel mt-3 p-5 lg:hidden">
              {filterPanel}
            </div>
          ) : null}

          {activeChips.length ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
              {activeChips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={chip.remove}
                    className="squish flex items-center gap-1.5 rounded-sm border-2 border-terminal/50 bg-terminal/10 px-3 py-1.5 text-xs font-semibold text-terminal shadow-[2px_2px_0_var(--terminal)] hover:border-terminal"
                  >
                    {chip.label}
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
              <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3" data-testid="tool-results">
                {results.slice(0, visible).map((tool) => (
                  <li key={tool.id}>
                    <ToolCard tool={tool} categories={categories} focusCategory={focusCategory} />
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
    </div>
  );
}

/** Isolated so `useSearchParams` only opts this boundary into client rendering. */
function UrlParamsSync({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const params = useSearchParams();
  // Apply the deep link exactly once. Listening to every params identity change
  // would re-apply stale filters right after the user's own action (e.g. Reset)
  // calls router.replace, so the two URL writers would fight each other.
  const applied = useRef(false);
  useEffect(() => {
    if (applied.current) return;
    applied.current = true;
    onChange(new URLSearchParams(params.toString()));
  }, [params, onChange]);
  return null;
}

function SegmentButton({
  icon,
  title,
  hint,
  count,
  pressed,
  tone,
  onClick,
  testId,
}: {
  icon: ReactNode;
  title: string;
  hint: string;
  count: number;
  pressed: boolean;
  tone: string;
  onClick: () => void;
  testId: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      data-testid={testId}
      style={{ ["--tone" as string]: tone } as CSSProperties}
      className="segment-card group flex items-center gap-3 rounded-md border-2 p-4 text-left transition hover:-translate-y-0.5 hover:rotate-[0.4deg] active:scale-[0.98]"
    >
      <span className="segment-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 transition group-hover:-rotate-6">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-bold">{title}</span>
        <span className="block truncate text-xs text-muted">{hint}</span>
      </span>
      <span className="label segment-count text-sm">{count}</span>
    </button>
  );
}

function FilterGroup({ legend, icon, children }: { legend: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="label mb-3 flex items-center gap-2 text-muted">
        {icon}
        {legend}
      </legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  );
}

function FilterCheckbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-sm text-text transition hover:translate-x-1 hover:text-terminal">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="playful-check h-5 w-5 shrink-0 cursor-pointer accent-[var(--primary)]"
      />
      {label}
    </label>
  );
}
