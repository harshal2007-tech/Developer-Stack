"use client";

import { useMutation, useQuery } from "convex/react";
import { FolderPlus, Layers, Pencil, Trash, X } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import type { SlimTool } from "@/lib/slim";
import { formatDay } from "@/lib/utils";

function errorText(err: unknown, fallback: string) {
  return (err as { data?: { message?: string } }).data?.message ?? fallback;
}

export function CollectionsView({ tools }: { tools: Record<string, SlimTool> }) {
  const collections = useQuery(api.collections.listCollections);
  const stacks = useQuery(api.collections.listStacks);
  const create = useMutation(api.collections.createCollection);
  const deleteStack = useMutation(api.collections.deleteStack);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    try {
      await create({ name, description: description || undefined });
      setName("");
      setDescription("");
      setStatus("Collection created");
    } catch (err) {
      setStatus(errorText(err, "Could not create the collection."));
    }
  }

  return (
    <div className="space-y-14">
      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted">
        {status}
      </p>

      <section aria-labelledby="stacks">
        <h2 id="stacks" className="flex items-center gap-2 font-display text-2xl font-bold">
          <Layers size={20} aria-hidden="true" /> Saved stacks
        </h2>
        {stacks === undefined ? (
          <p className="mt-4 label animate-pulse text-muted">Loading…</p>
        ) : stacks.length === 0 ? (
          <p className="panel mt-4 p-6 text-muted">
            No saved stacks yet. Design one in the{" "}
            <Link href="/stack-builder" className="underline underline-offset-2">
              Stack Architect
            </Link>{" "}
            and choose &ldquo;Save stack&rdquo;.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2" data-testid="saved-stacks">
            {stacks.map((s) => {
              const qs = `?tools=${[...new Set(s.layers.map((l) => l.toolSlug))].join(",")}`;
              return (
                <li key={s.id} className="panel flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg font-bold">{s.name}</p>
                      <p className="text-xs text-muted">Saved {formatDay(s.updatedAt)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(`Delete the saved stack “${s.name}”?`)) return;
                        try {
                          await deleteStack({ id: s.id });
                          setStatus("Stack deleted");
                        } catch (err) {
                          setStatus(errorText(err, "Could not delete the stack."));
                        }
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded border border-line text-muted hover:text-coral"
                      aria-label={`Delete ${s.name}`}
                    >
                      <Trash size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <ul className="flex flex-wrap gap-1.5">
                    {s.layers.map((l) => (
                      <li key={`${l.role}-${l.toolSlug}`} className="chip">
                        <span className="text-muted">{l.role}:</span> {tools[l.toolSlug]?.name ?? l.toolSlug}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap gap-2 border-t border-line pt-3 text-sm">
                    <Link href={`/blueprint${qs}`} className="underline underline-offset-2">Blueprint</Link>
                    <Link href={`/cost${qs}`} className="underline underline-offset-2">Costs</Link>
                    <Link href={`/compare?mode=compatibility${qs}`} className="underline underline-offset-2">Compatibility</Link>
                    <Link href={`/visualize${qs}`} className="underline underline-offset-2">Diagram</Link>
                    <Link href={`/health${qs}`} className="underline underline-offset-2">Health</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="collections">
        <h2 id="collections" className="flex items-center gap-2 font-display text-2xl font-bold">
          <FolderPlus size={20} aria-hidden="true" /> Collections
        </h2>
        <form onSubmit={onCreate} className="panel mt-4 grid gap-3 p-4 md:grid-cols-[1fr_2fr_auto]">
          <label>
            <span className="sr-only">Collection name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="New collection name" className="field" />
          </label>
          <label>
            <span className="sr-only">Description</span>
            <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} placeholder="Description (optional)" className="field" />
          </label>
          <button type="submit" className="btn btn-primary">
            Create
          </button>
        </form>
        {collections === undefined ? (
          <p className="mt-4 label animate-pulse text-muted">Loading…</p>
        ) : collections.length === 0 ? (
          <p className="panel mt-4 p-6 text-muted">No collections yet. Create one above, or use &ldquo;Save to collection&rdquo; on any tool page.</p>
        ) : (
          <ul className="mt-4 space-y-4" data-testid="collections">
            {collections.map((c) => (
              <CollectionCard key={c.id} collection={c} onStatus={setStatus} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

type CollectionRow = NonNullable<ReturnType<typeof useQuery<typeof api.collections.listCollections>>>[number];

function CollectionCard({ collection, onStatus }: { collection: CollectionRow; onStatus: (s: string) => void }) {
  const update = useMutation(api.collections.updateCollection);
  const remove = useMutation(api.collections.deleteCollection);
  const setTool = useMutation(api.collections.setToolInCollection);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(collection.name);
  const [description, setDescription] = useState(collection.description ?? "");
  const qs = `?tools=${collection.tools.map((t) => t.slug).join(",")}`;

  return (
    <li className="panel p-5" data-testid="collection-card">
      {editing ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await update({ id: collection.id, name, description: description || undefined });
              setEditing(false);
              onStatus("Collection updated");
            } catch (err) {
              onStatus(errorText(err, "Could not update the collection."));
            }
          }}
          className="grid gap-2 md:grid-cols-[1fr_2fr_auto_auto]"
        >
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} className="field" aria-label="Collection name" />
          <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} className="field" aria-label="Description" />
          <button type="submit" className="btn btn-primary">Save</button>
          <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
        </form>
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-display text-lg font-bold">{collection.name}</p>
            {collection.description ? <p className="text-sm text-muted">{collection.description}</p> : null}
            <p className="text-xs text-muted">
              {collection.tools.length} {collection.tools.length === 1 ? "tool" : "tools"} · updated {formatDay(collection.updatedAt)}
            </p>
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setEditing(true)} className="flex h-8 w-8 items-center justify-center rounded border border-line text-muted hover:text-text" aria-label={`Rename ${collection.name}`}>
              <Pencil size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!confirm(`Delete the collection “${collection.name}”? The tools stay in the catalog.`)) return;
                try {
                  await remove({ id: collection.id });
                  onStatus("Collection deleted");
                } catch (err) {
                  onStatus(errorText(err, "Could not delete the collection."));
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded border border-line text-muted hover:text-coral"
              aria-label={`Delete ${collection.name}`}
            >
              <Trash size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      {collection.tools.length ? (
        <>
          <ul className="mt-4 flex flex-wrap gap-2">
            {collection.tools.map((t) => (
              <li key={t.id} className="flex items-center gap-1 rounded-full border border-line-strong bg-surface-2 py-1 pl-3 pr-1 text-sm">
                <Link href={`/tools/${t.slug}`} className="hover:underline">
                  {t.name}
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await setTool({ id: collection.id, toolId: t.id as Id<"tools">, present: false });
                      onStatus(`Removed ${t.name}`);
                    } catch (err) {
                      onStatus(errorText(err, "Could not remove the tool."));
                    }
                  }}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-muted hover:bg-line hover:text-text"
                  aria-label={`Remove ${t.name} from ${collection.name}`}
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-3 text-sm">
            <Link href={`/compare?tools=${collection.tools.slice(0, 4).map((t) => t.slug).join(",")}`} className="underline underline-offset-2">
              Compare {collection.tools.length > 4 ? "first 4" : "them"}
            </Link>
            <Link href={`/compare?mode=compatibility${qs}`} className="underline underline-offset-2">Compatibility</Link>
            <Link href={`/licenses${qs}`} className="underline underline-offset-2">Licenses</Link>
            <Link href={`/health${qs}`} className="underline underline-offset-2">Health</Link>
          </div>
        </>
      ) : (
        <p className="mt-3 text-sm text-muted">Empty — add tools from their pages with &ldquo;Save to collection&rdquo;.</p>
      )}
    </li>
  );
}
