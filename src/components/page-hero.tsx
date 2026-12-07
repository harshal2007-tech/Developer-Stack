import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Crumb = { href: string; label: string };

/**
 * Editorial page header used across the app. Each page keeps one accent
 * (category, feature group or product area), a short rainbow rule and
 * oversized display type so the system reads as one publication.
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
      className={cn("relative overflow-hidden border-b border-line", className)}
      style={{ ["--accent" as string]: accent } as CSSProperties}
    >
      <div className="rainbow-line absolute inset-x-0 top-0 opacity-80" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1440px] px-4 pb-11 pt-10 sm:px-8 xl:px-12">
        {crumbs.length ? (
          <nav aria-label="Breadcrumb" className="label flex flex-wrap items-center gap-1.5 text-muted">
            {crumbs.map((c, i) => (
              <span key={c.href} className="flex items-center gap-1.5">
                {i > 0 ? <span aria-hidden="true" className="text-line-strong">/</span> : null}
                <Link href={c.href} className="hover:text-text">
                  {c.label}
                </Link>
              </span>
            ))}
            <span aria-hidden="true" className="text-line-strong">/</span>
            <span className="text-text">
              {title}
              {accentWord ? ` ${accentWord}` : ""}
            </span>
          </nav>
        ) : null}

        <div className={cn("flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6", crumbs.length ? "mt-7" : "mt-2")}>
          {icon ? (
            <span className="accent-tile h-14 w-14 shrink-0 rounded-lg" aria-hidden="true">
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
            <h1 className="display-title mt-2 text-[2.6rem] text-text sm:text-6xl">
              {title}
              {accentWord ? (
                <>
                  {" "}
                  <span className="accent-text">{accentWord}</span>
                </>
              ) : null}
            </h1>
            <span className="rainbow-line-short mt-5 block" aria-hidden="true" />
            {intro ? <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{intro}</p> : null}
          </div>
        </div>

        {stats.length ? (
          <dl className="mt-7 flex flex-wrap gap-2.5">
            {stats.map((s) => (
              <div key={s.label} className="flex items-baseline gap-2 rounded-md border border-line bg-surface px-3.5 py-2">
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
