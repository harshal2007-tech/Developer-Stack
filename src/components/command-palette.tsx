"use client";

import { useConvexAuth, useMutation } from "convex/react";
import { ArrowRight, CornerDownLeft, Hash, Moon, Search, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { api } from "../../convex/_generated/api";
import { FEATURES } from "@/data/features";
import { PRICING_MODEL_LABEL, cn, type PricingModel } from "@/lib/utils";
import { FeatureIcon } from "./feature-icon";
import { applyTheme } from "./theme";

type IndexTool = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  pricingModel: PricingModel;
  licenseType: string;
  kind: string | null;
  tags: string[];
};
type IndexCategory = { slug: string; name: string; accent: string; toolCount: number };
type SearchIndex = { tools: IndexTool[]; categories: IndexCategory[] };

type Item = {
  id: string;
  group: "Tools" | "Categories" | "Features" | "Pages" | "Actions";
  label: string;
  hint?: string;
  icon: ReactNode;
  href?: string;
  run?: () => void;
};

const OPEN_EVENT = "das:open-palette";

/** Opens the palette from anywhere (e.g. a mobile search button). */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

let indexPromise: Promise<SearchIndex> | null = null;
function loadIndex() {
  indexPromise ??= fetch("/api/search-index")
    .then((r) => {
      if (!r.ok) throw new Error(`search index ${r.status}`);
      return r.json() as Promise<SearchIndex>;
    })
    .catch((err) => {
      indexPromise = null; // allow a retry on the next open
      throw err;
    });
  return indexPromise;
}

const PAGES = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore all tools" },
  { href: "/explore?view=free", label: "Free tools" },
  { href: "/explore?view=paid", label: "Paid tools" },
  { href: "/intelligence", label: "All intelligence tools" },
  { href: "/bookmarks", label: "My bookmarks" },
  { href: "/settings", label: "Settings" },
  { href: "/about", label: "About" },
];

function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return Boolean(el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)));
}

