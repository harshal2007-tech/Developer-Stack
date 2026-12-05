"use client";

import { Rss, Search, Tag } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import type { RepoRow } from "@/lib/catalog";
import { RelativeTime, useNow } from "@/lib/use-now";
import { formatDay, outboundHref } from "@/lib/utils";

const DAY = 86_400_000;
const WINDOWS = [
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
  { days: 0, label: "All" },
];

export function ReleaseFeed({ repos, categories }: { repos: RepoRow[]; categories: { slug: string; name: string }[] }) {
  const now = useNow();
  const [windowDays, setWindowDays] = useState(30);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const [visible, setVisible] = useState(60);

  const releases = useMemo(
    () =>
      repos
        .filter((r) => r.repo?.latestRelease)
        .map((r) => ({ row: r, release: r.repo!.latestRelease!, fullName: r.repo!.fullName }))
        .sort((a, b) => b.release.publishedAt - a.release.publishedAt),
    [repos],
  );

  // Until the clock is known on the client, measure windows from the newest release.
  const reference = now ?? releases[0]?.release.publishedAt ?? 0;
  const filtered = releases.filter((r) => {
    if (windowDays && reference - r.release.publishedAt > windowDays * DAY) return false;
    if (category && !r.row.categories.includes(category)) return false;
    if (q && !`${r.row.name} ${r.fullName} ${r.release.tag} ${r.release.name ?? ""}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="panel grid gap-3 p-4 md:grid-cols-[2fr_1fr_auto]">
        <label className="relative">
          <span className="sr-only">Search releases</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search project or version…" className="field pl-10" />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="field" aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Time window">
          {WINDOWS.map((w) => (
            <button
              key={w.days}
              type="button"
              aria-pressed={windowDays === w.days}
              onClick={() => setWindowDays(w.days)}
              className={`label h-11 rounded border px-3 text-[0.625rem] ${windowDays === w.days ? "border-cta bg-cta text-cta-ink" : "border-line hover:border-line-strong"}`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label text-muted" aria-live="polite" data-testid="release-count">
          {filtered.length} {filtered.length === 1 ? "release" : "releases"}
        </p>
        <a href="/releases/rss.xml" className="label flex items-center gap-1.5 text-[0.625rem] text-muted hover:text-text">
          <Rss size={12} aria-hidden="true" /> RSS feed
        </a>
      </div>
      {filtered.length ? (
        <ol className="divide-y divide-line rounded-lg border border-line">
          {filtered.slice(0, visible).map(({ row, release, fullName }) => (
            <li key={row.slug} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto] sm:items-center" data-testid="release-row">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Link href={`/tools/${row.slug}`} className="font-semibold hover:underline">
                    {row.name}
                  </Link>
                  <a href={outboundHref(release.url)} target="_blank" rel="noopener noreferrer" className="chip font-mono hover:border-line-strong">
                    <Tag size={11} aria-hidden="true" /> {release.tag.length > 32 ? `${release.tag.slice(0, 32)}…` : release.tag}
                  </a>
                </p>
                <p className="mt-0.5 truncate text-sm text-muted">
                  {release.name && release.name !== release.tag ? `${release.name} · ` : ""}
                  {fullName}
                </p>
              </div>
              <p className="text-sm text-muted sm:text-right">
                <RelativeTime ms={release.publishedAt} />
                <span className="block text-xs">{formatDay(release.publishedAt)}</span>
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="panel p-8 text-center text-muted">No releases match.</p>
      )}
      {visible < filtered.length ? (
        <div className="flex justify-center">
          <button type="button" onClick={() => setVisible((v) => v + 60)} className="btn btn-outline">
            Show more ({filtered.length - visible} left)
          </button>
        </div>
      ) : null}
    </div>
  );
}
