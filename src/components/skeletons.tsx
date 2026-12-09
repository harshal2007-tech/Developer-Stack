import { cn } from "@/lib/utils";

/**
 * Loading placeholders shaped like the content they replace.
 *
 * Every skeleton is decorative (`aria-hidden`) and its wrapper announces the
 * loading state once via `role="status"`. Blocks use the shared `.skeleton`
 * shimmer, which turns static under `prefers-reduced-motion`.
 */

function Bar({ className }: { className?: string }) {
  return <span className={cn("skeleton block", className)} aria-hidden="true" />;
}

export function ToolCardSkeleton({ className }: { className?: string }) {
  return (
    <article className={cn("paper-card flex h-full flex-col overflow-hidden", className)} aria-hidden="true">
      <header className="tool-card-head flex items-center gap-3 p-4">
        <span className="skeleton h-11 w-11 shrink-0 rounded-md" />
        <div className="min-w-0 flex-1 space-y-2">
          <Bar className="h-2.5 w-2/5" />
          <Bar className="h-5 w-3/5" />
        </div>
        <span className="skeleton h-8 w-8 shrink-0 rounded-full" />
      </header>
      <div className="flex flex-1 flex-col gap-3 p-[1.125rem]">
        <div className="space-y-2">
          <Bar className="h-3 w-full" />
          <Bar className="h-3 w-11/12" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Bar className="h-5 w-20" />
          <Bar className="h-5 w-14" />
          <Bar className="h-5 w-16" />
        </div>
        <Bar className="h-3 w-1/2" />
        <div className="mt-auto space-y-2 border-t border-paper-line pt-3">
          <div className="flex items-center justify-between gap-2">
            <Bar className="h-2.5 w-16" />
            <Bar className="h-4 w-24" />
          </div>
          <Bar className="h-3.5 w-3/4" />
        </div>
        <div className="flex gap-2">
          <Bar className="h-10 flex-1" />
          <Bar className="h-10 flex-1" />
          <Bar className="h-10 w-10 shrink-0" />
        </div>
      </div>
    </article>
  );
}

export function ToolGridSkeleton({
  count = 6,
  columns = 3,
  className,
  cardClassName,
}: {
  count?: number;
  columns?: 3 | 4;
  className?: string;
  cardClassName?: string;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-1 gap-6",
        columns === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 xl:grid-cols-3",
        className,
      )}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <ToolCardSkeleton className={cardClassName} />
        </li>
      ))}
    </ul>
  );
}

/** The explorer's segmented filters, sidebar, search row and first page of cards. */
export function ToolExplorerSkeleton({ cards = 6, className }: { cards?: number; className?: string }) {
  return (
    <div className={cn("space-y-8", className)} role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading tools…</span>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 rounded-md border-2 border-line p-4">
            <span className="skeleton h-10 w-10 shrink-0 rounded-md" />
            <div className="min-w-0 flex-1 space-y-2">
              <Bar className="h-4 w-1/2" />
              <Bar className="h-3 w-4/5" />
            </div>
            <Bar className="h-4 w-8" />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <Bar key={i} className="h-8 w-28" />
        ))}
      </div>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="panel hidden w-64 shrink-0 space-y-6 p-5 lg:block" aria-hidden="true">
          {[0, 1, 2].map((group) => (
            <div key={group} className="space-y-3">
              <Bar className="h-3 w-24" />
              <Bar className="h-4 w-36" />
              <Bar className="h-4 w-32" />
              <Bar className="h-4 w-40" />
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row" aria-hidden="true">
            <Bar className="h-11 flex-1" />
            <div className="flex gap-3">
              <Bar className="h-11 w-24 lg:hidden" />
              <Bar className="h-11 w-44" />
            </div>
          </div>
          <Bar className="mt-5 h-3 w-24" />
          <ToolGridSkeleton count={cards} className="mt-6" />
        </div>
      </div>
    </div>
  );
}

/** Tool pages: breadcrumb, title block, key facts and body panels. */
export function ToolDetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 xl:px-12" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading tool details…</span>
      <div className="space-y-4" aria-hidden="true">
        <Bar className="h-3 w-48" />
        <div className="flex items-center gap-4">
          <span className="skeleton h-16 w-16 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1 space-y-3">
            <Bar className="h-10 w-2/3 max-w-lg" />
            <Bar className="h-4 w-full max-w-2xl" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Bar className="h-7 w-24" />
          <Bar className="h-7 w-20" />
          <Bar className="h-7 w-28" />
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]" aria-hidden="true">
        <div className="space-y-6">
          {[0, 1, 2].map((panel) => (
            <div key={panel} className="panel space-y-4 p-6">
              <Bar className="h-6 w-1/3" />
              <Bar className="h-3 w-full" />
              <Bar className="h-3 w-11/12" />
              <Bar className="h-3 w-4/5" />
            </div>
          ))}
        </div>
        <div className="panel h-72 space-y-4 p-6">
          <Bar className="h-4 w-1/2" />
          <Bar className="h-3 w-full" />
          <Bar className="h-3 w-5/6" />
          <Bar className="h-10 w-full" />
        </div>
      </div>
    </div>
  );
}

