"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CAPABILITIES, advise, type Answers } from "@/data/build-vs-buy";
import type { SlimTool } from "@/lib/slim";
import { PRICING_MODEL_LABEL, cn, outboundHref } from "@/lib/utils";

const QUESTIONS: { key: keyof Answers; label: string; help: string }[] = [
  { key: "differentiator", label: "It's a core differentiator", help: "Customers choose you because of how this works." },
  { key: "dataControl", label: "Data must stay on our infrastructure", help: "Compliance, residency or customer contracts require it." },
  { key: "expertise", label: "We have deep expertise in it", help: "Someone on the team has built and run this before." },
  { key: "timePressure", label: "We need it within weeks", help: "Speed to market matters more than control right now." },
  { key: "minimizeSpend", label: "We must minimize subscriptions", help: "Fixed monthly fees are hard to justify yet." },
];

const VERDICT_LABEL = { buy: "Buy a managed service", "self-host": "Self-host open source", build: "Build it yourself" };

export function BuildVsBuy({ tools }: { tools: Record<string, SlimTool> }) {
  const [capId, setCapId] = useState(CAPABILITIES[0].id);
  const [answers, setAnswers] = useState<Answers>({ differentiator: false, dataControl: false, expertise: false, timePressure: false, minimizeSpend: false });
  const cap = CAPABILITIES.find((c) => c.id === capId)!;
  const verdict = advise(cap, answers);
  const list = (slugs: string[]) => slugs.map((s) => tools[s]).filter((t) => t !== undefined);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="space-y-8">
        <fieldset>
          <legend className="label mb-3 text-muted">1 — What capability?</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {CAPABILITIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === capId}
                onClick={() => setCapId(c.id)}
                className={cn("rounded-lg border p-3 text-left", c.id === capId ? "border-cta ring-1 ring-cta" : "border-line hover:border-line-strong")}
              >
                <span className="block font-semibold">{c.name}</span>
                <span className="block text-xs text-muted">{c.summary}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label mb-3 text-muted">2 — Which of these are true?</legend>
          <div className="space-y-2">
            {QUESTIONS.map((q) => (
              <label key={q.key} className="flex cursor-pointer items-start gap-3 rounded-lg border border-line p-3 hover:border-line-strong">
                <input
                  type="checkbox"
                  checked={answers[q.key]}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.key]: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--cta)]"
                />
                <span>
                  <span className="block font-semibold">{q.label}</span>
                  <span className="block text-sm text-muted">{q.help}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="space-y-6" aria-live="polite">
        <div className="rounded-lg border border-cta bg-cta p-6 text-cta-ink">
          <p className="label text-[0.625rem] opacity-80">Recommendation for {cap.name.toLowerCase()}</p>
          <p className="mt-2 font-display text-3xl font-bold" data-testid="bvb-verdict">
            {VERDICT_LABEL[verdict.pick]}
          </p>
          <ul className="mt-4 space-y-1.5 text-sm opacity-90">
            {verdict.reasons.map((r) => (
              <li key={r.factor}>
                <strong>{r.factor}:</strong> {r.effect}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Options title="Buy (managed)" tools={list(cap.buy)} empty="No managed option in the catalog yet." highlight={verdict.pick === "buy"} />
          <Options title="Self-host (open source)" tools={list(cap.selfHost)} empty="No self-hosted option in the catalog." highlight={verdict.pick === "self-host"} />
        </div>

        <div className={cn("panel p-5", verdict.pick === "build" && "ring-1 ring-cta")}>
          <p className="font-semibold">If you build it, you own:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            {cap.buildScope.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <a href={outboundHref(cap.guide.url)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm underline underline-offset-2">
            {cap.guide.label} <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
        <p className="text-xs text-muted">A rule of thumb, not a substitute for your own judgment. Compare running costs in the Cost Calculator and licenses in License Awareness.</p>
      </div>
    </div>
  );
}

function Options({ title, tools, empty, highlight }: { title: string; tools: SlimTool[]; empty: string; highlight: boolean }) {
  return (
    <div className={cn("panel p-5", highlight && "ring-1 ring-cta")}>
      <p className="font-semibold">{title}</p>
      {tools.length ? (
        <ul className="mt-2 space-y-1.5 text-sm">
          {tools.map((t) => (
            <li key={t.slug} className="flex justify-between gap-2">
              <Link href={`/tools/${t.slug}`} className="underline-offset-2 hover:underline">
                {t.name}
              </Link>
              <span className="text-xs text-muted">{PRICING_MODEL_LABEL[t.pricingModel]}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">{empty}</p>
      )}
    </div>
  );
}
