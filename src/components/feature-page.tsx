import Link from "next/link";
import type { ReactNode } from "react";
import { FEATURES } from "@/data/features";
import { FeatureIcon } from "./feature-icon";
import { PageHero } from "./page-hero";

/** Header and container shared by the intelligence and discovery pages. */
export function FeaturePage({
  href,
  intro,
  children,
  wide = true,
  accent: accentOverride,
  stats,
  eyebrow = "Intelligence",
  crumbs,
}: {
  href: string;
  intro?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  /** Override the group accent for a specific page. */
  accent?: string;
  stats?: { label: string; value: string }[];
  /** Override the small label above the title. */
  eyebrow?: string;
  /** Override the breadcrumb trail (without the current page). */
  crumbs?: { href: string; label: string }[];
}) {
  const feature = FEATURES.find((f) => f.href === href);
  if (!feature) throw new Error(`Unknown feature ${href}`);
  const related = FEATURES.filter((f) => f.group === feature.group && f.href !== href).slice(0, 4);
  const accent = accentOverride ?? "#c2410c";
  const words = feature.title.split(" ");
  const accentWord = words.length > 1 ? words.pop() : undefined;
  const title = words.join(" ");

  return (
    <div>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        accentWord={accentWord}
        intro={intro ?? feature.description}
        accent={accent}
        icon={<FeatureIcon name={feature.icon} size={24} />}
        crumbs={
          crumbs ?? [
            { href: "/", label: "Home" },
            { href: "/intelligence", label: "Intelligence" },
          ]
        }
        stats={stats}
      />

      <div className={wide ? "mx-auto max-w-[1440px] px-4 py-10 sm:px-8 xl:px-12" : "mx-auto max-w-4xl px-4 py-10 sm:px-8"}>
        {children}
        {related.length ? (
          <aside className="mt-20 border-t border-line pt-8" aria-label="Related tools">
            <p className="label text-muted">Related tools</p>
            <ul className={wide ? "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" : "mt-4 grid gap-3 sm:grid-cols-2"}>
              {related.map((f) => (
                <li key={f.href}>
                  <Link
                    href={f.href}
                    className="panel group relative flex h-full items-start gap-3 overflow-hidden p-4 transition hover:-translate-y-0.5 hover:border-line-strong"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface-2 text-muted transition group-hover:text-terminal">
                      <FeatureIcon name={f.icon} size={16} />
                    </span>
                    <span>
                      <span className="block font-semibold group-hover:underline">{f.title}</span>
                      <span className="mt-1 block text-sm text-muted">{f.description}</span>
                    </span>
                    <span className="rainbow-line absolute inset-x-0 bottom-0 h-0.5 opacity-70" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
