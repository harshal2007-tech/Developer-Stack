"use client";

import { Bookmark, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import type { CategoryMeta } from "@/components/tool-card";
import { ToolCard } from "@/components/tool-card";
import type { ToolCardData } from "@/lib/catalog";
import { clearBookmarks, useBookmarkSlugs } from "@/lib/bookmarks";

const subscribeToHydration = () => () => {};

/** False on the server and during hydration, true afterwards. */
function useHydrated() {
  return useSyncExternalStore(subscribeToHydration, () => true, () => false);
}

export function BookmarksView({ tools, categories }: { tools: ToolCardData[]; categories: CategoryMeta }) {
  const slugs = useBookmarkSlugs();
  const hydrated = useHydrated();
  const bySlug = useMemo(() => new Map(tools.map((tool) => [tool.slug, tool])), [tools]);
  const saved = slugs.map((slug) => bySlug.get(slug)).filter((tool): tool is ToolCardData => tool !== undefined);

  if (!hydrated) {
    return (
      <p className="label text-muted" role="status">
        Loading bookmarks…
      </p>
    );
  }

  if (saved.length === 0) {
    return (
      <div className="panel flex flex-col items-center gap-4 px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-surface-2 text-primary" aria-hidden="true">
          <Bookmark size={22} />
        </span>
        <div>
          <p className="font-display text-2xl font-bold">No bookmarks yet</p>
          <p className="mt-2 max-w-md text-muted">Tap the bookmark icon on a card, or Bookmark on a tool page, to keep it here for later.</p>
        </div>
        <Link href="/explore" className="btn btn-primary">
          Explore tools
        </Link>
        <p className="text-xs text-muted">Bookmarks are saved in this browser. No account needed.</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="label flex items-center gap-2 text-muted" data-testid="bookmark-count">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          {saved.length} saved {saved.length === 1 ? "tool" : "tools"}
        </p>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Remove all bookmarks from this browser?")) clearBookmarks();
          }}
          className="btn btn-ghost h-9 px-3 text-[0.6875rem]"
        >
          <RotateCcw size={13} aria-hidden="true" /> Clear all
        </button>
      </div>
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {saved.map((tool) => (
          <li key={tool.id}>
            <ToolCard tool={tool} categories={categories} />
          </li>
        ))}
      </ul>
      <p className="mt-8 text-xs text-muted">Bookmarks are saved in this browser. No account needed.</p>
    </>
  );
}
