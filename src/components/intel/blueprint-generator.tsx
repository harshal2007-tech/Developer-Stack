"use client";

import { Download, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { blueprintJson, buildBlueprint, envExample, readme } from "@/lib/intel/blueprint";
import type { SlimTool } from "@/lib/slim";
import { displayHost, outboundHref } from "@/lib/utils";
import { CopyButton } from "../copy-button";
import { ToolPicker } from "../tool-picker";
import { useToolsParam, type StackPreset } from "./compatibility-checker";

function download(filename: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function BlueprintGenerator({ tools, presets }: { tools: SlimTool[]; presets: StackPreset[] }) {
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const known = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);
  const [selected, setSelected] = useToolsParam(known, 20);
  const [name, setName] = useState("My app");

  const bp = useMemo(() => buildBlueprint(name.trim() || "My app", selected.map((s) => bySlug.get(s)!).filter(Boolean)), [name, selected, bySlug]);
  const env = envExample(bp);
  const md = useMemo(() => readme(bp), [bp]);
  const qs = selected.length ? `?tools=${selected.join(",")}` : "";

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          <label className="block max-w-sm">
            <span className="label mb-2 block text-muted">Project name</span>
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} className="field" />
          </label>
          <ToolPicker tools={tools} value={selected} onChange={setSelected} max={20} label="Tools in your stack" />
        </div>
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

      {bp.steps.length === 0 ? (
        <p className="panel p-8 text-center text-muted">Add tools or load a stack to generate a blueprint.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => download("README.md", md, "text/markdown")} data-testid="download-readme">
              <Download size={15} aria-hidden="true" /> README.md
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => download("env.example", env)}>
              <Download size={15} aria-hidden="true" /> .env.example
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => download("blueprint.json", blueprintJson(bp), "application/json")}>
              <Download size={15} aria-hidden="true" /> blueprint.json
            </button>
            <Link href={`/visualize${qs}`} className="btn btn-ghost">
              Diagram
            </Link>
            <Link href={`/cost${qs}`} className="btn btn-ghost">
              Costs
            </Link>
          </div>

          <section aria-labelledby="setup">
            <h2 id="setup" className="font-display text-2xl font-bold">
              Setup, in order
            </h2>
            <p className="mt-1 text-sm text-muted">
              Scaffold first, deploy last. Commands are exactly as each official quickstart prints them — some are alternatives, so read the linked guide.
            </p>
            <ol className="mt-5 space-y-4">
              {bp.steps.map((s, i) => (
                <li key={s.tool.slug} className="panel p-5" data-testid="blueprint-step">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="font-display text-lg font-bold">
                      <span className="label mr-2 text-[0.625rem] text-muted">{String(i + 1).padStart(2, "0")}</span>
                      {s.tool.name}
                      <span className="ml-2 text-xs font-normal text-muted">{s.tier}</span>
                    </p>
                    {s.setup ? (
                      <a href={outboundHref(s.setup.docsUrl)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted hover:text-text">
                        {displayHost(s.setup.docsUrl)} <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                  {s.setup?.commands.length ? (
                    <ul className="mt-3 space-y-2">
                      {s.setup.commands.map((c) => (
                        <li key={c} className="flex items-center gap-3 rounded-lg border border-line bg-surface-2 p-2.5">
                          <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-sm">{c}</code>
                          <CopyButton text={c} />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {s.setup?.notes ? <p className="mt-3 text-sm text-muted">{s.setup.notes}</p> : null}
                  {!s.setup ? (
                    <p className="mt-2 text-sm text-muted">
                      No verified setup commands yet.{" "}
                      <Link href={`/tools/${s.tool.slug}`} className="underline underline-offset-2">
                        See {s.tool.name}&apos;s official docs
                      </Link>
                      .
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section aria-labelledby="env" className="min-w-0">
              <div className="flex items-center justify-between gap-3">
                <h2 id="env" className="font-display text-xl font-bold">
                  .env.example
                </h2>
                <CopyButton text={env} label="Copy" />
              </div>
              <p className="mt-1 text-sm text-muted">Variable names from the quickstarts. Values are never stored or generated here.</p>
              <pre className="mt-3 max-h-96 overflow-auto rounded-lg border border-line bg-surface-2 p-4 font-mono text-xs leading-relaxed" data-testid="env-example">
                {env}
              </pre>
            </section>
            <section aria-labelledby="files" className="min-w-0">
              <h2 id="files" className="font-display text-xl font-bold">
                Files the quickstarts create
              </h2>
              {bp.files.length ? (
                <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
                  {bp.files.map((f) => (
                    <li key={f.path} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
                      <code className="font-mono">{f.path}</code>
                      <span className="text-muted">{f.tool}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted">The quickstarts for this stack don&apos;t name specific files.</p>
              )}
              {bp.integrations.length ? (
                <>
                  <h3 className="mt-6 font-semibold">Documented integrations to follow</h3>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {bp.integrations.map((i) => (
                      <li key={i.url}>
                        <a href={outboundHref(i.url)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                          {i.a} + {i.b}
                        </a>{" "}
                        <span className="text-muted">— {i.summary}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>
          </div>

          <details className="rounded-lg border border-line p-5">
            <summary className="cursor-pointer font-semibold">Preview README.md</summary>
            <pre className="mt-4 max-h-[32rem] overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed">{md}</pre>
          </details>
        </>
      )}
    </div>
  );
}
