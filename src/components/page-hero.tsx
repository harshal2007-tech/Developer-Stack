import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Crumb = { href: string; label: string };

/**
 * Page header used across the app. Each page keeps one accent (category,
 * feature group or product area), a short solid rule and display type so the
 * system reads as one publication.
 */
export function PageHero({
  eyebrow,
  title,
  accentWord,
  intro,
  accent = "#c2410c",
  icon,
  crumbs = [],
  stats = [],
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  /** Trailing word rendered in the page accent, e.g. "Explorer". */
  accentWord?: string;
  intro?: ReactNode;
  accent?: string;
  icon?: ReactNode;
  crumbs?: Crumb[];
  stats?: { label: string; value: string }[];
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("hero-accent-wash relative overflow-hidden border-b border-line", className)}
      style={{ ["--accent" as string]: accent } as CSSProperties}
    >
      <div className="relative mx-auto max-w-[1440px] px-4 pb-11 pt-9 sm:px-8 sm:pt-11 xl:px-12">
        {crumbs.length ? (
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
            {crumbs.map((c, i) => (
              <span key={c.href} className="flex items-center gap-1.5">
                {i > 0 ? <span aria-hidden="true">/</span> : null}
                <Link href={c.href} className="hover:text-text">
                  {c.label}
                </Link>
              </span>
            ))}
            <span aria-hidden="true">/</span>
            <span className="text-text">
              {title}
              {accentWord ? ` ${accentWord}` : ""}
            </span>
          </nav>
        ) : null}

        <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5", crumbs.length ? "mt-7" : "mt-1")}>
          {icon ? (
            <span className="accent-tile h-12 w-12 shrink-0 rounded-xl" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          <div className="min-w-0">
            {eyebrow ? (
              <p className="label flex items-center gap-2 accent-text">
                <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                {eyebrow}
              </p>
            ) : null}
            <h1 className="display-title mt-2 text-[2.5rem] text-text sm:text-[3.6rem]">
              {title}
              {accentWord ? (
                <>
                  {" "}
                  <span className="accent-text">{accentWord}</span>
                </>
              ) : null}
            </h1>
            <span className="category-rule mt-4 block h-[3px] w-16 rounded-full" aria-hidden="true" />
            {intro ? <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">{intro}</p> : null}
          </div>
        </div>

        {stats.length ? (
          <dl className="mt-7 flex flex-wrap gap-2.5">
            {stats.map((s) => (
              <div key={s.label} className="flex items-baseline gap-2 rounded-lg border border-line bg-surface px-3.5 py-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: accent }} aria-hidden="true" />
                <dt className="label text-[0.625rem] text-muted">{s.label}</dt>
                <dd className="font-display text-base font-bold text-text">{s.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
