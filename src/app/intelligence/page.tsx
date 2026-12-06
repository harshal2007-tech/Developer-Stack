import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FeatureIcon } from "@/components/feature-icon";
import { PageHero } from "@/components/page-hero";
import { FEATURE_GROUPS, FEATURES, featuresIn } from "@/data/features";

export const metadata: Metadata = {
  title: "Intelligence tools",
  description:
    "Plan, evaluate and maintain a tech stack: stack architect, comparisons, compatibility, costs, licenses, health, migrations and more — all grounded in official sources.",
  alternates: { canonical: "/intelligence" },
};

const GROUP_ACCENTS = ["#ff5a1f", "#6ea8ff", "#ff5c8a", "#b18cff"];

export default function IntelligencePage() {
  return (
    <div>
      <PageHero
        eyebrow="Plan · Evaluate · Operate · Discover"
        title="Intelligence"
        accentWord="tools"
        intro="Everything you need to choose, combine and maintain a stack — grounded in the verified catalog and official documentation."
        accent="#ff5a1f"
        stats={[
          { label: "Tools", value: String(FEATURES.length) },
          { label: "Groups", value: String(FEATURE_GROUPS.length) },
          { label: "Sources", value: "Official docs" },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
        <div className="space-y-16">
          {FEATURE_GROUPS.map((g, index) => {
            const accent = GROUP_ACCENTS[index % GROUP_ACCENTS.length];
            return (
              <section key={g.id} aria-labelledby={`group-${g.id}`}>
                <div className="flex items-start gap-4">
                  <span
                    className="label flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border font-mono text-sm"
                    style={{ borderColor: `color-mix(in srgb, ${accent} 55%, var(--line))`, color: accent }}
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 id={`group-${g.id}`} className="display-title flex items-center gap-2.5 text-2xl text-text sm:text-3xl">
                      <span className="h-2 w-2 rounded-full" style={{ background: accent }} aria-hidden="true" />
                      {g.title}
                    </h2>
                    <p className="mt-1 text-muted">{g.blurb}</p>
                  </div>
                  <span className="label mt-2 hidden text-[0.625rem] text-muted sm:block">{featuresIn(g.id).length} tools</span>
                </div>

                <div className="rainbow-line mt-5 opacity-80" aria-hidden="true" />

                <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {featuresIn(g.id).map((f) => (
                    <li key={f.href}>
                      <Link
                        href={f.href}
                        className="panel group relative flex h-full flex-col gap-4 overflow-hidden p-6 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-md)]"
                        style={{ borderTopColor: accent, borderTopWidth: 2 }}
                      >
                        <span className="rainbow-line absolute inset-x-0 bottom-0 h-0.5 opacity-70" aria-hidden="true" />
                        <span
                          className="flex h-11 w-11 items-center justify-center rounded-lg border bg-surface-2 transition"
                          style={{ color: accent, borderColor: `color-mix(in srgb, ${accent} 35%, var(--line))` }}
                        >
                          <FeatureIcon name={f.icon} size={20} />
                        </span>
                        <span>
                          <span className="flex items-center justify-between gap-3">
                            <span className="font-display text-xl font-bold">{f.title}</span>
                            <ArrowUpRight
                              size={16}
                              aria-hidden="true"
                              className="shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-text"
                            />
                          </span>
                          <span className="mt-2 block text-[0.9375rem] leading-relaxed text-muted">{f.description}</span>
                        </span>
                        <span className="label mt-auto text-[0.625rem] text-muted transition group-hover:text-text">Open →</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
