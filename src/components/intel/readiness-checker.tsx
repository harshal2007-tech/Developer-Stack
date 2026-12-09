"use client";

import { Check, CircleDashed, CircleQuestionMark, CircleMinus, ExternalLink, TriangleAlert } from "lucide-react";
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
/** What the checklist can honestly say about an item. */
type Verdict = "ready" | "attention" | "not-configured" | "unknown";
const AREAS: ReadinessItem["area"][] = ["Security", "Reliability", "Quality", "Delivery", "Product & compliance"];

const VERDICT: Record<Verdict, { label: string; help: string; className: string }> = {
  ready: { label: "Ready", help: "You confirmed this is set up.", className: "note-ok" },
  attention: { label: "Needs attention", help: "A tool in your stack covers this; confirm you've configured it.", className: "note-info" },
  "not-configured": { label: "Not configured", help: "Nothing in your stack covers this yet.", className: "note-warn" },
  unknown: { label: "Unknown", help: "A practice only you can confirm.", className: "" },
};

function verdictOf(state: Status["state"], ticked: boolean): Verdict {
  if (ticked) return "ready";
  if (state === "covered") return "attention";
  if (state === "missing") return "not-configured";
  return "unknown";
}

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
  const verdicts = statuses.map((s) => verdictOf(s.state, done.has(s.item.id)));
  const count = (v: Verdict) => verdicts.filter((x) => x === v).length;
  const complete = count("ready");
  const pct = statuses.length ? Math.round((complete / statuses.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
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
            {complete} of {statuses.length} confirmed ready. Tick an item once you&apos;ve actually set it up.
          </p>
        </div>
        <ul className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Status summary" data-testid="readiness-summary">
          {(Object.keys(VERDICT) as Verdict[]).map((v) => (
            <li key={v} className={cn("rounded-lg border border-line px-3 py-2", VERDICT[v].className)} title={VERDICT[v].help}>
              <span className="label block text-[0.625rem] text-muted">{VERDICT[v].label}</span>
              <span className="font-display text-2xl font-bold">{count(v)}</span>
            </li>
          ))}
        </ul>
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
              {list.map(({ item, state, by }) => {
                const ticked = done.has(item.id);
                const verdict = verdictOf(state, ticked);
                return (
                <li
                  key={item.id}
                  className={cn("rounded-lg border border-line p-4", VERDICT[verdict].className)}
                  data-testid="readiness-item"
                  data-state={state}
                  data-verdict={verdict}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={ticked}
                      onChange={() => toggle(item.id)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[var(--cta)]"
                      aria-label={`Configured: ${item.title}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-semibold">
                        {item.title}
                        <span className="label flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[0.5625rem] text-muted">
                          {verdict === "ready" ? (
                            <Check size={11} className="text-ok" aria-hidden="true" />
                          ) : verdict === "attention" ? (
                            <TriangleAlert size={11} className="text-info" aria-hidden="true" />
                          ) : verdict === "not-configured" ? (
                            <CircleMinus size={11} className="text-warn" aria-hidden="true" />
                          ) : (
                            <CircleQuestionMark size={11} aria-hidden="true" />
                          )}
                          {VERDICT[verdict].label}
                        </span>
                      </p>
                      <p className="mt-0.5 text-sm text-muted">{item.why}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        {state === "covered" ? (
                          <span className="flex items-center gap-1 text-text">
                            <CircleDashed size={11} aria-hidden="true" /> Covered by {by.map((t) => t.name).join(", ")}
                          </span>
                        ) : null}
                        {state === "missing" && item.suggest?.length ? (
                          <span className="text-muted">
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
                );
              })}
            </ul>
          </section>
        );
      })}
      <p className="text-sm text-muted">
        A planning aid, not a security certification: ticking items doesn&apos;t make a project secure. A tool &ldquo;covering&rdquo; an item only means one is
        in your stack — you still have to configure it. Ticks are saved in this browser.
      </p>
    </div>
  );
}
