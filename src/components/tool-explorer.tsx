"use client";

import { Check, CreditCard, GitBranch, Gift, LayoutGrid, RotateCcw, Scale, Search, Server, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ToolCardData } from "@/lib/catalog";
import type { ToolFacts } from "@/lib/facts";
import { useNow } from "@/lib/use-now";
import {
  FREE_TO_START,
  HOSTING_LABEL,
  KIND_LABEL,
  LICENSE_TYPE_LABEL,
  PAID_MODELS,
  PRICING_MODEL_LABEL,
  cn,
  type Hosting,
  type LicenseType,
  type PricingModel,
  type ToolKind,
} from "@/lib/utils";
import { ToolCard, type CategoryMeta } from "./tool-card";

const PAGE_SIZE = 24;
const RECENT_MS = 30 * 24 * 60 * 60 * 1000;
const UPDATED_MS = 30 * 24 * 60 * 60 * 1000;

const PRICING_ORDER: PricingModel[] = ["free_forever", "free_tier", "freemium", "free_trial", "paid", "usage_based", "unknown"];
const LICENSE_ORDER: LicenseType[] = ["open_source", "source_available", "proprietary", "unknown"];
const HOSTING_ORDER: Hosting[] = ["managed", "self_hosted", "both", "local", "library"];

type TraitCtx = { now: number | null; commercial: Set<string>; noCard: Set<string> };

