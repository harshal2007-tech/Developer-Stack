import Link from "next/link";
import type { ReactNode } from "react";
import { FEATURES } from "@/data/features";
import { FeatureIcon } from "./feature-icon";

/** Header and container shared by the intelligence and discovery pages. */
export function FeaturePage({ href, intro, children, wide = true }: { href: string; intro?: ReactNode; children: ReactNode; wide?: boolean }) {
  const feature = FEATURES.find((f) => f.href === href);
  if (!feature) throw new Error(`Unknown feature ${href}`);
  const related = FEATURES.filter((f) => f.group === feature.group && f.href !== href).slice(0, 4);
  return (
    <div className={wide ? "mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12" : "mx-auto max-w-4xl px-4 py-12 sm:px-8"}>
      <nav aria-label="Breadcrumb" className="label text-muted">
        <Link href="/" className="hover:text-text">Home</Link> /{" "}
        <Link href="/intelligence" className="hover:text-text">Intelligence</Link> / {feature.title}
      </nav>
      <div className="mt-4 flex items-start gap-4">
        <span className="mt-1 hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 sm:flex">
          <FeatureIcon name={feature.icon} size={22} />
        </span>
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{feature.title}</h1>
          <p className="mt-3 max-w-3xl text-lg text-muted">{intro ?? feature.description}</p>
        </div>
      </div>
      <div className="mt-10">{children}</div>
      {related.length ? (
        <aside className="mt-20 border-t border-line pt-8" aria-label="Related tools">
          <p className="label text-muted">Related</p>
          <ul className={wide ? "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" : "mt-4 grid gap-3 sm:grid-cols-2"}>
            {related.map((f) => (
              <li key={f.href}>
                <Link href={f.href} className="panel flex h-full items-start gap-3 p-4 transition hover:border-line-strong">
                  <FeatureIcon name={f.icon} size={18} className="mt-0.5 shrink-0 text-muted" />
                  <span>
                    <span className="block font-semibold">{f.title}</span>
                    <span className="mt-1 block text-sm text-muted">{f.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </div>
  );
}
