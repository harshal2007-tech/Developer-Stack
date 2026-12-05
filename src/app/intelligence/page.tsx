import type { Metadata } from "next";
import Link from "next/link";
import { FeatureIcon } from "@/components/feature-icon";
import { FEATURE_GROUPS, featuresIn } from "@/data/features";

export const metadata: Metadata = {
  title: "Intelligence tools",
  description:
    "Plan, evaluate and maintain a tech stack: stack architect, comparisons, compatibility, costs, licenses, health, migrations and more — all grounded in official sources.",
  alternates: { canonical: "/intelligence" },
};

export default function IntelligencePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
      <p className="label text-muted">
        <Link href="/" className="hover:text-text">Home</Link> / Intelligence
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">Intelligence tools</h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">
        Twenty tools for choosing, combining and maintaining your stack. They work from the verified catalog and from official documentation: when
        something can&apos;t be verified, they say so instead of guessing.
      </p>
      <div className="mt-12 space-y-14">
        {FEATURE_GROUPS.map((g) => (
          <section key={g.id} aria-labelledby={`group-${g.id}`}>
            <h2 id={`group-${g.id}`} className="font-display text-2xl font-bold">
              {g.title}
            </h2>
            <p className="mt-1 text-muted">{g.blurb}</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {featuresIn(g.id).map((f) => (
                <li key={f.href}>
                  <Link href={f.href} className="panel group flex h-full flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-md)]">
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface-2">
                      <FeatureIcon name={f.icon} size={20} />
                    </span>
                    <span>
                      <span className="block font-display text-xl font-bold">{f.title}</span>
                      <span className="mt-2 block text-[0.9375rem] leading-relaxed text-muted">{f.description}</span>
                    </span>
                    <span className="label mt-auto text-[0.625rem] text-muted group-hover:text-text">Open →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
