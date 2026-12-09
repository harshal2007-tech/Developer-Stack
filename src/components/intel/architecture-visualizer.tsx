"use client";

import { Download, Image as ImageIcon } from "lucide-react";
import { useMemo, useRef } from "react";
import { TIERS, placeTools, toMermaid, type DiagramNode, type TierId } from "@/lib/intel/architecture";
import type { SlimTool } from "@/lib/slim";
import { CopyButton } from "../copy-button";
import { ToolPicker } from "../tool-picker";
import { useToolsParam, type StackPreset } from "./compatibility-checker";

const W = 1100;
const MAIN_X = 40;
const MAIN_W = 660;
const SIDE_X = 760;
const SIDE_W = 300;
const CHIP_H = 32;
const GAP = 10;
const FONT = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

type Box = { tier: TierId; x: number; y: number; w: number; h: number; chips: { node: DiagramNode; x: number; y: number; w: number }[] };

function layoutChips(nodes: DiagramNode[], x: number, y: number, w: number) {
  const chips: Box["chips"] = [];
  let cx = x + 16;
  let cy = y + 44;
  for (const node of nodes) {
    const cw = Math.min(w - 32, Math.round(node.name.length * 7.4 + 30));
    if (cx + cw > x + w - 16) {
      cx = x + 16;
      cy += CHIP_H + GAP;
    }
    chips.push({ node, x: cx, y: cy, w: cw });
    cx += cw + GAP;
  }
  const h = nodes.length ? cy - y + CHIP_H + 16 : 70;
  return { chips, h };
}

function layout(nodes: DiagramNode[]) {
  const boxes: Box[] = [];
  let y = 104;
  for (const tier of ["frontend", "backend", "data"] as TierId[]) {
    const members = nodes.filter((n) => n.tier === tier);
    if (!members.length) continue;
    const { chips, h } = layoutChips(members, MAIN_X, y, MAIN_W);
    boxes.push({ tier, x: MAIN_X, y, w: MAIN_W, h, chips });
    y += h + 56;
  }
  const services = nodes.filter((n) => n.tier === "services");
  if (services.length) {
    const anchor = boxes.find((b) => b.tier === "backend") ?? boxes[0];
    const sy = anchor ? anchor.y : 104;
    const { chips, h } = layoutChips(services, SIDE_X, sy, SIDE_W);
    boxes.push({ tier: "services", x: SIDE_X, y: sy, w: SIDE_W, h, chips });
    y = Math.max(y, sy + h + 56);
  }
  const ops = nodes.filter((n) => n.tier === "operations");
  if (ops.length) {
    const { chips, h } = layoutChips(ops, MAIN_X, y, W - 2 * MAIN_X);
    boxes.push({ tier: "operations", x: MAIN_X, y, w: W - 2 * MAIN_X, h, chips });
    y += h + 30;
  }
  return { boxes, height: Math.max(y, 260) };
}

