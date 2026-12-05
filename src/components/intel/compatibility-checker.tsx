"use client";

import { Check, CircleMinus, ExternalLink, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ROLES } from "@/data/roles";
import { analyzeCompatibility } from "@/lib/intel/compatibility";
import type { SlimTool } from "@/lib/slim";
import { cn, formatDay, outboundHref } from "@/lib/utils";
import { ToolPicker } from "../tool-picker";

export type StackPreset = { id: string; name: string; tools: string[] };

const MAX = 12;

/** Reads and writes a comma-separated slug list in the URL (default `tools`). */
export function useToolsParam(known: Set<string>, max = MAX, name = "tools") {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const value = useMemo(
    () =>
      (params.get(name) ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter((s, i, all) => s && known.has(s) && all.indexOf(s) === i)
        .slice(0, max),
    [params, known, max, name],
  );
  const setValue = (next: string[]) => {
    const q = new URLSearchParams(params.toString());
    if (next.length) q.set(name, next.join(","));
    else q.delete(name);
    const qs = q.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  return [value, setValue] as const;
}

export function CompatibilityChecker({ tools, presets }: { tools: SlimTool[]; presets: StackPreset[] }) {
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const known = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);
  const [selected, setSelected] = useToolsParam(known);
  const report = useMemo(() => analyzeCompatibility(selected), [selected]);
  const name = (slug: string) => bySlug.get(slug)?.name ?? slug;

  const documented = report.pairs.filter((p) => p.status === "documented");
  const none = report.pairs.filter((p) => p.status === "none");
  const unexplained = report.overlaps.filter((o) => !o.explained);

  const suggestions = useMemo(() => {
    const seen = new Set<string>();
    return report.suggestions.filter((s) => {
      if (!known.has(s.tool) || seen.has(s.tool)) return false;
      seen.add(s.tool);
      return true;
    });
  }, [report.suggestions, known]);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-10">
        <ToolPicker tools={tools} value={selected} onChange={setSelected} max={MAX} label="Tools in your stack" />

        {selected.length < 2 ? (
          <p className="panel p-8 text-center text-muted">Add at least two tools, or start from a preset stack.</p>
        ) : (
          <>
            <dl className="grid gap-3 sm:grid-cols-3" aria-live="polite">
              <Summary tone="good" label="Documented integrations" value={documented.length} />
              <Summary tone={unexplained.length ? "warn" : "neutral"} label="Overlapping roles" value={report.overlaps.length} />
              <Summary tone="neutral" label="Pairs without a documented integration" value={none.length} />
            </dl>

            {selected.length <= 8 ? <Matrix selected={selected} name={name} report={report} /> : null}

            {report.overlaps.length ? (
              <section aria-labelledby="overlaps">
                <h2 id="overlaps" className="font-display text-2xl font-bold">
                  Overlapping roles
                </h2>
                <ul className="mt-4 space-y-3">
                  {report.overlaps.map((o) => (
                    <li
                      key={o.role}
                      className={cn("rounded-lg border p-5", o.explained ? "border-emerald-200 bg-emerald-50/60" : "border-amber-200 bg-amber-50/70")}
                      data-testid="compat-overlap"
                    >
                      <p className="flex items-center gap-2 font-semibold text-[#0f1115]">
                        {o.explained ? <Check size={16} aria-hidden="true" /> : <TriangleAlert size={16} aria-hidden="true" />}
                        {ROLES[o.role].label}: {o.tools.map(name).join(", ")}
                      </p>
                      {o.explainedBy.length ? (
                        <p className="mt-2 text-sm text-[#374151]">
                          {o.explained ? "This combination is documented: " : "Partly documented: "}
                          {o.explainedBy.map((i, n) => (
                            <span key={i.url}>
                              <a href={outboundHref(i.url)} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                                {i.summary}
                              </a>
                              {n < o.explainedBy.length - 1 ? "; " : ""}
                            </span>
                          ))}
                          {!o.explained && o.unexplainedTools.length
                            ? ` — but ${o.unexplainedTools.map(name).join(" and ")} still ${o.unexplainedTools.length === 1 ? "duplicates" : "duplicate"} this role.`
                            : null}
                        </p>
                      ) : (
                        <p className="mt-2 text-sm text-[#374151]">These tools do the same job. Keep one, or make sure using both is intentional.</p>
                      )}
                      {o.notes.length ? (
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4b5563]">
                          {o.notes.map((n) => (
                            <li key={n}>{n}</li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="documented">
              <h2 id="documented" className="font-display text-2xl font-bold">
                Documented integrations
              </h2>
              {documented.length ? (
                <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
                  {documented.map((p) => (
                    <li key={`${p.a}-${p.b}`} className="flex flex-wrap items-start justify-between gap-3 p-4" data-testid="compat-documented">
                      <div>
                        <p className="font-semibold">
                          {name(p.a)} + {name(p.b)}
                        </p>
                        <p className="mt-0.5 text-sm text-muted">{p.integration!.summary}</p>
                        <p className="mt-1 text-xs text-muted">
                          Source: {p.integration!.publisher} docs · checked {formatDay(Date.parse(p.integration!.verifiedAt))}
                        </p>
                      </div>
                      <a href={outboundHref(p.integration!.url)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost h-9 px-3 text-[0.6875rem]">
                        Official guide <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-muted">None of these pairs has an integration guide in our evidence set yet.</p>
              )}
            </section>

            {none.length ? (
              <details className="rounded-lg border border-line p-5">
                <summary className="cursor-pointer font-semibold">
                  {none.length} {none.length === 1 ? "pair" : "pairs"} without a documented integration
                </summary>
                <p className="mt-3 text-sm text-muted">
                  We found no official guide for using these together. That is not the same as incompatible — most connect through standard interfaces
                  such as HTTP APIs, SQL connection strings or OAuth. Check both tools&apos; docs before relying on the combination.
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {none.map((p) => (
                    <li key={`${p.a}-${p.b}`} className="chip">
                      {name(p.a)} + {name(p.b)}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </>
        )}
      </div>

      <aside className="space-y-6">
        <div className="panel p-5">
          <p className="label text-[0.625rem] text-muted">Start from a stack</p>
          <ul className="mt-3 space-y-1">
            {presets.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setSelected(p.tools.filter((t) => known.has(t)).slice(0, MAX))}
                  className="w-full rounded px-3 py-2 text-left text-sm hover:bg-surface-2"
                >
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {suggestions.length ? (
          <div className="panel p-5">
            <p className="label text-[0.625rem] text-muted">Also documented with your tools</p>
            <ul className="mt-3 space-y-3">
              {suggestions.slice(0, 8).map((s) => {
                const partner = s.integration.a === s.tool ? s.integration.b : s.integration.a;
                return (
                  <li key={s.tool} className="text-sm">
                    <button
                      type="button"
                      onClick={() => setSelected([...selected, s.tool].slice(0, MAX))}
                      className="font-semibold hover:underline"
                      disabled={selected.length >= MAX}
                    >
                      + {name(s.tool)}
                    </button>
                    <span className="block text-xs text-muted">
                      with {name(partner)} — {s.integration.publisher} docs
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
        <p className="text-sm text-muted">
          Evidence comes from official documentation only. See the{" "}
          <Link href="/trust" className="underline underline-offset-2 hover:text-text">
            verification methodology
          </Link>
          .
        </p>
      </aside>
    </div>
  );
}

function Summary({ label, value, tone }: { label: string; value: number; tone: "good" | "warn" | "neutral" }) {
  return (
    <div className={cn("rounded-lg border px-5 py-4", tone === "good" ? "border-emerald-200 bg-emerald-50/60" : tone === "warn" ? "border-amber-200 bg-amber-50/70" : "border-line bg-surface")}>
      <dt className={cn("label text-[0.625rem]", tone === "neutral" ? "text-muted" : "text-[#374151]")}>{label}</dt>
      <dd className={cn("mt-1 font-display text-3xl font-bold", tone === "neutral" ? "" : "text-[#0f1115]")}>{value}</dd>
    </div>
  );
}

function Matrix({ selected, name, report }: { selected: string[]; name: (s: string) => string; report: ReturnType<typeof analyzeCompatibility> }) {
  const status = (a: string, b: string) => report.pairs.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <caption className="sr-only">Compatibility matrix</caption>
        <thead>
          <tr>
            <th scope="col" className="p-2" />
            {selected.map((s) => (
              <th key={s} scope="col" className="label p-2 text-left align-bottom text-[0.625rem] font-normal text-muted">
                {name(s)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {selected.map((row) => (
            <tr key={row} className="border-t border-line">
              <th scope="row" className="whitespace-nowrap p-2 text-left font-semibold">
                {name(row)}
              </th>
              {selected.map((col) => {
                if (row === col) return <td key={col} className="bg-surface-2 p-2" aria-label="Same tool" />;
                const p = status(row, col);
                return (
                  <td key={col} className="p-2">
                    {p?.status === "documented" ? (
                      <span className="flex items-center gap-1 text-emerald-700" title={p.integration!.summary}>
                        <Check size={15} aria-hidden="true" /> <span className="sr-only">Documented integration</span>
                      </span>
                    ) : p?.status === "overlap" ? (
                      <span className="flex items-center gap-1 text-amber-700" title={`Both are ${p.sharedRoles.map((r) => ROLES[r].label).join(", ")}`}>
                        <TriangleAlert size={15} aria-hidden="true" /> <span className="sr-only">Overlapping role</span>
                      </span>
                    ) : (
                      <span className="text-muted" title="No documented integration found">
                        <CircleMinus size={15} aria-hidden="true" /> <span className="sr-only">No documented integration</span>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1">
          <Check size={13} className="text-emerald-700" aria-hidden="true" /> Documented integration
        </span>
        <span className="flex items-center gap-1">
          <TriangleAlert size={13} className="text-amber-700" aria-hidden="true" /> Same role
        </span>
        <span className="flex items-center gap-1">
          <CircleMinus size={13} aria-hidden="true" /> No documented integration
        </span>
      </p>
    </div>
  );
}
