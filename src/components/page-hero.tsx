import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HeaderSquiggle, Starburst } from "./decor";
import { Box3D } from "./box-3d";

export type Crumb = { href: string; label: string };

/**
 * Editorial page header used across the app. Each page keeps one accent
 * (category, feature group or product area), a short solid accent rule and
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
      className={cn("hero-accent-wash relative overflow-hidden border-b-2 border-line", className)}
      style={{ ["--accent" as string]: accent } as CSSProperties}
    >
      <Starburst
        size={92}
        className="pointer-events-none absolute -right-3 top-6 rotate-12 text-[var(--accent)] opacity-20 sm:right-10 sm:top-10"
      />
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
            <span className="accent-tile h-14 w-14 shrink-0 rounded-md shadow-[3px_3px_0_color-mix(in_srgb,var(--accent)_35%,transparent)]" aria-hidden="true">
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
            <Box3D className="mt-2 block w-full p-0">
              <h1 className="display-title text-[2.6rem] text-text sm:text-6xl">
                {title}
                {accentWord ? (
                  <>
                    {" "}
                    <span className="serif-accent accent-text">{accentWord}</span>
                  </>
                ) : null}
              </h1>
            </Box3D>
            <div className="mt-4 flex items-center gap-3" aria-hidden="true">
              <span className="category-rule block h-1.5 w-24 -rotate-1" />
              <HeaderSquiggle className="h-2 w-16 text-[var(--accent)]" />
            </div>
            {intro ? <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{intro}</p> : null}
          </div>
        </div>

        {stats.length ? (
          <dl className="mt-7 flex flex-wrap gap-2.5">
            {stats.map((s) => (
              <div key={s.label} className="squish flex items-baseline gap-2 rounded-md border-2 border-line bg-surface px-4 py-2 shadow-[3px_3px_0_var(--line)]">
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
