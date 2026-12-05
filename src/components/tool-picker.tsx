"use client";

import { Plus, X } from "lucide-react";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import type { SlimTool } from "@/lib/slim";
import { cn } from "@/lib/utils";

/** Searchable multi-select for catalog tools (combobox pattern). */
export function ToolPicker({
  tools,
  value,
  onChange,
  max = 12,
  label = "Add tools",
  placeholder = "Type a tool name, e.g. Next.js",
  filter,
}: {
  tools: SlimTool[];
  value: string[];
  onChange: (next: string[]) => void;
  max?: number;
  label?: string;
  placeholder?: string;
  /** Restrict which tools can be added. */
  filter?: (tool: SlimTool) => boolean;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const full = value.length >= max;

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const taken = new Set(value);
    return tools
      .filter((t) => !taken.has(t.slug) && (!filter || filter(t)))
      .map((t) => {
        const name = t.name.toLowerCase();
        const score = name === q ? 4 : name.startsWith(q) ? 3 : name.includes(q) ? 2 : t.tags.some((tag) => tag.includes(q)) || t.categoryName.toLowerCase().includes(q) ? 1 : 0;
        return { t, score };
      })
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score || a.t.name.localeCompare(b.t.name))
      .slice(0, 8)
      .map((m) => m.t);
  }, [query, tools, value, filter]);

  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    setActive(0);
  }

  function add(slug: string) {
    if (full || value.includes(slug)) return;
    onChange([...value, slug]);
    setQuery("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      if (matches[active]) {
        e.preventDefault();
        add(matches[active].slug);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Backspace" && !query && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  const listId = `${id}-list`;
  const showList = open && matches.length > 0;

  return (
    <div>
      <label htmlFor={`${id}-input`} className="label mb-2 block text-muted">
        {label} <span className="normal-case tracking-normal">({value.length}/{max})</span>
      </label>
      <div className="relative">
        <div className="field flex h-auto min-h-12 flex-wrap items-center gap-1.5 py-1.5">
          {value.map((slug) => {
            const tool = bySlug.get(slug);
            return (
              <span key={slug} className="flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-2 py-1 pl-2.5 pr-1 text-sm">
                <span className="h-2 w-2 rounded-full" style={{ background: tool?.accent ?? "#94A3B8" }} aria-hidden="true" />
                {tool?.name ?? slug}
                <button
                  type="button"
                  onClick={() => onChange(value.filter((s) => s !== slug))}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-muted hover:bg-line hover:text-text"
                  aria-label={`Remove ${tool?.name ?? slug}`}
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </span>
            );
          })}
          <input
            id={`${id}-input`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={onKeyDown}
            disabled={full}
            placeholder={full ? `Maximum of ${max} reached` : value.length ? "Add another…" : placeholder}
            className="focus-inset min-w-40 flex-1 bg-transparent px-1 py-1.5 text-sm text-text placeholder:text-muted"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList && matches[active] ? `${id}-opt-${matches[active].slug}` : undefined}
            autoComplete="off"
            data-testid="tool-picker-input"
          />
        </div>
        {showList ? (
          <ul id={listId} role="listbox" className="panel absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto p-1 shadow-xl">
            {matches.map((t, i) => (
              <li
                key={t.slug}
                id={`${id}-opt-${t.slug}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  add(t.slug);
                }}
                onMouseMove={() => setActive(i)}
                className={cn("flex cursor-pointer items-center gap-3 rounded px-3 py-2", i === active && "bg-surface-2")}
                data-testid="tool-picker-option"
              >
                <Plus size={14} className="shrink-0 text-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{t.name}</span>
                  <span className="block truncate text-xs text-muted">{t.categoryName}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
