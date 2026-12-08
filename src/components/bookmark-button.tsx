"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toggleBookmark, useBookmarkSlugs } from "@/lib/bookmarks";
import { cn } from "@/lib/utils";

/**
 * Save a tool to the browser's bookmark list. The full variant appears on the
 * detail hero; the compact icon sits in each tool card header.
 */
export function BookmarkButton({
  slug,
  name,
  variant = "icon",
  className,
}: {
  slug: string;
  name: string;
  variant?: "icon" | "full";
  className?: string;
}) {
  const slugs = useBookmarkSlugs();
  const saved = slugs.includes(slug);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function onClick() {
    const nextSaved = toggleBookmark(slug);
    setMessage(nextSaved ? `${name} saved to bookmarks.` : `${name} removed from bookmarks.`);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2500);
  }

  const Icon = saved ? BookmarkCheck : Bookmark;
  const label = saved ? `Remove ${name} from bookmarks` : `Bookmark ${name}`;
  const savedStyle = saved ? { borderColor: "var(--accent, var(--primary))", color: "var(--accent, var(--primary))" } : undefined;

  return (
    <>
      {variant === "full" ? (
        <button
          type="button"
          onClick={onClick}
          aria-pressed={saved}
          aria-label={label}
          title={label}
          style={savedStyle}
          className={cn("btn btn-outline", className)}
          data-testid="bookmark-button"
        >
          <Icon size={15} aria-hidden="true" className={saved ? "fill-current" : undefined} />
          <span>{saved ? "Bookmarked" : "Bookmark"}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onClick}
          aria-pressed={saved}
          aria-label={label}
          title={label}
          style={savedStyle}
          className={cn(
            "squish flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-paper-line bg-paper text-paper-muted shadow-[2px_2px_0_var(--line)] hover:border-text hover:text-paper-ink",
            className,
          )}
          data-testid="bookmark-button"
        >
          <Icon size={15} aria-hidden="true" className={saved ? "fill-current" : undefined} />
        </button>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {message}
      </span>
    </>
  );
}
