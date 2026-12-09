"use client";

import { CircleDot, HandHelping, Search, Star } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import type { RepoRow } from "@/lib/catalog";
import { repoHealth } from "@/lib/intel/health";
import { RelativeTime } from "@/lib/use-now";
import { compactNumber, outboundHref } from "@/lib/utils";

type Sort = "good-first" | "help-wanted" | "active" | "stars";

const issues = (repo: string, label: string) =>
  `https://github.com/${repo}/issues?q=${encodeURIComponent(`is:issue is:open label:"${label}"`)}`;

export function ContributionFinder({ repos, categories }: { repos: RepoRow[]; categories: { slug: string; name: string }[] }) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("");
  const [category, setCategory] = useState("");
  const [guide, setGuide] = useState(false);
  const [sort, setSort] = useState<Sort>("good-first");
  const q = useDeferredValue(query.trim().toLowerCase());

  // Only live projects with labelled starter work.
  const candidates = useMemo(
    () =>
      repos
        .filter((r) => r.repo && !r.repo.archived && ((r.repo.goodFirstIssues ?? 0) > 0 || (r.repo.helpWantedIssues ?? 0) > 0))
        .map((r) => ({ row: r, repo: r.repo!, health: repoHealth(r.repo!) })),
    [repos],
  );
  const languages = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of candidates) if (c.repo.language) m.set(c.repo.language, (m.get(c.repo.language) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [candidates]);

  const filtered = candidates
    .filter((c) => {
      if (language && c.repo.language !== language) return false;
      if (category && !c.row.categories.includes(category)) return false;
      if (guide && !c.repo.hasContributing) return false;
      if (q && !`${c.row.name} ${c.repo.fullName} ${c.repo.description ?? ""} ${c.repo.topics.join(" ")}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === "good-first") return (b.repo.goodFirstIssues ?? 0) - (a.repo.goodFirstIssues ?? 0);
      if (sort === "help-wanted") return (b.repo.helpWantedIssues ?? 0) - (a.repo.helpWantedIssues ?? 0);
      if (sort === "active") return b.health.score - a.health.score || (b.repo.pushedAt ?? 0) - (a.repo.pushedAt ?? 0);
      return b.repo.stars - a.repo.stars;
    });

  return (
    <div className="space-y-6">
      <div className="panel grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="relative">
          <span className="sr-only">Search projects</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects or topics…" className="field pl-10" />
        </label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="field" aria-label="Language">
          <option value="">Any language</option>
          {languages.map(([l, n]) => (
            <option key={l} value={l}>
              {l} ({n})
            </option>
          ))}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="field" aria-label="Category">
          <option value="">Any category</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field" aria-label="Sort">
          <option value="good-first">Most good first issues</option>
          <option value="help-wanted">Most help wanted</option>
          <option value="active">Most active</option>
          <option value="stars">Most stars</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <p className="label text-muted" aria-live="polite" data-testid="contribute-count">
          {filtered.length} projects with open starter issues
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} className="h-4 w-4 accent-[var(--cta)]" />
          Has a CONTRIBUTING guide
        </label>
      </div>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.slice(0, 60).map(({ row, repo }) => (
          <li key={row.slug} className="panel flex flex-col gap-3 p-5" data-testid="contribute-card">
            <div>
              <Link href={`/tools/${row.slug}`} className="font-display text-lg font-bold hover:underline">
                {row.name}
              </Link>
              <p className="font-mono text-xs text-muted">{repo.fullName}</p>
            </div>
            <p className="line-clamp-2 text-sm text-muted">{repo.description ?? row.tagline}</p>
            <p className="flex flex-wrap gap-1.5 text-xs">
              {repo.language ? <span className="chip">{repo.language}</span> : null}
              <span className="chip">
                <Star size={11} aria-hidden="true" /> {compactNumber(repo.stars)}
              </span>
              {repo.hasContributing ? <span className="chip">CONTRIBUTING</span> : null}
            </p>
            <div className="mt-auto flex flex-wrap gap-2 border-t border-line pt-3 text-sm">
              {repo.goodFirstIssues ? (
                <a href={outboundHref(issues(repo.fullName, "good first issue"))} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 font-semibold hover:underline">
                  <CircleDot size={14} aria-hidden="true" /> {repo.goodFirstIssues} good first
                </a>
              ) : null}
              {repo.helpWantedIssues ? (
                <a href={outboundHref(issues(repo.fullName, "help wanted"))} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline">
                  <HandHelping size={14} aria-hidden="true" /> {repo.helpWantedIssues} help wanted
                </a>
              ) : null}
              <a href={outboundHref(`https://github.com/${repo.fullName}/contribute`)} target="_blank" rel="noopener noreferrer" className="ml-auto text-muted hover:text-text">
                Contribute page ↗
              </a>
            </div>
            {repo.pushedAt ? (
              <p className="text-xs text-muted">
                Last push <RelativeTime ms={repo.pushedAt} />
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">
        Counts are open issues labelled &ldquo;good first issue&rdquo; or &ldquo;help wanted&rdquo; on GitHub when the snapshot was taken. Projects use their
        own label names, so some starter work may be labelled differently — check each project&apos;s contributing guide.
      </p>
    </div>
  );
}