/** `quick` traits also appear as one-click chips under the three main filters. */
const TRAITS: { key: string; label: string; quick?: true; test: (t: ToolCardData, ctx: TraitCtx) => boolean }[] = [
  { key: "beginner", label: "Beginner friendly", quick: true, test: (t) => t.beginnerFriendly },
  { key: "commercial", label: "Commercial use", quick: true, test: (t, c) => c.commercial.has(t.slug) },
  { key: "self-hosted", label: "Self-hosted", quick: true, test: (t) => t.hosting === "self_hosted" || t.hosting === "both" },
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
  "self-hosted": "You can run it on your own servers",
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
    license: new Set(readList(params, "license") as LicenseType[]),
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
  const params = useSearchParams();
  const now = useNow();
  const ctx = useMemo<TraitCtx>(
    () => ({ now, commercial: new Set(facts?.commercial ?? []), noCard: new Set(facts?.noCard ?? []) }),
    [now, facts],
  );

  const [init] = useState(() => initialState(new URLSearchParams(params.toString())));
  const [query, setQuery] = useState(init.query);
  const [view, setView] = useState<View>(init.view);
  const [oss, setOss] = useState(init.oss);
  const [price, setPrice] = useState(init.price);
  const [license, setLicense] = useState(init.license);
  const [kind, setKind] = useState(init.kind);
  const [host, setHost] = useState(init.host);
  const [traits, setTraits] = useState(init.traits);
  const [category, setCategory] = useState(init.category);
  const [sort, setSort] = useState<SortKey>(init.sort);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);
  const deferredQuery = useDeferredValue(query);

  // Keep the URL in sync so filtered views are shareable and survive reloads.
  useEffect(() => {
    const next = new URLSearchParams();
    if (deferredQuery.trim()) next.set("q", deferredQuery.trim());
    if (view) next.set("view", view);
    if (oss) next.set("oss", "1");
    if (price.size) next.set("price", [...price].join(","));
    if (license.size) next.set("license", [...license].join(","));
    if (kind.size) next.set("kind", [...kind].join(","));
    if (host.size) next.set("host", [...host].join(","));
    if (traits.size) next.set("traits", [...traits].join(","));
    if (category) next.set("category", category);
    if (sort !== "relevant") next.set("sort", sort);
    const qs = next.toString();
    if (qs !== params.toString()) router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- params is read only for comparison
  }, [deferredQuery, view, oss, price, license, kind, host, traits, category, sort, pathname, router]);

  const filterKey = [deferredQuery, view, oss, [...price], [...license], [...kind], [...host], [...traits], category, sort].join("|");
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
      if (license.size && !license.has(tool.licenseType)) continue;
      if (kind.size && !(tool.kind && kind.has(tool.kind))) continue;
      if (host.size && !(tool.hosting && host.has(tool.hosting))) continue;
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
  }, [inScope, deferredQuery, view, oss, price, license, kind, host, traits, sort, ctx]);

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
    setLicense(new Set());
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
    ...[...license].map((l) => ({ key: `l-${l}`, label: LICENSE_TYPE_LABEL[l], remove: () => toggleIn(license, l, setLicense) })),
    ...[...kind].map((k) => ({ key: `k-${k}`, label: KIND_LABEL[k as ToolKind] ?? k, remove: () => toggleIn(kind, k, setKind) })),
    ...[...host].map((h) => ({ key: `h-${h}`, label: HOSTING_LABEL[h as Hosting] ?? h, remove: () => toggleIn(host, h, setHost) })),
    ...[...traits].map((t) => ({
      key: `t-${t}`,
      label: TRAITS.find((x) => x.key === t)?.label ?? t,
      remove: () => toggleIn(traits, t, setTraits),
    })),
  ];
  const hasFilters = Boolean(query || category || sort !== "relevant" || activeChips.length);
  const showHighlights = Boolean(highlights) && !hasFilters;
  const panelFilterCount = price.size + license.size + kind.size + host.size + traits.size + (category ? 1 : 0);

  const filterPanel = (
    <div className="space-y-6">
      {categoryOptions ? (
        <fieldset>
          <legend className="label mb-3 flex items-center gap-2 text-muted">
            <LayoutGrid size={13} className="text-terminal" aria-hidden="true" /> Category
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
      <FilterGroup legend="Pricing model" icon={<CreditCard size={13} className="text-[#7cc4f5]" aria-hidden="true" />}>
        {PRICING_ORDER.filter((p) => tools.some((t) => t.pricingModel === p)).map((p) => (
          <FilterCheckbox key={p} label={PRICING_MODEL_LABEL[p]} checked={price.has(p)} onChange={() => toggleIn(price, p, setPrice)} />
        ))}
      </FilterGroup>
      <FilterGroup legend="License" icon={<Scale size={13} className="text-[#f5b544]" aria-hidden="true" />}>
        {LICENSE_ORDER.filter((l) => tools.some((t) => t.licenseType === l)).map((l) => (
          <FilterCheckbox key={l} label={LICENSE_TYPE_LABEL[l]} checked={license.has(l)} onChange={() => toggleIn(license, l, setLicense)} />
        ))}
      </FilterGroup>
      <FilterGroup legend="Hosting" icon={<Server size={13} className="text-[#fb7185]" aria-hidden="true" />}>
        {HOSTING_ORDER.filter((h) => tools.some((t) => t.hosting === h)).map((h) => (
          <FilterCheckbox key={h} label={HOSTING_LABEL[h]} checked={host.has(h)} onChange={() => toggleIn(host, h, setHost)} />
        ))}
      </FilterGroup>
      {hasFilters ? (
        <button type="button" onClick={reset} className="btn btn-ghost w-full border-terminal/40 text-terminal">
          <RotateCcw size={13} aria-hidden="true" /> Clear all filters
        </button>
      ) : null}
    </div>
  );

  return (
    <div>
      {/* The three primary options: licence (open source) and pricing (free / paid) are separate. */}
      <div role="group" aria-label={`Filter ${label} by license and pricing`} className="grid gap-3 sm:grid-cols-3" data-testid="segment-filters">
        <SegmentButton
          icon={<GitBranch size={18} aria-hidden="true" />}
          title="Open Source"
          hint="OSI-approved license"
          count={segmentCounts.oss}
          pressed={oss}
          onClick={() => setOss((v) => !v)}
          testId="segment-oss"
          accent="#3ecf8e"
        />
        <SegmentButton
          icon={<Gift size={18} aria-hidden="true" />}
          title="Free"
          hint="Free forever or a usable free tier"
          count={segmentCounts.free}
          pressed={view === "free"}
          onClick={() => setView((v) => (v === "free" ? "" : "free"))}
          testId="segment-free"
          accent="#7cc4f5"
        />
        <SegmentButton
          icon={<CreditCard size={18} aria-hidden="true" />}
          title="Paid"
          hint="Paid plans or usage pricing"
          count={segmentCounts.paid}
          pressed={view === "paid"}
          onClick={() => setView((v) => (v === "paid" ? "" : "paid"))}
          testId="segment-paid"
          accent="#f5b544"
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
                    "flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition",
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
          className="panel hidden w-64 shrink-0 border-t-2 border-t-terminal p-5 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto"
          aria-label="Filters"
        >
          <div className="mb-5 flex items-center justify-between gap-2">
            <p className="label flex items-center gap-2 text-text">
              <SlidersHorizontal size={13} className="text-terminal" aria-hidden="true" /> Filters
            </p>
            {panelFilterCount ? (
              <span className="label rounded-full border border-terminal/40 bg-terminal/10 px-2 py-0.5 text-[0.625rem] text-terminal">{panelFilterCount}</span>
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
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="btn btn-ghost lg:hidden"
                aria-expanded={showFilters}
                aria-controls="mobile-filters"
              >
                <SlidersHorizontal size={15} aria-hidden="true" /> Filters{panelFilterCount ? ` (${panelFilterCount})` : ""}
              </button>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="field w-auto min-w-44" aria-label="Sort tools">
                <option value="relevant">Most relevant</option>
                <option value="az">A–Z</option>
                <option value="stars">Most GitHub stars</option>
                <option value="recent">Recently added</option>
              </select>
            </div>
          </div>

          {showFilters ? (
            <div id="mobile-filters" className="panel mt-3 border-t-2 border-t-terminal p-5 lg:hidden">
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
                    className="flex items-center gap-1.5 rounded-full border border-terminal/40 bg-terminal/10 px-3 py-1.5 text-xs font-semibold text-terminal hover:border-terminal"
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
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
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

function SegmentButton({
  icon,
  title,
  hint,
  count,
  pressed,
  onClick,
  testId,
  accent,
}: {
  icon: ReactNode;
  title: string;
  hint: string;
  count: number;
  pressed: boolean;
  onClick: () => void;
  testId: string;
  accent: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      data-testid={testId}
      className={cn(
        "flex items-center gap-3 rounded-xl border p-4 text-left transition hover:-translate-y-0.5",
        pressed ? "bg-surface-2 shadow-[var(--shadow-md)]" : "border-line bg-surface hover:bg-surface-2",
      )}
      style={{
        borderColor: pressed ? accent : undefined,
        boxShadow: pressed ? `inset 0 3px 0 ${accent}, var(--shadow-md)` : undefined,
      }}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
        style={{ color: accent, borderColor: `${accent}44`, background: `${accent}12` }}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-bold">{title}</span>
        <span className="block truncate text-xs text-muted">{hint}</span>
      </span>
      <span className="label text-sm" style={{ color: accent }}>
        {count}
      </span>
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
    <label className="flex cursor-pointer items-center gap-3 rounded px-1 py-0.5 text-sm text-text transition hover:text-terminal">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-[var(--primary)]" />
      {label}
    </label>
  );
}
