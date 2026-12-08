"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

// Ticks are kept in localStorage, so progress survives reloads without an
// account. Read through useSyncExternalStore to avoid hydration mismatches
// (the server always renders everything unticked).

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function read(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

/** A set of string ids persisted in localStorage under `das-checklist:<key>`. */
export function useStoredSet(storageKey: string) {
  const key = `das-checklist:${storageKey}`;
  const raw = useSyncExternalStore(subscribe, () => read(key), () => "");
  const set = new Set(raw ? raw.split("|") : []);
  const toggle = (id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    try {
      localStorage.setItem(key, [...next].join("|"));
    } catch {
      // Storage unavailable (private mode): ticks just won't persist.
    }
    listeners.forEach((l) => l());
  };
  return [set, toggle] as const;
}

export function Checklist({ storageKey, items }: { storageKey: string; items: string[] }) {
  const [done, toggle] = useStoredSet(storageKey);
  const count = items.filter((_, i) => done.has(String(i))).length;
  return (
    <div>
      <p className="label text-[0.625rem] text-muted" aria-live="polite">
        {count} of {items.length} done
      </p>
      <ol className="mt-3 space-y-2">
        {items.map((item, i) => {
          const checked = done.has(String(i));
          return (
            <li key={item}>
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-line p-3 shadow-[3px_3px_0_var(--line)] transition hover:-translate-y-0.5 hover:border-text active:translate-y-0 active:scale-[0.99]",
                  checked ? "border-line-strong bg-surface-2 shadow-none" : "bg-surface",
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(String(i))}
                  className="playful-check mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[var(--primary)]"
                />
                <span className={cn("text-[0.9375rem]", checked && "text-muted line-through")}>
                  <span className="label mr-2 text-[0.625rem] text-muted">{String(i + 1).padStart(2, "0")}</span>
                  {item}
                </span>
              </label>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
