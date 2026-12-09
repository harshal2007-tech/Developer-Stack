import { getRepoStatus } from "@/lib/catalog";
import { RelativeTime } from "@/lib/use-now";

/**
 * Freshness of the committed GitHub snapshot. The site has no runtime backend,
 * so this reports when `src/data/repos.snapshot.json` was last regenerated.
 */
export async function RepoFreshness() {
  const status = await getRepoStatus();
  if (!status.newestFetchedAt || !status.oldestFetchedAt) {
    return <p className="text-sm text-muted">No repository snapshots yet.</p>;
  }
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-4" aria-live="polite">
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
        <dt className="label text-[0.625rem] text-muted">Unavailable repos</dt>
        <dd className="mt-1 font-display text-2xl font-bold">{status.failing}</dd>
      </div>
    </dl>
  );
}
