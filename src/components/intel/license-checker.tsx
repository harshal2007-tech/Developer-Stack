"use client";

import { ExternalLink, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { COMMERCIAL_LABEL, FAMILY_LABEL, licensesIn, type LicenseInfo } from "@/data/licenses";
import type { SlimTool } from "@/lib/slim";
import { LICENSE_TYPE_LABEL, cn, outboundHref } from "@/lib/utils";
import { ToolPicker } from "../tool-picker";
import { useToolsParam, type StackPreset } from "./compatibility-checker";

type Flag = { level: "info" | "review" | "stop"; text: string };

function flagsFor(info: LicenseInfo): Flag[] {
  const flags: Flag[] = [];
  if (info.commercialUse === "not-allowed") flags.push({ level: "stop", text: "Not licensed for commercial use" });
  if (info.commercialUse === "restricted") flags.push({ level: "review", text: "Commercial use is restricted" });
  if (info.networkClause && info.family === "network-copyleft") flags.push({ level: "review", text: "Offering it over a network can require sharing source" });
  else if (info.networkClause) flags.push({ level: "review", text: "Obligations apply to products or services that use it" });
  if (info.family === "strong-copyleft") flags.push({ level: "review", text: "Distributing a combined work requires the same license" });
  if (info.family === "weak-copyleft") flags.push({ level: "info", text: "Changes to the licensed files must stay open" });
  if (info.family === "source-available") flags.push({ level: "review", text: "Not open source — read the use restrictions" });
  return flags;
}

const TONE: Record<Flag["level"], string> = {
  info: "border-sky-200 bg-sky-50 text-sky-900",
  review: "border-amber-200 bg-amber-50 text-amber-900",
  stop: "border-red-200 bg-red-50 text-red-900",
};

export function LicenseChecker({ tools, presets }: { tools: SlimTool[]; presets: StackPreset[] }) {
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const known = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);
  const [selected, setSelected] = useToolsParam(known, 30);
  const rows = selected.map((s) => {
    const tool = bySlug.get(s)!;
    const infos = licensesIn(tool.license);
    const flags = [...new Map(infos.flatMap(flagsFor).map((f) => [f.text, f])).values()];
    return { tool, infos, flags };
  });
  const worst = (r: (typeof rows)[number]) => (r.flags.some((f) => f.level === "stop") ? 0 : r.flags.some((f) => f.level === "review") ? 1 : 2);
  const sorted = [...rows].sort((a, b) => worst(a) - worst(b));
  const toReview = rows.filter((r) => worst(r) < 2).length;
  const proprietary = rows.filter((r) => !r.infos.length).length;

  return (
    <div className="space-y-6">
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

      {rows.length ? (
        <>
          <p className="text-muted" aria-live="polite" data-testid="license-summary">
            {toReview ? `${toReview} of ${rows.length} tools have license terms worth reviewing.` : `No license flags across ${rows.length} tools.`}{" "}
            {proprietary ? `${proprietary} ${proprietary === 1 ? "is" : "are"} used under vendor terms (closed source).` : ""}
          </p>
          <ul className="space-y-3">
            {sorted.map(({ tool, infos, flags }) => (
              <li key={tool.slug} className="panel p-5" data-testid="license-row">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/tools/${tool.slug}`} className="font-display text-lg font-bold hover:underline">
                      {tool.name}
                    </Link>
                    <p className="text-sm text-muted">
                      {tool.license ?? LICENSE_TYPE_LABEL[tool.licenseType]}
                      {infos.length ? ` · ${[...new Set(infos.map((i) => FAMILY_LABEL[i.family]))].join(" · ")}` : ""}
                    </p>
                  </div>
                  {flags.length ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {flags.map((f) => (
                        <li key={f.text} className={cn("chip", TONE[f.level])}>
                          {f.level !== "info" ? <TriangleAlert size={11} aria-hidden="true" /> : null}
                          {f.text}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                {infos.length ? (
                  <ul className="mt-3 space-y-2 text-sm">
                    {infos.map((i) => (
                      <li key={i.id}>
                        <span className="font-semibold">{i.name}:</span> <span className="text-muted">{i.summary}</span>{" "}
                        <a href={outboundHref(i.textUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs underline underline-offset-2">
                          License text <ExternalLink size={10} aria-hidden="true" />
                        </a>
                        {i.restrictions.length ? <p className="mt-1 text-xs text-muted">Restrictions: {i.restrictions.slice(0, 2).join("; ")}</p> : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-muted">
                    {tool.licenseType === "proprietary"
                      ? "A commercial product used under the vendor's terms of service — review those terms rather than an open-source license."
                      : "We could not match this license to our guide yet."}
                  </p>
                )}
                {infos.some((i) => i.commercialUse !== "allowed") ? (
                  <p className="mt-2 text-xs text-muted">Commercial use: {infos.map((i) => COMMERCIAL_LABEL[i.commercialUse]).join(" / ")}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="panel p-8 text-center text-muted">Add the tools you use, or load a stack, to scan their licenses.</p>
      )}
    </div>
  );
}
