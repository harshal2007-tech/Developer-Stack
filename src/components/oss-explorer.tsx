"use client";

import { Archive, CircleDot, GitFork, Globe, Radio, Search, Star, Tag } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import type { RepoRow } from "@/lib/catalog";
import { HEALTH_LABEL, HEALTH_TONE, repoHealth, type Health } from "@/lib/intel/health";
import { RelativeTime } from "@/lib/use-now";
import { cn, compactNumber, formatDay, outboundHref } from "@/lib/utils";
import { DomainOffers } from "./domain-offers";

type Sort = "stars" | "pushed" | "forks" | "commits" | "release" | "health" | "name";
type Activity = "" | "30d" | "180d" | "stale" | "archived";

const PAGE = 40;
/** A special filter value: Domains shows curated offers, not repository rows. */
const DOMAIN_CATEGORY = "domains";

type Row = RepoRow & { repo: NonNullable<RepoRow["repo"]>; health: Health };

export function OssExplorer({
  initial,
  categories,
  snapshotAt,
}: {
  initial: RepoRow[];
  categories: { slug: string; name: string }[];
  /** When the committed GitHub snapshot was generated, in epoch ms. */
  snapshotAt: number | null;
}) {
  // Server-rendered from the committed snapshot; no runtime backend.
  const source = initial;

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [language, setLanguage] = useState("");
  const [license, setLicense] = useState("");
  const [activity, setActivity] = useState<Activity>("");
  const [goodFirst, setGoodFirst] = useState(false);
  const [sort, setSort] = useState<Sort>("stars");
  const [visible, setVisible] = useState(PAGE);
  const q = useDeferredValue(query.trim().toLowerCase());

  const rows = useMemo<Row[]>(
    () =>
      source
        .filter((r): r is RepoRow & { repo: NonNullable<RepoRow["repo"]> } => r.repo !== null)
        .map((r) => ({ ...r, health: repoHealth(r.repo) })),
    [source],
  );

  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of rows) if (r.repo.language) counts.set(r.repo.language, (counts.get(r.repo.language) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }));
  }, [rows]);

  const licenses = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of rows) {
      const id = r.repo.licenseSpdx && r.repo.licenseSpdx !== "NOASSERTION" ? r.repo.licenseSpdx : "Other";
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, n }));
  }, [rows]);

  const filtered = useMemo(() => {
    const out = rows.filter((r) => {
      if (category && !r.categories.includes(category)) return false;
      if (language && r.repo.language !== language) return false;
      if (license) {
        const id = r.repo.licenseSpdx && r.repo.licenseSpdx !== "NOASSERTION" ? r.repo.licenseSpdx : "Other";
        if (id !== license) return false;
      }
      if (goodFirst && !(r.repo.goodFirstIssues && r.repo.goodFirstIssues > 0)) return false;
      const days = r.health.daysSincePush;
      if (activity === "30d" && (r.repo.archived || days === null || days > 30)) return false;
      if (activity === "180d" && (r.repo.archived || days === null || days > 180)) return false;
      if (activity === "stale" && (r.repo.archived || days === null || days <= 365)) return false;
      if (activity === "archived" && !r.repo.archived) return false;
      if (q) {
        const hay = `${r.name} ${r.repo.fullName} ${r.repo.description ?? ""} ${r.tagline} ${r.repo.topics.join(" ")}`.toLowerCase();
        if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    const by: Record<Sort, (a: Row, b: Row) => number> = {
      stars: (a, b) => b.repo.stars - a.repo.stars,
      forks: (a, b) => b.repo.forks - a.repo.forks,
      pushed: (a, b) => (b.repo.pushedAt ?? 0) - (a.repo.pushedAt ?? 0),
      commits: (a, b) => (b.repo.commitsLast30d ?? -1) - (a.repo.commitsLast30d ?? -1),
      release: (a, b) => (b.repo.latestRelease?.publishedAt ?? 0) - (a.repo.latestRelease?.publishedAt ?? 0),
      health: (a, b) => b.health.score - a.health.score,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return out.sort((a, b) => by[sort](a, b) || a.name.localeCompare(b.name));
  }, [rows, category, language, license, goodFirst, activity, q, sort]);

  const filterKey = [q, category, language, license, activity, goodFirst, sort].join("|");
  const [lastKey, setLastKey] = useState(filterKey);
  if (filterKey !== lastKey) {
    setLastKey(filterKey);
    setVisible(PAGE);
  }

  const categoryNames = useMemo(() => new Map(categories.map((c) => [c.slug, c.name])), [categories]);

  const totals = useMemo(
    () => ({
      repos: rows.length,
      stars: rows.reduce((s, r) => s + r.repo.stars, 0),
      recent: rows.filter((r) => !r.repo.archived && r.health.daysSincePush !== null && r.health.daysSincePush <= 30).length,
      archived: rows.filter((r) => r.repo.archived).length,
    }),
    [rows],
  );

  const showDomains = category === DOMAIN_CATEGORY;

  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Repositories tracked" value={totals.repos.toLocaleString("en-US")} tone="var(--lime)" tilt="-rotate-1" />
        <Stat label="Combined GitHub stars" value={compactNumber(totals.stars)} tone="var(--pop-pink)" tilt="rotate-1" />
        <Stat label="Pushed in the last 30 days" value={totals.recent.toLocaleString("en-US")} tone="var(--pop-sky)" tilt="-rotate-[0.5deg]" />
        <Stat label="Archived (flagged)" value={totals.archived.toLocaleString("en-US")} tone="var(--pop-yellow)" tilt="rotate-[0.7deg]" />
      </dl>
      <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-muted" aria-live="polite">
        <Radio size={13} className="text-ok" aria-hidden="true" />
        Showing the committed GitHub snapshot.
        {snapshotAt ? (
          <span>
            Generated <RelativeTime ms={snapshotAt} />; refreshed weekly from the GitHub API.
          </span>
        ) : null}
      </p>

      {!showDomains ? (
        <button
          type="button"
          onClick={() => setCategory(DOMAIN_CATEGORY)}
          className="group mt-6 flex w-full flex-wrap items-center gap-4 rounded-md border-2 border-text bg-surface p-4 text-left shadow-[3px_3px_0_var(--text)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--pop-violet)] sm:flex-nowrap sm:p-5"
          data-testid="domains-banner"
        >
          <span className="accent-tile h-11 w-11 rounded-lg" style={{ ["--accent" as string]: "#6ea8ff" }} aria-hidden="true">
            <Globe size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="label text-[0.625rem] text-muted">Domains</span>
            <span className="mt-0.5 block font-display text-lg font-bold">Free domains and subdomains</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-muted">
              One-year student offers plus community subdomains — check current terms before you register.
            </span>
          </span>
          <span className="label shrink-0 text-xs text-muted transition group-hover:text-text">View offers →</span>
        </button>
      ) : null}

      {showDomains ? (
        <DomainOffers onShowRepositories={() => setCategory("")} />
      ) : (
        <>
          <div className="panel mt-8 grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-[2fr_repeat(4,1fr)]">
            <label className="relative">
              <span className="sr-only">Search repositories</span>
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, description or topic…"
                className="field pl-10"
                data-testid="oss-search"
              />
            </label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="field" aria-label="Category">
              <option value="">All categories</option>
              <option value={DOMAIN_CATEGORY}>Domains — free offers</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="field" aria-label="Language">
              <option value="">All languages</option>
              {languages.map((l) => (
                <option key={l.name} value={l.name}>
                  {l.name} ({l.n})
                </option>
              ))}
            </select>
            <select value={license} onChange={(e) => setLicense(e.target.value)} className="field" aria-label="License">
              <option value="">All licenses</option>
              {licenses.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.id} ({l.n})
                </option>
              ))}
            </select>
            <select value={activity} onChange={(e) => setActivity(e.target.value as Activity)} className="field" aria-label="Activity">
              <option value="">Any activity</option>
              <option value="30d">Pushed in last 30 days</option>
              <option value="180d">Pushed in last 6 months</option>
              <option value="stale">No push for over a year</option>
              <option value="archived">Archived only</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <p className="label text-muted" data-testid="oss-count" aria-live="polite">
                {filtered.length} {filtered.length === 1 ? "repository" : "repositories"}
              </p>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={goodFirst} onChange={(e) => setGoodFirst(e.target.checked)} className="h-4 w-4 accent-[var(--cta)]" />
                Has good first issues
              </label>
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field w-auto" aria-label="Sort repositories">
              <option value="stars">Most stars</option>
              <option value="pushed">Recently pushed</option>
              <option value="commits">Most commits (30 days)</option>
              <option value="release">Newest release</option>
              <option value="forks">Most forks</option>
              <option value="health">Health score</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <p className="panel mt-6 p-10 text-center text-muted">No repositories match these filters.</p>
          ) : (
            <>
              <div className="mt-4 overflow-x-auto rounded-lg border border-line">
                <table className="w-full min-w-[960px] text-left text-sm">
                  <caption className="sr-only">Open-source projects with GitHub statistics</caption>
                  <thead className="label border-b border-line bg-surface-2 text-[0.625rem] text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-normal">Project</th>
                      <th scope="col" className="px-3 py-3 text-right font-normal">Stars</th>
                      <th scope="col" className="px-3 py-3 text-right font-normal">Forks</th>
                      <th scope="col" className="px-3 py-3 text-right font-normal">Commits 30d</th>
                      <th scope="col" className="px-3 py-3 font-normal">Last push</th>
                      <th scope="col" className="px-3 py-3 font-normal">Latest release</th>
                      <th scope="col" className="px-3 py-3 font-normal">License</th>
                      <th scope="col" className="px-4 py-3 font-normal">Health</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.slice(0, visible).map((r) => (
                      <RepoTableRow key={r.slug} row={r} categoryNames={categoryNames} />
                    ))}
                  </tbody>
                </table>
              </div>
              {visible < filtered.length ? (
                <div className="mt-8 flex justify-center">
                  <button type="button" onClick={() => setVisible((v) => v + PAGE)} className="btn btn-outline">
                    Show more ({filtered.length - visible} left)
                  </button>
                </div>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
}

function RepoTableRow({ row, categoryNames }: { row: Row; categoryNames: Map<string, string> }) {
  const { repo, health } = row;
  const days = health.daysSincePush;
  const warn = repo.archived ? "archived" : days !== null && days > 365 ? "stale" : null;
  const usedFor = row.categories.map((slug) => categoryNames.get(slug) ?? slug).slice(0, 3);
  return (
    <tr className={cn("border-b border-line align-top transition last:border-0 hover:bg-surface-2/60", warn && "bg-bad/5")} data-testid="oss-row">
      <td className="max-w-[360px] px-4 py-3">
        {row.externalUrl ? (
          <a
            href={outboundHref(row.externalUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold hover:text-terminal hover:underline"
          >
            {row.name}
          </a>
        ) : (
          <Link href={`/tools/${row.slug}`} className="font-semibold hover:text-terminal hover:underline">
            {row.name}
          </Link>
        )}
        <a
          href={outboundHref(`https://github.com/${repo.fullName}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 block truncate font-mono text-xs text-muted hover:text-text"
          title={repo.fullName}
        >
          {repo.fullName} ↗
        </a>
        <p className="mt-1 line-clamp-2 text-xs text-muted">{repo.description ?? row.tagline}</p>
        {usedFor.length ? (
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
            <span className="label text-[0.625rem] text-text">Used for:</span>
            <span className="text-muted">{usedFor.join(" · ")}</span>
          </p>
        ) : null}
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          {repo.language ? <span className="chip">{repo.language}</span> : null}
          {repo.goodFirstIssues ? (
            <a
              href={outboundHref(`https://github.com/${repo.fullName}/issues?q=${encodeURIComponent('is:issue is:open label:"good first issue"')}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="chip hover:border-line-strong"
            >
              <CircleDot size={11} aria-hidden="true" /> {repo.goodFirstIssues} good first
            </a>
          ) : null}
          {warn === "archived" ? (
            <span className="chip note-bad">
              <Archive size={11} aria-hidden="true" /> Archived
            </span>
          ) : warn === "stale" ? (
            <span className="chip note-warn">No push for over a year</span>
          ) : null}
        </p>
      </td>
      <td className="px-3 py-3 text-right font-mono">
        <span className="inline-flex items-center gap-1">
          <Star size={12} className="text-muted" aria-hidden="true" />
          {compactNumber(repo.stars)}
        </span>
      </td>
      <td className="px-3 py-3 text-right font-mono">
        <span className="inline-flex items-center gap-1">
          <GitFork size={12} className="text-muted" aria-hidden="true" />
          {compactNumber(repo.forks)}
        </span>
      </td>
      <td className="px-3 py-3 text-right font-mono">{repo.commitsLast30d ?? "—"}</td>
      <td className="px-3 py-3 whitespace-nowrap">{repo.pushedAt ? <RelativeTime ms={repo.pushedAt} /> : "—"}</td>
      <td className="px-3 py-3">
        {repo.latestRelease ? (
          <a href={outboundHref(repo.latestRelease.url)} target="_blank" rel="noopener noreferrer" className="hover:underline">
            <span className="flex items-center gap-1 font-mono text-xs">
              <Tag size={11} aria-hidden="true" />
              {repo.latestRelease.tag.length > 18 ? `${repo.latestRelease.tag.slice(0, 18)}…` : repo.latestRelease.tag}
            </span>
            <span className="text-xs text-muted">{formatDay(repo.latestRelease.publishedAt)}</span>
          </a>
        ) : (
          <span className="text-xs text-muted">None</span>
        )}
      </td>
      <td className="px-3 py-3 font-mono text-xs">{repo.licenseSpdx && repo.licenseSpdx !== "NOASSERTION" ? repo.licenseSpdx : (row.license ?? "—")}</td>
      <td className="px-4 py-3">
        <span
          className={cn("inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold", HEALTH_TONE[health.level])}
          title={health.signals.map((s) => `${s.label}: ${s.points}/${s.max}`).join("\n")}
        >
          {HEALTH_LABEL[health.level]} · {health.score}
        </span>
      </td>
    </tr>
  );
}

function Stat({ label, value, tone, tilt }: { label: string; value: string; tone: string; tilt: string }) {
  return (
    <div
      className={`squish ${tilt} rounded-md border-2 border-text px-5 py-4 shadow-[4px_4px_0_var(--text)]`}
      style={{ background: tone }}
    >
      <dt className="label text-[0.625rem] text-[#2b241a]">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-bold text-[#14110d]">{value}</dd>
    </div>
  );
}
