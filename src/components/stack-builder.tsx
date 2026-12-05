"use client";

import { useConvexAuth, useMutation } from "convex/react";
import {
  ArrowUpRight,
  Bot,
  Briefcase,
  Check,
  Layers,
  LayoutDashboard,
  Repeat,
  Save,
  ShoppingCart,
  Smartphone,
  TriangleAlert,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "../../convex/_generated/api";
import type { StackRecipe } from "@/data/stacks";
import { FAMILY_LABEL, licensesIn } from "@/data/licenses";
import { NO_CONSTRAINTS, architect, type Constraints } from "@/lib/intel/architect";
import { analyzeCompatibility } from "@/lib/intel/compatibility";
import type { SlimTool } from "@/lib/slim";
import { PRICING_MODEL_LABEL, cn, licenseLabel, outboundHref } from "@/lib/utils";
import { ToolLogo } from "./tool-logo";

const STACK_ACCENTS = ["#3ecf8e", "#7cc4f5", "#f5b544", "#fb7185", "#a78bfa", "#22d3ee", "#34d399"];

const ICONS = {
  briefcase: Briefcase,
  layers: Layers,
  cart: ShoppingCart,
  bot: Bot,
  users: Users,
  smartphone: Smartphone,
  dashboard: LayoutDashboard,
};

function readConstraints(params: URLSearchParams): Constraints {
  const budget = params.get("budget");
  return {
    oss: params.get("oss") === "1",
    selfHost: params.get("self") === "1",
    budget: budget === "free-plan" || budget === "free-forever" ? budget : "any",
    beginner: params.get("beginner") === "1",
  };
}

export function StackBuilder({ stacks, tools }: { stacks: StackRecipe[]; tools: Record<string, SlimTool> }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const selectedId = params.get("type");
  const stack = stacks.find((s) => s.id === selectedId) ?? null;
  const constraints = readConstraints(params);
  const toolMap = useMemo(() => new Map(Object.entries(tools)), [tools]);

  function setParams(patch: Record<string, string | null>, scroll = false) {
    const q = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) q.delete(k);
      else q.set(k, v);
    }
    router.replace(`${pathname}?${q.toString()}`, { scroll: false });
    if (scroll) requestAnimationFrame(() => document.getElementById("stack-result")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const layers = useMemo(() => (stack ? architect(stack, toolMap, constraints) : []), [stack, toolMap, constraints]);
  const hasConstraints = JSON.stringify(constraints) !== JSON.stringify(NO_CONSTRAINTS);

  return (
    <div>
      <fieldset>
        <legend className="mb-4 flex items-center gap-2">
          <span className="label rounded border border-terminal/40 bg-terminal/10 px-2 py-0.5 text-[0.625rem] text-terminal">01</span>
          <span className="label text-muted">What are you building?</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup">
          {stacks.map((s, index) => {
            const Icon = ICONS[s.icon];
            const active = s.id === stack?.id;
            const accent = STACK_ACCENTS[index % STACK_ACCENTS.length];
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setParams({ type: s.id }, true)}
                className={cn("panel flex h-full flex-col items-start gap-3 p-5 text-left transition hover:-translate-y-0.5 hover:border-line-strong", active && "bg-surface-2")}
                style={{ borderTopColor: accent, borderTopWidth: 3, boxShadow: active ? `0 0 0 1px ${accent}` : undefined }}
                data-testid={`stack-option-${s.id}`}
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg border"
                  style={{ color: accent, borderColor: `${accent}44`, background: `${accent}12` }}
                >
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="font-display text-lg font-bold">{s.name}</span>
                <span className="text-sm leading-relaxed text-muted">{s.summary}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-10">
        <legend className="mb-4 flex items-center gap-2">
          <span className="label rounded border border-line bg-surface-2 px-2 py-0.5 text-[0.625rem] text-muted">02</span>
          <span className="label text-muted">Your requirements (optional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          <Toggle label="Prefer open source" on={constraints.oss} onClick={() => setParams({ oss: constraints.oss ? null : "1" })} />
          <Toggle label="Must be self-hostable" on={constraints.selfHost} onClick={() => setParams({ self: constraints.selfHost ? null : "1" })} />
          <Toggle label="Beginner friendly" on={constraints.beginner} onClick={() => setParams({ beginner: constraints.beginner ? null : "1" })} />
          <label className="flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm">
            Budget
            <select
              value={constraints.budget}
              onChange={(e) => setParams({ budget: e.target.value === "any" ? null : e.target.value })}
              className="bg-transparent font-semibold focus:outline-none"
              aria-label="Budget"
            >
              <option value="any">Any</option>
              <option value="free-plan">Has a free plan</option>
              <option value="free-forever">No paid plans</option>
            </select>
          </label>
        </div>
      </fieldset>

      <div id="stack-result" className="scroll-mt-24">
        {stack ? (
          <StackResult stack={stack} layers={layers} hasConstraints={hasConstraints} />
        ) : (
          <div className="panel mt-10 flex flex-col items-center gap-3 border-t-2 border-t-terminal p-10 text-center">
            <p className="font-display text-2xl font-bold">Pick what you&apos;re building</p>
            <p className="max-w-md text-muted">Choose an app type above and we&apos;ll lay out a tool for every layer, with reasons and alternatives.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn("flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm", on ? "border-cta bg-cta text-cta-ink" : "border-line hover:border-line-strong")}
    >
      {on ? <Check size={14} aria-hidden="true" /> : null}
      {label}
    </button>
  );
}

function StackResult({ stack, layers, hasConstraints }: { stack: StackRecipe; layers: ReturnType<typeof architect>; hasConstraints: boolean }) {
  const slugs = [...new Set(layers.map((l) => l.tool.slug))];
  const report = analyzeCompatibility(slugs);
  const documented = report.pairs.filter((p) => p.status === "documented");
  const unexplained = report.overlaps.filter((o) => !o.explained);
  const qs = `?tools=${slugs.join(",")}`;
  const uniqueTools = [...new Map(layers.map((l) => [l.tool.slug, l.tool])).values()];
  const flagged = uniqueTools.flatMap((tool) =>
    licensesIn(tool.license)
      .filter((i) => ["strong-copyleft", "network-copyleft", "source-available", "model"].includes(i.family))
      .map((i) => ({ tool: tool.name, family: FAMILY_LABEL[i.family], id: i.id })),
  );
  const swaps = layers.filter((l) => l.swapped).length;

  return (
    <section className="mt-14" aria-live="polite" aria-labelledby="stack-title">
      <p className="label flex items-center gap-2 text-muted">
        <span className="rounded border border-terminal/40 bg-terminal/10 px-2 py-0.5 text-[0.625rem] text-terminal">03</span>
        Your recommended stack
      </p>
      <h2 id="stack-title" className="mt-2 font-display text-3xl font-bold sm:text-4xl">
        {stack.name}
      </h2>
      {hasConstraints ? (
        <p className="mt-2 text-muted">
          {swaps ? `${swaps} ${swaps === 1 ? "layer was" : "layers were"} adapted to your requirements.` : "Every recommended tool already meets your requirements."}
        </p>
      ) : null}

      <ol className="mt-8 space-y-4">
        {layers.map((layer, i) => (
          <li
            key={layer.role}
            className="panel grid gap-5 border-l-[3px] p-5 md:grid-cols-[180px_1fr_auto] md:items-center"
            style={{ borderLeftColor: layer.tool.accent, borderTopColor: layer.tool.accent, borderTopWidth: 1, ["--accent" as string]: layer.tool.accent }}
            data-testid="stack-layer"
          >
            <div>
              <p className="label text-muted">
                {String(i + 1).padStart(2, "0")} · {layer.role}
              </p>
              {layer.swapped ? (
                <p className="label mt-1 flex items-center gap-1 text-[0.625rem] text-ok">
                  <Repeat size={11} aria-hidden="true" /> Adapted
                </p>
              ) : null}
            </div>
            <div className="flex items-start gap-4">
              <ToolLogo name={layer.tool.name} logoUrl={layer.tool.logoUrl} accent={layer.tool.accent} />
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Link href={`/tools/${layer.tool.slug}`} className="accent-text font-display text-xl font-bold hover:underline">
                    {layer.tool.name}
                  </Link>
                  <span className="label rounded border border-line px-1.5 py-0.5 text-[0.625rem] text-muted">{PRICING_MODEL_LABEL[layer.tool.pricingModel]}</span>
                  <span className="label rounded border border-line px-1.5 py-0.5 text-[0.625rem] text-muted">
                    {layer.tool.license ?? licenseLabel(layer.tool.licenseType, layer.tool.kind)}
                  </span>
                </p>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">{layer.why}</p>
                {layer.fixedNote ? <p className="mt-1.5 text-sm text-muted">{layer.fixedNote}</p> : null}
                {layer.unmet.length ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-warn">
                    <TriangleAlert size={13} aria-hidden="true" /> No catalog option for this layer is {layer.unmet.join(" and ")}.
                  </p>
                ) : null}
                {layer.alternatives.length ? (
                  <p className="mt-2 text-sm text-muted">
                    <span className="label text-[0.625rem]">Alternatives: </span>
                    {layer.alternatives.map((alt, j, arr) => (
                      <span key={alt.slug}>
                        <Link href={`/tools/${alt.slug}`} className="text-text underline-offset-2 hover:underline">
                          {alt.name}
                        </Link>
                        {j < arr.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </p>
                ) : null}
              </div>
            </div>
            <a
              href={outboundHref(layer.tool.officialUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost h-10 px-3 text-[0.6875rem]"
              aria-label={`Visit ${layer.tool.name} (opens in a new tab)`}
            >
              Visit <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border note-warn p-5 text-text">
          <p className="label flex items-center gap-2">
            <TriangleAlert size={14} aria-hidden="true" /> Compatibility notes
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>
              {documented.length} officially documented {documented.length === 1 ? "integration" : "integrations"} between these tools
              {unexplained.length ? `; ${unexplained.length} overlapping ${unexplained.length === 1 ? "role" : "roles"} to review` : ""}.{" "}
              <Link href={`/compare?mode=compatibility${qs}`} className="font-semibold underline underline-offset-2">
                See the evidence
              </Link>
            </li>
            {hasConstraints ? null : stack.notes.map((note) => <li key={note}>{note}</li>)}
            <li>These are starting points, not guarantees — check each tool&apos;s docs for integration details and current pricing before committing.</li>
          </ul>
        </div>
        <div className="panel p-5">
          <p className="label text-[0.625rem] text-muted">Licenses to review</p>
          {flagged.length ? (
            <ul className="mt-3 space-y-1.5 text-sm">
              {flagged.map((f) => (
                <li key={`${f.tool}-${f.id}`}>
                  <strong>{f.tool}</strong> — {f.id} <span className="text-muted">({f.family})</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">No copyleft, source-available or model licenses in this stack.</p>
          )}
          <Link href={`/licenses${qs}`} className="label mt-3 inline-block text-[0.625rem] text-muted hover:text-text">
            Full license check →
          </Link>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link href={`/blueprint${qs}`} className="btn btn-primary">
          Generate blueprint
        </Link>
        <Link href={`/cost${qs}`} className="btn btn-ghost">
          Estimate costs
        </Link>
        <Link href={`/visualize${qs}`} className="btn btn-ghost">
          Architecture diagram
        </Link>
        <Link href={`/health${qs}`} className="btn btn-ghost">
          Check health
        </Link>
        <SaveStack name={stack.name} layers={layers.map((l) => ({ role: l.role, toolSlug: l.tool.slug }))} tier={stack.id} />
      </div>
    </section>
  );
}

function SaveStack({ name, layers, tier }: { name: string; layers: { role: string; toolSlug: string }[]; tier: string }) {
  const { isAuthenticated } = useConvexAuth();
  const save = useMutation(api.collections.saveStack);
  const pathname = usePathname();
  const params = useSearchParams();
  const [status, setStatus] = useState<string | null>(null);
  if (!isAuthenticated) {
    const next = `${pathname}?${params.toString()}`;
    return (
      <Link href={`/signin?next=${encodeURIComponent(next)}`} className="btn btn-ghost">
        <Save size={15} aria-hidden="true" /> Sign in to save
      </Link>
    );
  }
  return (
    <span className="flex items-center gap-3">
      <button
        type="button"
        className="btn btn-ghost"
        onClick={async () => {
          try {
            await save({ name, layers, tier });
            setStatus("Saved");
          } catch (err) {
            setStatus((err as { data?: { message?: string } }).data?.message ?? "Could not save the stack.");
          }
        }}
      >
        <Save size={15} aria-hidden="true" /> Save stack
      </button>
      <span role="status" aria-live="polite" className="text-sm text-muted">
        {status === "Saved" ? (
          <>
            Saved —{" "}
            <Link href="/collections" className="underline underline-offset-2">
              view your stacks
            </Link>
          </>
        ) : (
          status
        )}
      </span>
    </span>
  );
}
