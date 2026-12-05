"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useStoredSet } from "./checklist";

/** Saves a workflow in this browser (no account needed). */
export function SaveWorkflowButton({ id, title }: { id: string; title: string }) {
  const [saved, toggle] = useStoredSet("saved-workflows");
  const on = saved.has(id);
  return (
    <button type="button" onClick={() => toggle(id)} aria-pressed={on} className="btn btn-ghost" data-testid="save-workflow">
      {on ? <BookmarkCheck size={15} aria-hidden="true" /> : <Bookmark size={15} aria-hidden="true" />}
      {on ? "Saved" : "Save workflow"}
      <span className="sr-only"> {title}</span>
    </button>
  );
}

/** Marks the workflows saved in this browser on the library page. */
export function SavedWorkflowBadge({ id }: { id: string }) {
  const [saved] = useStoredSet("saved-workflows");
  if (!saved.has(id)) return null;
  return (
    <span className="label flex items-center gap-1 text-[0.625rem] text-terminal">
      <BookmarkCheck size={12} aria-hidden="true" /> Saved
    </span>
  );
}
