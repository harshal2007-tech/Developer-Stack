"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { RelativeTime } from "@/lib/use-now";

/** Live freshness of the GitHub snapshots, straight from Convex. */
export function RepoFreshness() {
  const status = useQuery(api.repos.status);
  if (status === undefined) return <p className="text-sm text-muted">Checking data freshness…</p>;
  if (!status.newestFetchedAt || !status.oldestFetchedAt) return <p className="text-sm text-muted">No repository snapshots yet.</p>;
  return (
    <dl className="grid gap-3 sm:grid-cols-4" aria-live="polite">
      <div className="panel px-4 py-3">
        <dt className="label text-[0.625rem] text-muted">Repositories tracked</dt>
        <dd className="mt-1 font-display text-2xl font-bold">{status.total}</dd>
      </div>
      <div className="panel px-4 py-3">
        <dt className="label text-[0.625rem] text-muted">Newest snapshot</dt>
        <dd className="mt-1 font-display text-2xl font-bold">
          <RelativeTime ms={status.newestFetchedAt} />
        </dd>
      </div>
      <div className="panel px-4 py-3">
        <dt className="label text-[0.625rem] text-muted">Oldest snapshot</dt>
        <dd className="mt-1 font-display text-2xl font-bold">
          <RelativeTime ms={status.oldestFetchedAt} />
        </dd>
      </div>
      <div className="panel px-4 py-3">
        <dt className="label text-[0.625rem] text-muted">Refresh errors</dt>
        <dd className="mt-1 font-display text-2xl font-bold">{status.failing}</dd>
      </div>
    </dl>
  );
}
