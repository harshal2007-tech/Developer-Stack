import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FeatureIcon } from "@/components/feature-icon";
import { PageHero } from "@/components/page-hero";
import { FEATURE_GROUPS, FEATURE_GROUP_ACCENT, FEATURES, featuresIn } from "@/data/features";

export const metadata: Metadata = {
  title: "Intelligence tools",
  description:
    "Plan, evaluate and maintain a tech stack: stack architect, comparisons, compatibility, costs, licenses, health, migrations and more — all grounded in official sources.",
  alternates: { canonical: "/intelligence" },
};

export default function IntelligencePage() {
  return (
    <div>
      <PageHero
        eyebrow="Plan · Evaluate · Operate · Discover"
        title="Intelligence"
        accentWord="tools"
        intro="Everything you need to choose, combine and maintain a stack — grounded in the verified catalog and official documentation."
        accent="#7cc4f5"
        stats={[
          { label: "Tools", value: String(FEATURES.length) },
          { label: "Groups", value: String(FEATURE_GROUPS.length) },
          { label: "Sources", value: "Official docs" },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
        <div className="space-y-16">
          {FEATURE_GROUPS.map((g, index) => {
            const accent = FEATURE_GROUP_ACCENT[g.id];
            return (
              <section key={g.id} aria-labelledby={`group-${g.id}`} style={{ ["--accent" as string]: accent }}>
                <div className="flex items-start gap-4">
                  <span
                    className="accent-text flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border font-mono text-sm font-bold"
                    style={{ borderColor: `${accent}55`, background: `${accent}12` }}
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 id={`group-${g.id}`} className="font-display text-2xl font-bold sm:text-3xl">
                      {g.title}
                    </h2>
                    <p className="mt-1 text-muted">{g.blurb}</p>
                  </div>
                  <span className="label accent-text mt-2 hidden text-[0.625rem] sm:block">{featuresIn(g.id).length} tools</span>
                </div>

                <div className="mt-5 h-px w-full" style={{ background: `linear-gradient(90deg, ${accent}66, transparent 70%)` }} aria-hidden="true" />

                <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {featuresIn(g.id).map((f) => (
                    <li key={f.href}>
                      <Link
                        href={f.href}
                        className="panel group flex h-full flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
                        style={{ borderTopColor: accent, borderTopWidth: 2 }}
                      >
                        <span
                          className="accent-text flex h-11 w-11 items-center justify-center rounded-lg border"
                          style={{ borderColor: `${accent}44`, background: `${accent}12` }}
                        >
                          <FeatureIcon name={f.icon} size={20} />
                        </span>
                        <span>
                          <span className="flex items-center justify-between gap-3">
                            <span className="font-display text-xl font-bold">{f.title}</span>
                            <ArrowUpRight
                              size={16}
                              aria-hidden="true"
                              className="accent-text shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                          </span>
                          <span className="mt-2 block text-[0.9375rem] leading-relaxed text-muted">{f.description}</span>
                        </span>
                        <span className="label accent-text mt-auto text-[0.625rem]">Open →</span>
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