export function ArchitectureVisualizer({ tools, presets }: { tools: SlimTool[]; presets: StackPreset[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const known = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);
  const [selected, setSelected] = useToolsParam(known, 20);

  const nodes = useMemo(() => placeTools(selected.map((s) => bySlug.get(s)!).filter(Boolean)), [selected, bySlug]);
  const { boxes, height } = useMemo(() => layout(nodes), [nodes]);
  const mermaid = useMemo(() => toMermaid(nodes), [nodes]);
  const main = boxes.filter((b) => b.x === MAIN_X && b.tier !== "operations");
  const services = boxes.find((b) => b.tier === "services");
  const ops = boxes.find((b) => b.tier === "operations");
  const anchor = main.find((b) => b.tier === "backend") ?? main[0];

  function download(name: string, blob: Blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function svgText() {
    const svg = svgRef.current!.cloneNode(true) as SVGSVGElement;
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    return new XMLSerializer().serializeToString(svg);
  }

  function downloadPng() {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svgText()], { type: "image/svg+xml" }));
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = W * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#141619";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => b && download("architecture.png", b), "image/png");
    };
    img.src = url;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <ToolPicker tools={tools} value={selected} onChange={setSelected} max={20} label="Tools in your stack" />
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

      {nodes.length === 0 ? (
        <p className="panel p-8 text-center text-muted">Add tools or load a stack to draw its architecture.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => download("architecture.svg", new Blob([svgText()], { type: "image/svg+xml" }))}>
              <Download size={15} aria-hidden="true" /> Download SVG
            </button>
            <button type="button" className="btn btn-ghost" onClick={downloadPng}>
              <ImageIcon size={15} aria-hidden="true" /> Download PNG
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => download("architecture.mmd", new Blob([mermaid], { type: "text/plain" }))}>
              <Download size={15} aria-hidden="true" /> Mermaid file
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-line bg-[#141619] p-2">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${height}`}
              width={W}
              height={height}
              className="h-auto max-w-full"
              role="img"
              aria-labelledby="arch-title arch-desc"
              data-testid="architecture-svg"
              fontFamily={FONT}
            >
              <title id="arch-title">Architecture diagram</title>
              <desc id="arch-desc">
                {TIERS.filter((t) => nodes.some((n) => n.tier === t.id))
                  .map((t) => `${t.label}: ${nodes.filter((n) => n.tier === t.id).map((n) => n.name).join(", ")}`)
                  .join(". ")}
              </desc>
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#9ba2ad" />
                </marker>
              </defs>
              <rect width={W} height={height} fill="#141619" />

              <g>
                <rect x={MAIN_X + MAIN_W / 2 - 140} y={24} width={280} height={44} rx={22} fill="#eceef1" />
                <text x={MAIN_X + MAIN_W / 2} y={51} textAnchor="middle" fill="#0c0d0f" fontSize={15} fontWeight={600}>
                  Users · browser or mobile app
                </text>
              </g>
              {main[0] ? <Arrow x1={MAIN_X + MAIN_W / 2} y1={68} x2={MAIN_X + MAIN_W / 2} y2={main[0].y} /> : null}
              {main.slice(1).map((b, i) => (
                <Arrow key={b.tier} x1={MAIN_X + MAIN_W / 2} y1={main[i].y + main[i].h} x2={MAIN_X + MAIN_W / 2} y2={b.y} />
              ))}
              {services && anchor ? <Arrow x1={anchor.x + anchor.w} y1={anchor.y + 40} x2={services.x} y2={services.y + 40} /> : null}
              {ops && main.length ? (
                <g>
                  <Arrow
                    x1={MAIN_X + MAIN_W - 90}
                    y1={ops.y}
                    x2={MAIN_X + MAIN_W - 90}
                    y2={main[main.length - 1].y + main[main.length - 1].h + 2}
                    dashed
                  />
                  <text
                    x={MAIN_X + MAIN_W - 80}
                    y={(ops.y + main[main.length - 1].y + main[main.length - 1].h) / 2 + 4}
                    fill="#9ba2ad"
                    fontSize={11}
                  >
                    deploys · tests · monitors
                  </text>
                </g>
              ) : null}

              {boxes.map((b) => {
                const tier = TIERS.find((t) => t.id === b.tier)!;
                return (
                  <g key={b.tier}>
                    <rect
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      rx={14}
                      fill={b.tier === "operations" ? "#1b1e22" : "#181b1f"}
                      stroke="#363b43"
                      strokeDasharray={b.tier === "operations" ? "6 5" : undefined}
                    />
                    <text x={b.x + 16} y={b.y + 26} fill="#eceef1" fontSize={13} fontWeight={700} letterSpacing="0.06em">
                      {tier.label.toUpperCase()}
                    </text>
                    <text x={b.x + b.w - 16} y={b.y + 26} fill="#9ba2ad" fontSize={11} textAnchor="end">
                      {b.w > 400 ? tier.blurb : ""}
                    </text>
                    {b.chips.map((c) => (
                      <g key={c.node.slug}>
                        <title>{c.node.also.length ? `${c.node.name} — also ${c.node.also.join(", ")}` : c.node.name}</title>
                        <rect x={c.x} y={c.y} width={c.w} height={CHIP_H} rx={8} fill={c.node.accent} />
                        <text x={c.x + c.w / 2} y={c.y + 21} textAnchor="middle" fill="#0b0b10" fontSize={13} fontWeight={600}>
                          {c.node.name}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>

          <section aria-labelledby="mermaid">
            <div className="flex items-center justify-between gap-3">
              <h2 id="mermaid" className="font-display text-xl font-bold">
                Mermaid source
              </h2>
              <CopyButton text={mermaid} label="Copy Mermaid" />
            </div>
            <p className="mt-1 text-sm text-muted">Paste into GitHub Markdown, Notion or any Mermaid renderer.</p>
            <pre className="mt-3 max-h-80 overflow-auto rounded-lg border border-line bg-surface-2 p-4 font-mono text-xs leading-relaxed">{mermaid}</pre>
          </section>
          <p className="text-sm text-muted">
            Tiers are assigned from each tool&apos;s role in the stack. Arrows show the typical request flow, not a specific integration — check documented
            integrations in the Compatibility Checker.
          </p>
        </>
      )}
    </div>
  );
}

function Arrow({ x1, y1, x2, y2, dashed }: { x1: number; y1: number; x2: number; y2: number; dashed?: boolean }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2 - 2} stroke="#9ba2ad" strokeWidth={1.6} strokeDasharray={dashed ? "5 4" : undefined} markerEnd="url(#arrow)" />;
}
