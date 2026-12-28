import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

/**
 * The public site is fully static, so there is no runtime database or admin
 * session to write to. Catalog changes are made in the repository instead
 * (see `docs/migration-static.md`) and deploy with the next build.
 */
export default function AdminPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-16 sm:px-8">
      <div className="panel p-8">
        <p className="label text-muted">Admin</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Content is versioned in the repository</h1>
        <p className="mt-4 text-muted">
          This site runs without a backend or a database, which is what keeps it permanently free. Catalog entries and
          categories live in <code className="font-mono text-sm">src/data/catalog/</code>, and GitHub statistics live in{" "}
          <code className="font-mono text-sm">src/data/repos.snapshot.json</code>.
        </p>
        <p className="mt-3 text-muted">
          Edit those files, run <code className="font-mono text-sm">npm run sync:repos</code> to refresh the GitHub
          snapshot, then commit. The change appears on the next deploy.
        </p>
      </div>
    </div>
  );
}
