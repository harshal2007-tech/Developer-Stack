"use client";

import { Check, CircleMinus, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { READINESS, type ReadinessItem } from "@/data/readiness";
import { rolesOf } from "@/data/roles";
import type { SlimTool } from "@/lib/slim";
import { cn, outboundHref } from "@/lib/utils";
import { useStoredSet } from "../checklist";
import { ToolPicker } from "../tool-picker";
import { useToolsParam, type StackPreset } from "./compatibility-checker";

type Status = { item: ReadinessItem; state: "covered" | "missing" | "manual"; by: SlimTool[] };
const AREAS: ReadinessItem["area"][] = ["Security", "Reliability", "Quality", "Delivery", "Product & compliance"];

export function ReadinessChecker({ tools, presets }: { tools: SlimTool[]; presets: StackPreset[] }) {
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const known = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);
  const [selected, setSelected] = useToolsParam(known, 30);
  const [done, toggle] = useStoredSet("readiness");

  const stack = selected.map((s) => bySlug.get(s)!).filter(Boolean);
  const roles = new Set(stack.flatMap((t) => rolesOf(t.slug)));

  const statuses: Status[] = READINESS.filter((item) => !item.when || item.when.some((r) => roles.has(r))).map((item) => {
    if (!item.covers) return { item, state: "manual", by: [] };
    const by = stack.filter((t) => item.covers!.slugs?.includes(t.slug) || rolesOf(t.slug).some((r) => item.covers!.roles?.includes(r)));
    return { item, state: by.length ? "covered" : "missing", by };
  });
  const complete = statuses.filter((s) => s.state === "covered" || (s.state === "manual" && done.has(s.item.id))).length;
  const pct = statuses.length ? Math.round((complete / statuses.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <ToolPicker tools={tools} value={selected} onChange={setSelected} max={30} label="Tools in your stack" />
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

      <div className="panel flex flex-wrap items-center gap-6 p-6" aria-live="polite">
        <div>
          <p className="label text-[0.625rem] text-muted">Readiness</p>
          <p className="font-display text-5xl font-bold" data-testid="readiness-score">
            {pct}%
          </p>
        </div>
        <div className="min-w-48 flex-1">
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Readiness">
            <div className="h-full rounded-full bg-cta transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm text-muted">
            {complete} of {statuses.length} items done · {statuses.filter((s) => s.state === "covered").length} covered by your tools ·{" "}
            {statuses.filter((s) => s.state === "missing").length} gaps · tick practices you&apos;ve handled yourself.
          </p>
        </div>
      </div>

      {AREAS.map((area) => {
        const list = statuses.filter((s) => s.item.area === area);
        if (!list.length) return null;
        return (
          <section key={area} aria-labelledby={`area-${area}`}>
            <h2 id={`area-${area}`} className="font-display text-2xl font-bold">
              {area}
            </h2>
            <ul className="mt-4 space-y-2">
              {list.map(({ item, state, by }) => (
                <li
                  key={item.id}
                  className={cn("rounded-lg border p-4", state === "missing" ? "border-amber-200 bg-amber-50/50" : "border-line")}
                  data-testid="readiness-item"
                  data-state={state}
                >
                  <div className="flex items-start gap-3">
                    {state === "manual" ? (
                      <input
                        type="checkbox"
                        checked={done.has(item.id)}
                        onChange={() => toggle(item.id)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[var(--cta)]"
                        aria-label={`Done: ${item.title}`}
                      />
                    ) : state === "covered" ? (
                      <Check size={18} className="mt-0.5 shrink-0 text-emerald-700" aria-label="Covered" />
                    ) : (
                      <CircleMinus size={18} className="mt-0.5 shrink-0 text-amber-700" aria-label="Not covered" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={cn("font-semibold", state === "missing" && "text-[#3b2f0b]")}>{item.title}</p>
                      <p className={cn("mt-0.5 text-sm", state === "missing" ? "text-[#4b3c12]" : "text-muted")}>{item.why}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        {state === "covered" ? <span className="text-emerald-800">Covered by {by.map((t) => t.name).join(", ")}</span> : null}
                        {state === "missing" && item.suggest?.length ? (
                          <span className="text-[#4b3c12]">
                            Options:{" "}
                            {item.suggest
                              .map((s) => bySlug.get(s))
                              .filter((t) => t !== undefined)
                              .map((t, i, arr) => (
                                <span key={t.slug}>
                                  <Link href={`/tools/${t.slug}`} className="font-semibold underline underline-offset-2">
                                    {t.name}
                                  </Link>
                                  {i < arr.length - 1 ? ", " : ""}
                                </span>
                              ))}
                          </span>
                        ) : null}
                        {item.guide.url.startsWith("/") ? (
                          <Link href={item.guide.url} className="text-muted underline underline-offset-2 hover:text-text">
                            {item.guide.label}
                          </Link>
                        ) : (
                          <a href={outboundHref(item.guide.url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted underline underline-offset-2 hover:text-text">
                            {item.guide.label} <ExternalLink size={10} aria-hidden="true" />
                          </a>
                        )}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <p className="text-sm text-muted">Coverage only means a tool for the job is in your stack — you still need to configure it. Ticks are saved in this browser.</p>
    </div>
  );
}
