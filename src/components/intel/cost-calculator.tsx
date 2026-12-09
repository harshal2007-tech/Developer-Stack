"use client";

import { ExternalLink, Info } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PRICING, PRICING_UNVERIFIED, planCost, pricingFor } from "@/data/pricing";
import type { SlimTool } from "@/lib/slim";
import { FREE_MODELS, PRICING_MODEL_LABEL, cn, displayHost, formatDay, outboundHref } from "@/lib/utils";
import { CopyButton } from "../copy-button";
import { ToolPicker } from "../tool-picker";
import { useToolsParam, type StackPreset } from "./compatibility-checker";
import type { CostSlice } from "./cost-breakdown-chart";

// Apache ECharts is only needed once a stack has a paid line, so the chart
// loads after the calculator instead of inflating the initial page bundle.
const CostBreakdownChart = dynamic(() => import("./cost-breakdown-chart").then((m) => m.CostBreakdownChart), {
  ssr: false,
  loading: () => <div className="mt-4 h-[188px] rounded-md bg-surface-2" aria-hidden="true" />,
});

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n % 1 ? 2 : 0 });
const round2 = (n: number) => Math.round(n * 100) / 100;
const MAX_SLICES = 6;

type Choice = { plan: number; units: number };

export function CostCalculator({ tools, presets }: { tools: SlimTool[]; presets: StackPreset[] }) {
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const known = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);
  const [selected, setSelected] = useToolsParam(known, 15);
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [volume, setVolume] = useState(5000);
  const [transactions, setTransactions] = useState(100);

  const choiceFor = (slug: string): Choice => {
    if (choices[slug]) return choices[slug];
    const kb = pricingFor(slug);
    // Default to the cheapest paid plan, since free plans cost nothing to model.
    const paid = kb?.plans.findIndex((p) => p.monthlyUsd !== null && p.monthlyUsd > 0) ?? -1;
    return { plan: paid >= 0 ? paid : 0, units: 1 };
  };
  const update = (slug: string, patch: Partial<Choice>) => setChoices((c) => ({ ...c, [slug]: { ...choiceFor(slug), ...patch } }));

  const lines = selected.map((slug) => {
    const tool = bySlug.get(slug)!;
    const kb = pricingFor(slug);
    if (!kb) {
      const unverified = PRICING_UNVERIFIED.find((u) => u.slug === slug);
      return { slug, tool, kb: null, cost: FREE_MODELS.has(tool.pricingModel) ? 0 : null, unverified, usage: false, custom: false };
    }
    const choice = choiceFor(slug);
    const plan = kb.plans[Math.min(choice.plan, kb.plans.length - 1)];
    let cost = planCost(plan, choice.units);
    if (kb.transactionFee && cost !== null) cost += (kb.transactionFee.percent / 100) * volume + kb.transactionFee.fixedUsd * transactions;
    return { slug, tool, kb, plan, choice, cost, unverified: undefined, usage: Boolean(plan.usageBased), custom: plan.monthlyUsd === null };
  });

  const total = lines.reduce((s, l) => s + (l.cost ?? 0), 0);
  const usageCount = lines.filter((l) => l.usage).length;
  const unknown = lines.filter((l) => l.cost === null);

  const paidLines = lines
    .flatMap((line) => (line.cost !== null && line.cost > 0 ? [{ line, cost: line.cost }] : []))
    .sort((a, b) => b.cost - a.cost);
  const slices: CostSlice[] = paidLines
    .slice(0, MAX_SLICES)
    .map(({ line, cost }) => ({ name: line.tool.name, value: round2(cost), color: line.tool.accent }));
  const otherCost = paidLines.slice(MAX_SLICES).reduce((sum, item) => sum + item.cost, 0);
  if (otherCost > 0) slices.push({ name: "Other tools", value: round2(otherCost), color: "#b7ab90" });

  const summary = [
    `Estimated monthly base cost: ${usd(total)}`,
    ...lines.map((l) => `- ${l.tool.name}: ${l.cost === null ? "not included" : usd(l.cost)}${l.kb && "plan" in l && l.plan ? ` (${l.plan.name})` : ""}${l.usage ? " + usage" : ""}`),
    "Prices from official pricing pages, checked 2026-12-05. Usage-based charges not included.",
  ].join("\n");

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-8">
        <ToolPicker tools={tools} value={selected} onChange={setSelected} max={15} label="Tools in your stack" />
        <p className="text-sm text-muted">
          Plan prices are available for {PRICING.length} paid services. Free, open-source tools count as $0 — hosting them yourself still costs infrastructure.
        </p>

        {lines.length === 0 ? <p className="panel p-8 text-center text-muted">Add tools or load a stack to estimate costs.</p> : null}

        <ul className="space-y-4">
          {lines.map((l) => (
            <li key={l.slug} className="panel p-5" data-testid="cost-line">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/tools/${l.slug}`} className="font-display text-lg font-bold hover:underline">
                    {l.tool.name}
                  </Link>
                  <p className="text-xs text-muted">{PRICING_MODEL_LABEL[l.tool.pricingModel]}</p>
                </div>
                <p className="text-right">
                  <span className="font-display text-2xl font-bold">{l.cost === null ? "—" : usd(l.cost)}</span>
                  <span className="block text-xs text-muted">{l.custom ? "custom quote" : l.cost === null ? "not included" : "per month"}</span>
                </p>
              </div>

              {l.kb && "plan" in l && l.plan && l.choice ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="text-sm">
                    <span className="label mb-1 block text-[0.625rem] text-muted">Plan</span>
                    <select value={l.choice.plan} onChange={(e) => update(l.slug, { plan: Number(e.target.value) })} className="field">
                      {l.kb.plans.map((p, i) => (
                        <option key={p.name} value={i}>
                          {p.name} — {p.monthlyUsd === null ? "custom" : `${usd(p.monthlyUsd)}${p.unit === "unit" ? ` per ${p.unitLabel}` : ""}`}
                        </option>
                      ))}
                    </select>
                  </label>
                  {l.plan.unit === "unit" || l.plan.includedUnits ? (
                    <label className="text-sm">
                      <span className="label mb-1 block text-[0.625rem] text-muted">Number of {l.plan.unitLabel ?? "units"}s</span>
                      <input
                        type="number"
                        min={1}
                        max={10000}
                        value={l.choice.units}
                        onChange={(e) => update(l.slug, { units: Math.max(1, Math.min(10000, Number(e.target.value) || 1)) })}
                        className="field"
                      />
                    </label>
                  ) : null}
                  {l.kb.transactionFee ? (
                    <>
                      <label className="text-sm">
                        <span className="label mb-1 block text-[0.625rem] text-muted">Monthly card volume (USD)</span>
                        <input type="number" min={0} value={volume} onChange={(e) => setVolume(Math.max(0, Number(e.target.value) || 0))} className="field" />
                      </label>
                      <label className="text-sm">
                        <span className="label mb-1 block text-[0.625rem] text-muted">Transactions per month</span>
                        <input type="number" min={0} value={transactions} onChange={(e) => setTransactions(Math.max(0, Number(e.target.value) || 0))} className="field" />
                      </label>
                      <p className="text-xs text-muted sm:col-span-2">Uses the published rate: {l.kb.transactionFee.label}.</p>
                    </>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {l.usage ? <span className="chip note-warn">+ usage charges</span> : null}
                {l.kb && "plan" in l && l.plan?.annual ? <span className="chip">Billed annually</span> : null}
                {l.kb?.confidence === "partial" ? <span className="chip note-warn">Some figures not shown by vendor</span> : null}
              </div>
              {l.kb && "plan" in l && l.plan?.note ? <p className="mt-2 text-sm text-muted">{l.plan.note}</p> : null}
              {l.kb?.caveat ? <p className="mt-1 text-sm text-muted">{l.kb.caveat}</p> : null}
              {l.kb ? (
                <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                  Source:
                  <a href={outboundHref(l.kb.sourceUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
                    {displayHost(l.kb.sourceUrl)} <ExternalLink size={11} aria-hidden="true" />
                  </a>
                  · checked {formatDay(Date.parse(l.kb.verifiedAt))}
                  {l.kb.freeLimits.length ? <span>· Free plan: {l.kb.freeLimits.slice(0, 2).join("; ")}</span> : null}
                </p>
              ) : l.unverified ? (
                <p className="mt-3 text-sm text-muted">{l.unverified.reason}</p>
              ) : l.cost === 0 ? (
                <p className="mt-3 text-sm text-muted">No paid plan is needed. Hosting, compute or support you add yourself is not included.</p>
              ) : (
                <p className="mt-3 text-sm text-muted">
                  Plan prices for {l.tool.name} aren&apos;t in the calculator yet.{" "}
                  <a href={outboundHref(l.tool.officialUrl)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    Check the official site ↗
                  </a>
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-lg border border-cta bg-cta p-6 text-cta-ink" aria-live="polite">
          <p className="label text-[0.625rem] opacity-80">Estimated monthly base cost</p>
          <p className="mt-2 font-display text-5xl font-bold" data-testid="cost-total">
            {usd(total)}
          </p>
          <p className="mt-2 text-sm opacity-90">{usd(total * 12)} per year at these plans</p>
          <ul className="mt-4 space-y-1 text-sm opacity-90">
            {usageCount ? <li>+ usage charges on {usageCount} {usageCount === 1 ? "service" : "services"}</li> : null}
            {unknown.length ? <li>{unknown.length} not included (custom or unpriced)</li> : null}
          </ul>
        </div>
        <CopyButton text={summary} label="Copy summary" className="w-full justify-center" />
        {lines.length ? (
          <div className="panel p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="label text-[0.625rem] text-muted">Where the money goes</p>
              <span className="label text-[0.625rem] text-muted">{lines.length} tools</span>
            </div>
            {slices.length ? (
              <CostBreakdownChart slices={slices} total={round2(total)} />
            ) : (
              <p className="mt-3 text-sm text-muted">All selected plans are free — hosting and usage charges may still apply.</p>
            )}
          </div>
        ) : null}
        <div className="panel p-5">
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
        <p className={cn("flex items-start gap-2 text-xs text-muted")}>
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          Base plan prices only, from each vendor&apos;s official page. Usage above included quotas, taxes and add-ons are not estimated — confirm on the
          vendor&apos;s site before you buy.
        </p>
      </aside>
    </div>
  );
}
