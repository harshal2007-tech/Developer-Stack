"use client";

import { Archive, ArrowRight, Tag } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import type { RepoRow } from "@/lib/catalog";
import { HEALTH_HELP, HEALTH_LABEL, HEALTH_TONE, repoHealth, type Health, type HealthLevel } from "@/lib/intel/health";
import type { SlimTool } from "@/lib/slim";
import { RelativeTime } from "@/lib/use-now";
import { cn, compactNumber, formatDay, outboundHref } from "@/lib/utils";
import { ToolPicker } from "../tool-picker";
import { useToolsParam, type StackPreset } from "./compatibility-checker";

type Row = RepoRow & { repo: NonNullable<RepoRow["repo"]>; health: Health };
const LEVELS: HealthLevel[] = ["active", "maintained", "slowing", "inactive", "archived"];

export function HealthMonitor({ repos, tools, presets }: { repos: RepoRow[]; tools: SlimTool[]; presets: StackPreset[] }) {
  const rows = useMemo<Row[]>(
    () => repos.filter((r): r is RepoRow & { repo: NonNullable<RepoRow["repo"]> } => r.repo !== null).map((r) => ({ ...r, health: repoHealth(r.repo) })),
    [repos],
  );
  const bySlug = useMemo(() => new Map(rows.map((r) => [r.slug, r])), [rows]);
  const known = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);
  const [selected, setSelected] = useToolsParam(known, 20);

  const watched = selected.map((s) => bySlug.get(s)).filter((r): r is Row => r !== undefined);
  const withoutRepo = selected.filter((s) => !bySlug.has(s));
  const atRisk = useMemo(
    () => rows.filter((r) => r.health.level === "archived" || r.health.level === "inactive").sort((a, b) => a.health.score - b.health.score),
    [rows],
  );

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <ToolPicker tools={tools} value={selected} onChange={setSelected} max={20} label="Projects you depend on" placeholder="Add a tool, e.g. Next.js" />
        <div className="panel p-4">
          <p className="label text-[0.625rem] text-muted">Load a stack</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {presets.map((p) => (
              <li key={p.id}>
                <button type="button" className="chip hover:border-line-strong" onClick={() => setSelected(p.tools.filter((t) => known.has(t)))}>
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {selected.length ? (
        <section aria-labelledby="watch">
          <h2 id="watch" className="font-display text-2xl font-bold">
            Your stack
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Health summary">
            {LEVELS.map((l) => {
              const n = watched.filter((w) => w.health.level === l).length;
              return n ? (
                <li key={l} className={cn("rounded-full border px-3 py-1 text-sm font-semibold", HEALTH_TONE[l])}>
                  {n} {HEALTH_LABEL[l].toLowerCase()}
                </li>
              ) : null;
            })}
          </ul>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {watched
              .slice()
              .sort((a, b) => a.health.score - b.health.score)
              .map((r) => (
                <HealthCard key={r.slug} row={r} />
              ))}
          </ul>
          {withoutRepo.length ? (
            <p className="mt-4 text-sm text-muted">
              Not tracked (closed source or no public GitHub repository):{" "}
              {withoutRepo.map((s) => tools.find((t) => t.slug === s)?.name ?? s).join(", ")}. Check the vendor&apos;s status page and changelog instead.
            </p>
          ) : null}
        </section>
      ) : null}

      <section aria-labelledby="risk">
        <h2 id="risk" className="font-display text-2xl font-bold">
          Across the catalog: archived or inactive
        </h2>
        <p className="mt-1 text-muted">
          {atRisk.length} of {rows.length} tracked repositories. Archived projects accept no more changes; inactive ones have had no meaningful activity for
          months.
        </p>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {atRisk.map((r) => (
            <HealthCard key={r.slug} row={r} compact />
          ))}
        </ul>
      </section>
    </div>
  );
}

function HealthCard({ row, compact }: { row: Row; compact?: boolean }) {
  const { repo, health } = row;
  const needsAction = health.level === "archived" || health.level === "inactive" || health.level === "slowing";
  return (
    <li className="panel flex flex-col gap-3 p-5" data-testid="health-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/tools/${row.slug}`} className="font-display text-lg font-bold hover:underline">
            {row.name}
          </Link>
          <a href={outboundHref(`https://github.com/${repo.fullName}`)} target="_blank" rel="noopener noreferrer" className="block truncate font-mono text-xs text-muted hover:text-text">
            {repo.fullName} ↗
          </a>
        </div>
        <span className={cn("shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold", HEALTH_TONE[health.level])}>
          {HEALTH_LABEL[health.level]} · {health.score}
        </span>
      </div>
      <p className="text-sm text-muted">{row.statusNote ?? HEALTH_HELP[health.level]}</p>
      <dl className="grid grid-cols-3 gap-2 text-xs">
        <div>
          <dt className="text-muted">Last push</dt>
          <dd className="font-semibold">{repo.pushedAt ? <RelativeTime ms={repo.pushedAt} /> : "—"}</dd>
        </div>
        <div>
          <dt className="text-muted">Commits 30d</dt>
          <dd className="font-semibold">{repo.commitsLast30d ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-muted">Stars</dt>
          <dd className="font-semibold">{compactNumber(repo.stars)}</dd>
        </div>
      </dl>
      {!compact ? (
        <ul className="space-y-1 border-t border-line pt-3 text-xs">
          {health.signals.map((s) => (
            <li key={s.label} className="flex justify-between gap-3">
              <span className="text-muted">{s.label}</span>
              <span className="font-mono">
                {s.points}/{s.max}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs">
        {repo.latestRelease ? (
          <a href={outboundHref(repo.latestRelease.url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-muted hover:text-text">
            <Tag size={12} aria-hidden="true" /> {repo.latestRelease.tag} · {formatDay(repo.latestRelease.publishedAt)}
          </a>
        ) : (
          <span className="text-muted">No GitHub releases</span>
        )}
        {needsAction ? (
          <Link href={`/alternatives?tool=${row.slug}`} className="flex items-center gap-1 font-semibold hover:underline">
            {repo.archived ? <Archive size={12} aria-hidden="true" /> : null} Find alternatives <ArrowRight size={12} aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </li>
  );
}