/** Interactive intelligence pages: picker plus the first result panels. */
export function WorkbenchSkeleton({ panels = 2, className }: { panels?: number; className?: string }) {
  return (
    <div className={cn("space-y-6", className)} role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="panel space-y-4 p-5" aria-hidden="true">
        <Bar className="h-3 w-32" />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Bar className="h-11 flex-1" />
          <Bar className="h-11 w-36 shrink-0" />
        </div>
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((i) => (
            <Bar key={i} className="h-8 w-28" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-hidden="true">
        {Array.from({ length: panels }, (_, i) => (
          <div key={i} className="panel space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <Bar className="h-5 w-1/3" />
              <Bar className="h-5 w-16" />
            </div>
            <Bar className="h-3 w-full" />
            <Bar className="h-3 w-11/12" />
            <Bar className="h-3 w-3/4" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Bar className="h-14" />
              <Bar className="h-14" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Comparison table: picker, sticky header row, attribute rows. */
export function ComparisonSkeleton() {
  return (
    <div className="space-y-8" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading comparison…</span>
      <div className="panel space-y-4 p-5" aria-hidden="true">
        <Bar className="h-3 w-28" />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Bar className="h-11 flex-1" />
          <Bar className="h-11 w-32 shrink-0" />
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border border-line" aria-hidden="true">
        <div className="grid grid-cols-3 gap-4 border-b border-line bg-surface-2 p-4">
          <Bar className="h-4 w-24" />
          <div className="flex items-center gap-3">
            <span className="skeleton h-10 w-10 shrink-0 rounded-md" />
            <Bar className="h-5 w-28" />
          </div>
          <div className="flex items-center gap-3">
            <span className="skeleton h-10 w-10 shrink-0 rounded-md" />
            <Bar className="h-5 w-28" />
          </div>
        </div>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="grid grid-cols-3 gap-4 border-b border-line p-4 last:border-0">
            <Bar className="h-3 w-20" />
            <Bar className="h-3 w-4/5" />
            <Bar className="h-3 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Bookmarks hydrate from localStorage; show card placeholders instead of text. */
export function BookmarksSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading bookmarks…</span>
      <div className="mb-6 flex items-center justify-between gap-3" aria-hidden="true">
        <Bar className="h-3 w-28" />
        <Bar className="h-9 w-24" />
      </div>
      <ToolGridSkeleton count={3} />
    </div>
  );
}

/** Command palette index rows. */
export function PaletteResultsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <>
      <li className="sr-only" role="status" aria-live="polite">
        Loading search index…
      </li>
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex items-center gap-3 px-3 py-2.5" aria-hidden="true">
          <span className="skeleton h-8 w-8 shrink-0 rounded-md" />
          <span className="min-w-0 flex-1 space-y-2">
            <Bar className="h-3.5 w-1/3" />
            <Bar className="h-2.5 w-1/2" />
          </span>
        </li>
      ))}
    </>
  );
}

/** Response body area of the API playground while a request is in flight. */
export function ApiResponseSkeleton() {
  return (
    <div className="rounded-lg border border-line" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Sending request…</span>
      <div className="flex flex-wrap items-center gap-4 border-b border-line bg-surface-2 px-4 py-2.5" aria-hidden="true">
        <Bar className="h-4 w-24" />
        <Bar className="h-3 w-16" />
        <Bar className="h-3 w-14" />
      </div>
      <div className="space-y-2.5 p-4" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Bar key={i} className={cn("h-3", i % 3 === 2 ? "w-2/3" : "w-full")} />
        ))}
      </div>
    </div>
  );
}

/** Admin lists and dashboards backed by Convex queries. */
export function TableSkeleton({ rows = 6, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="panel overflow-hidden" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="grid gap-4 border-b border-line bg-surface-2 p-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} aria-hidden="true">
        {Array.from({ length: columns }, (_, i) => (
          <Bar key={i} className="h-3 w-2/3" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="grid gap-4 border-b border-line p-4 last:border-0" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} aria-hidden="true">
          {Array.from({ length: columns }, (_, col) => (
            <Bar key={col} className={cn("h-3", col === 0 ? "w-4/5" : "w-1/2")} />
          ))}
        </div>
      ))}
    </div>
  );
}