/** Search trigger for the header plus the Ctrl/⌘+K dialog. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "/" && !e.metaKey && !e.ctrlKey && !isTypingTarget(e.target)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={() => void loadIndex().catch(() => undefined)}
        className="hidden h-9 w-44 items-center gap-2 rounded border border-line bg-surface px-3 text-left text-sm text-muted hover:border-line-strong 2xl:flex"
        aria-haspopup="dialog"
        aria-label="Search tools and pages"
        data-testid="palette-trigger"
      >
        <Search size={14} aria-hidden="true" />
        <span className="flex-1">Search…</span>
        <kbd className="label rounded border border-line px-1.5 py-0.5 text-[0.625rem]">Ctrl K</kbd>
      </button>
      {open ? (
        <PaletteDialog
          onClose={() => {
            setOpen(false);
            triggerRef.current?.focus({ preventScroll: true });
          }}
        />
      ) : null}
    </>
  );
}

function score(text: string, term: string) {
  const t = text.toLowerCase();
  if (t === term) return 100;
  if (t.startsWith(term)) return 80;
  if (t.includes(` ${term}`) || t.includes(`-${term}`)) return 60;
  if (t.includes(term)) return 35;
  return 0;
}

function PaletteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const savePreferences = useMutation(api.users.updatePreferences);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let cancelled = false;
    loadIndex()
      .then((data) => !cancelled && setIndex(data))
      .catch(() => !cancelled && setFailed(true));
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelled = true;
      document.body.style.overflow = previous;
    };
  }, []);

  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    setActive(0);
  }

  const items = useMemo<Item[]>(() => {
    const dark = typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
    const actions: Item[] = [
      {
        id: "action-theme",
        group: "Actions",
        label: dark ? "Switch to light theme" : "Switch to dark theme",
        icon: dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />,
        run: () => {
          const next = dark ? "light" : "dark";
          applyTheme(next);
          if (isAuthenticated) void savePreferences({ theme: next }).catch(() => undefined);
        },
      },
    ];
    const features: Item[] = FEATURES.map((f) => ({
      id: `feature-${f.href}`,
      group: "Features",
      label: f.title,
      hint: f.description,
      icon: <FeatureIcon name={f.icon} size={16} />,
      href: f.href,
    }));
    const pages: Item[] = PAGES.map((p) => ({
      id: `page-${p.href}`,
      group: "Pages",
      label: p.label,
      icon: <ArrowRight size={16} aria-hidden="true" />,
      href: p.href,
    }));

    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    // Keep the empty state quiet: features and pages only appear once there is
    // something to match, so the palette never looks like a second sitemap.
    if (!terms.length) {
      return actions;
    }

    const match = <T,>(rows: T[], fields: (row: T) => [string, number][], limit: number) =>
      rows
        .map((row) => {
          let total = 0;
          for (const term of terms) {
            const best = Math.max(...fields(row).map(([text, weight]) => score(text, term) * weight));
            if (best === 0) return null;
            total += best;
          }
          return { row, total };
        })
        .filter((r): r is { row: T; total: number } => r !== null)
        .sort((a, b) => b.total - a.total)
        .slice(0, limit)
        .map((r) => r.row);

    const tools: Item[] = match(
      index?.tools ?? [],
      (t) => [
        [t.name, 1],
        [t.tags.join(" "), 0.6],
        [t.category, 0.5],
        [t.tagline, 0.4],
      ],
      8,
    ).map((t) => ({
      id: `tool-${t.slug}`,
      group: "Tools",
      label: t.name,
      hint: `${t.category} · ${PRICING_MODEL_LABEL[t.pricingModel]}`,
      icon: <span className="label flex h-4 w-4 items-center justify-center text-[0.625rem]">{t.name.charAt(0)}</span>,
      href: `/tools/${t.slug}`,
    }));
    const categories: Item[] = match(index?.categories ?? [], (c) => [[c.name, 1]], 4).map((c) => ({
      id: `category-${c.slug}`,
      group: "Categories",
      label: c.name,
      hint: `${c.toolCount} tools`,
      icon: <Hash size={16} style={{ color: c.accent }} aria-hidden="true" />,
      href: `/category/${c.slug}`,
    }));
    const matchedFeatures = match(
      features,
      (f) => {
        const feature = FEATURES.find((x) => `feature-${x.href}` === f.id)!;
        return [
          [f.label, 1],
          [feature.keywords.join(" "), 0.7],
          [f.hint ?? "", 0.3],
        ];
      },
      5,
    );
    const matchedPages = match(pages, (p) => [[p.label, 1]], 3);
    const matchedActions = match(actions, (a) => [[`${a.label} theme dark light mode`, 1]], 1);
    return [...tools, ...matchedFeatures, ...categories, ...matchedPages, ...matchedActions];
  }, [query, index, isAuthenticated, savePreferences]);

  function choose(item: Item | undefined) {
    if (!item) return;
    onClose();
    if (item.run) item.run();
    else if (item.href) router.push(item.href);
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Home") {
      setActive(0);
    } else if (e.key === "End") {
      setActive(items.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(items[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Tab") {
      e.preventDefault(); // keep focus inside the dialog
    }
  }

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const activeId = items[active] ? `palette-${items[active].id}` : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[10vh]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search tools, categories and features"
        className="panel w-full max-w-2xl overflow-hidden shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
        data-testid="command-palette"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 focus-within:shadow-[inset_0_-2px_0_var(--ring)]">
          <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search tools, categories, features…"
            className="focus-inset h-14 w-full bg-transparent text-base text-text placeholder:text-muted"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            data-testid="palette-input"
          />
          <kbd className="label rounded border border-line px-1.5 py-0.5 text-[0.625rem] text-muted">Esc</kbd>
        </div>
        <ul ref={listRef} id="palette-results" role="listbox" aria-label="Results" className="max-h-[min(60vh,460px)] overflow-y-auto p-2">
          {items.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-muted" role="presentation">
              {failed ? "Search is unavailable right now. Try the Explore page." : index ? "No matches." : "Loading…"}
            </li>
          ) : (
            items.map((item, i) => (
              <PaletteRow
                key={item.id}
                item={item}
                index={i}
                header={i === 0 || items[i - 1].group !== item.group ? item.group : null}
                active={i === active}
                onHover={() => setActive(i)}
                onChoose={() => choose(item)}
              />
            ))
          )}
        </ul>
        <p className="label flex items-center gap-4 border-t border-line px-4 py-2.5 text-[0.625rem] text-muted">
          <span>↑ ↓ to move</span>
          <span className="flex items-center gap-1">
            <CornerDownLeft size={11} aria-hidden="true" /> to open
          </span>
          <span>Esc to close</span>
        </p>
      </div>
    </div>
  );
}

function PaletteRow({
  item,
  index,
  header,
  active,
  onHover,
  onChoose,
}: {
  item: Item;
  index: number;
  header: string | null;
  active: boolean;
  onHover: () => void;
  onChoose: () => void;
}) {
  return (
    <>
      {header ? (
        <li role="presentation" className="label px-3 pb-1 pt-3 text-[0.625rem] text-muted">
          {header}
        </li>
      ) : null}
      <li
        id={`palette-${item.id}`}
        role="option"
        aria-selected={active}
        data-index={index}
        onMouseMove={onHover}
        onClick={onChoose}
        className={cn("flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5", active ? "bg-surface-2" : "")}
        data-testid="palette-option"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-text">
          {item.icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-text">{item.label}</span>
          {item.hint ? <span className="block truncate text-xs text-muted">{item.hint}</span> : null}
        </span>
        {active ? <CornerDownLeft size={14} className="shrink-0 text-muted" aria-hidden="true" /> : null}
      </li>
    </>
  );
}
