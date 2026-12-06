"use client";

import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { cn } from "@/lib/utils";

const subscribeToHydration = () => () => {};

/**
 * False on the server and during hydration, true afterwards. The button's
 * loading attributes must match the server HTML exactly, so they stay disabled
 * until both hydration and the Convex session have settled.
 */
function useHydrated() {
  return useSyncExternalStore(subscribeToHydration, () => true, () => false);
}

export function BookmarkButton({
  toolId,
  toolName,
  variant = "icon",
  className,
}: {
  toolId: string;
  toolName: string;
  variant?: "icon" | "full";
  className?: string;
}) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const router = useRouter();
  const pathname = usePathname();
  const ids = useQuery(api.library.myBookmarkIds, isAuthenticated ? {} : "skip");
  const toggle = useMutation(api.library.toggleBookmark).withOptimisticUpdate((store, { toolId }) => {
    const current = store.getQuery(api.library.myBookmarkIds, {});
    if (current === undefined) return;
    store.setQuery(
      api.library.myBookmarkIds,
      {},
      current.includes(toolId) ? current.filter((id) => id !== toolId) : [...current, toolId],
    );
  });
  const [error, setError] = useState(false);

  const hydrated = useHydrated();
  const saved = ids?.includes(toolId as Id<"tools">) ?? false;
  const label = saved ? `Remove ${toolName} from bookmarks` : `Bookmark ${toolName}`;
  const pending = !hydrated || isLoading;

  async function onClick() {
    // While the session is still being restored, don't treat the user as signed out.
    if (isLoading) return;
    if (!isAuthenticated) {
      router.push(`/signin?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setError(false);
    try {
      await toggle({ toolId: toolId as Id<"tools"> });
    } catch {
      setError(true);
    }
  }

  const Icon = saved ? BookmarkCheck : Bookmark;

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        aria-label={label}
        aria-busy={pending}
        disabled={pending}
        className={cn("btn btn-outline", saved && "border-terminal text-terminal", className)}
      >
        <Icon size={15} aria-hidden="true" />
        {error ? "Try again" : saved ? "Bookmarked" : "Bookmark"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      aria-busy={pending}
      disabled={pending}
      title={label}
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded border border-line bg-surface-2 text-text transition hover:border-line-strong disabled:opacity-60",
        saved && "text-terminal",
        error && "ring-2 ring-coral",
        className,
      )}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}
