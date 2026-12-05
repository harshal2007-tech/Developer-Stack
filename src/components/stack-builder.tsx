"use client";

import { Bot, Briefcase, Layers, LayoutDashboard, ShoppingCart, Smartphone, TriangleAlert, Users, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { StackRecipe } from "@/data/stacks";
import type { ToolCardData } from "@/lib/catalog";
import { PRICING_MODEL_LABEL, cn, licenseLabel, outboundHref } from "@/lib/utils";
import type { CategoryMeta } from "./tool-card";
import { ToolLogo } from "./tool-logo";

const ICONS = {
  briefcase: Briefcase,
  layers: Layers,
  cart: ShoppingCart,
  bot: Bot,
  users: Users,
  smartphone: Smartphone,
  dashboard: LayoutDashboard,
};

export function StackBuilder({
  stacks,
  tools,
  categories,
}: {
  stacks: StackRecipe[];
  tools: Record<string, ToolCardData>;
  categories: CategoryMeta;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const selectedId = params.get("type");
  const stack = stacks.find((s) => s.id === selectedId) ?? null;

  function select(id: string) {
    router.replace(`${pathname}?type=${id}`, { scroll: false });
    requestAnimationFrame(() => document.getElementById("stack-result")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div>
      <fieldset>
        <legend className="label mb-4 text-muted">Step 1 — What are you building?</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup">
          {stacks.map((s) => {
            const Icon = ICONS[s.icon];
            const active = s.id === stack?.id;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => select(s.id)}
                className={cn(
                  "panel flex h-full flex-col items-start gap-3 p-5 text-left transition hover:border-muted",
                  active && "border-terminal ring-1 ring-terminal",
                )}
                data-testid={`stack-option-${s.id}`}
              >
                <Icon size={22} className={active ? "text-terminal" : "text-muted"} aria-hidden="true" />
                <span className="font-display text-lg font-bold">{s.name}</span>
                <span className="text-sm leading-relaxed text-muted">{s.summary}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div id="stack-result" className="scroll-mt-24">
        {stack ? (
          <section className="mt-14" aria-live="polite" aria-labelledby="stack-title">
            <p className="label text-terminal">Step 2 — Your recommended stack</p>
            <h2 id="stack-title" className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              {stack.name}
            </h2>
            <ol className="mt-8 space-y-4">
              {stack.layers.map((layer, i) => {
                const tool = tools[layer.tool];
                if (!tool) return null;
                const accent = categories[tool.categories[0]]?.accent ?? "#8B6CFF";
                return (
                  <li key={layer.role} className="panel grid gap-5 p-5 md:grid-cols-[180px_1fr_auto] md:items-center" data-testid="stack-layer">
                    <div>
                      <p className="label text-muted">
                        {String(i + 1).padStart(2, "0")} · {layer.role}
                      </p>
                    </div>
                    <div className="flex items-start gap-4">
                      <ToolLogo name={tool.name} logoUrl={tool.logoUrl} accent={accent} />
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <Link href={`/tools/${tool.slug}`} className="font-display text-xl font-bold hover:underline">
                            {tool.name}
                          </Link>
                          <span className="label rounded border border-line px-1.5 py-0.5 text-[0.625rem] text-muted">
                            {PRICING_MODEL_LABEL[tool.pricingModel]}
                          </span>
                          <span className="label rounded border border-line px-1.5 py-0.5 text-[0.625rem] text-muted">
                            {tool.license ?? licenseLabel(tool.licenseType, tool.kind)}
                          </span>
                        </p>
                        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">{layer.why}</p>
                        {layer.alternatives.length ? (
                          <p className="mt-2 text-sm text-muted">
                            <span className="label text-[0.625rem]">Alternatives: </span>
                            {layer.alternatives
                              .map((slug) => tools[slug])
                              .filter(Boolean)
                              .map((alt, j, arr) => (
                                <span key={alt!.slug}>
                                  <Link href={`/tools/${alt!.slug}`} className="text-text underline-offset-2 hover:underline">
                                    {alt!.name}
                                  </Link>
                                  {j < arr.length - 1 ? ", " : ""}
                                </span>
                              ))}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <a
                      href={outboundHref(tool.officialUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost h-10 px-3 text-[0.6875rem]"
                      aria-label={`Visit ${tool.name} (opens in a new tab)`}
                    >
                      Visit <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ol>

            <div className="mt-8 rounded-md border border-amber/40 bg-amber/5 p-5">
              <p className="label flex items-center gap-2 text-amber">
                <TriangleAlert size={14} aria-hidden="true" /> Compatibility notes
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
                {stack.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
                <li>These are starting points, not guarantees — check each tool&apos;s docs for integration details and current pricing before committing.</li>
              </ul>
            </div>
          </section>
        ) : (
          <p className="panel mt-10 p-8 text-center text-muted">Choose an application type above to see a recommended stack.</p>
        )}
      </div>
    </div>
  );
}
