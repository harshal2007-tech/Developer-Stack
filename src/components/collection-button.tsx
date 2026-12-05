"use client";

import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Check, FolderPlus, Plus } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { cn } from "@/lib/utils";

function message(err: unknown, fallback: string) {
  return (err as { data?: { message?: string } }).data?.message ?? fallback;
}

/** "Save to collection" popover for a tool. Signed-out visitors go to sign in. */
export function CollectionButton({ toolId, toolName, className }: { toolId: string; toolName: string; className?: string }) {
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => (isAuthenticated ? setOpen((v) => !v) : router.push(`/signin?next=${encodeURIComponent(pathname)}`))}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn("btn btn-ghost w-full", className)}
        data-testid="collection-button"
      >
        <FolderPlus size={15} aria-hidden="true" /> Save to collection
      </button>
      {open ? <CollectionMenu toolId={toolId as Id<"tools">} toolName={toolName} /> : null}
    </div>
  );
}

function CollectionMenu({ toolId, toolName }: { toolId: Id<"tools">; toolName: string }) {
  const rows = useQuery(api.collections.collectionsForTool, { toolId });
  const setTool = useMutation(api.collections.setToolInCollection);
  const create = useMutation(api.collections.createCollection);
  const [name, setName] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await create({ name, toolId });
      setName("");
      setStatus(`Added to “${name.trim()}”`);
    } catch (err) {
      setStatus(message(err, "Could not create the collection."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div role="dialog" aria-label={`Save ${toolName} to a collection`} className="panel absolute right-0 top-full z-30 mt-2 w-72 p-3 text-text shadow-2xl">
      <p className="label px-1 text-[0.625rem] text-muted">Your collections</p>
      {rows === undefined ? (
        <p className="px-1 py-3 text-sm text-muted">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="px-1 py-3 text-sm text-muted">No collections yet — create one below.</p>
      ) : (
        <ul className="mt-2 max-h-56 space-y-0.5 overflow-y-auto">
          {rows.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={c.hasTool}
                onClick={async () => {
                  try {
                    await setTool({ id: c.id, toolId, present: !c.hasTool });
                    setStatus(c.hasTool ? `Removed from “${c.name}”` : `Added to “${c.name}”`);
                  } catch (err) {
                    setStatus(message(err, "Could not update the collection."));
                  }
                }}
                className="flex w-full items-center gap-3 rounded px-2 py-2 text-left text-sm hover:bg-surface-2"
              >
                <span
                  className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                    c.hasTool ? "border-cta bg-cta text-cta-ink" : "border-line-strong",
                  )}
                  aria-hidden="true"
                >
                  {c.hasTool ? <Check size={11} /> : null}
                </span>
                <span className="flex-1 truncate">{c.name}</span>
                <span className="label text-[0.625rem] text-muted">{c.size}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={onCreate} className="mt-3 flex gap-2 border-t border-line pt-3">
        <label htmlFor="new-collection" className="sr-only">
          New collection name
        </label>
        <input
          id="new-collection"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New collection"
          maxLength={60}
          className="field h-9 text-sm"
        />
        <button type="submit" disabled={busy || !name.trim()} className="btn btn-primary h-9 px-3" aria-label="Create collection">
          <Plus size={15} aria-hidden="true" />
        </button>
      </form>
      <p role="status" aria-live="polite" className="mt-2 min-h-5 px-1 text-xs text-muted">
        {status}
      </p>
    </div>
  );
}
