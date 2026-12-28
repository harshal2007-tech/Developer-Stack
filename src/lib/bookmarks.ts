"use client";

import { useSyncExternalStore } from "react";

/**
 * Account-free bookmarks. The list lives in localStorage and every mounted
 * button/page reads the same in-memory snapshot, so saves appear immediately.
 * Cross-tab changes are picked up through the storage event.
 */
const STORAGE_KEY = "developer-stack.bookmarks.v1";
const LEGACY_STORAGE_KEY = "developer-ai-stack.bookmarks.v1";
const MAX_BOOKMARKS = 200;
const EMPTY: string[] = [];

let cached: string[] | null = null;
const listeners = new Set<() => void>();

function normalize(value: unknown): string[] {
  if (!Array.isArray(value)) return EMPTY;
  const slugs = value.filter((item): item is string => typeof item === "string" && item.length > 0);
  return [...new Set(slugs)].slice(0, MAX_BOOKMARKS);
}

function read(): string[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
    return raw ? normalize(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function snapshot(): string[] {
  if (cached === null) cached = read();
  return cached;
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY && event.key !== LEGACY_STORAGE_KEY) return;
    cached = read();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Saved slugs, newest first. Empty on the server and during hydration. */
export function useBookmarkSlugs() {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

/** Toggle a tool and return its new saved state. */
export function toggleBookmark(slug: string): boolean {
  const current = snapshot();
  const saved = !current.includes(slug);
  const next = saved ? [slug, ...current].slice(0, MAX_BOOKMARKS) : current.filter((item) => item !== slug);
  cached = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // The in-memory list still works when storage is unavailable.
  }
  emit();
  return saved;
}

export function clearBookmarks() {
  cached = EMPTY;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
  emit();
}
