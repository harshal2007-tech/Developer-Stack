import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Crumb = { href: string; label: string };

/**
 * Colourful page header used across the app. Each page gets one accent
 * (category, feature group or product area) so the UI stays recognisable
 * without turning every surface into a rainbow.
 */
export function PageHero({
  eyebrow,
  title,
  accentWord,
  intro,
  accent = "#3ecf8e",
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
    <section className={cn("relative overflow-hidden border-b border-line", className)} style={{ ["--accent" as string]: accent } as CSSProperties}>
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ background: `linear-gradient(90deg, ${accent}, ${accent}55 45%, transparent 85%)` }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full opacity-[0.12] blur-3xl" style={{ background: accent }} aria-hidden="true" />
      <div className="pointer-events-none absolute -left-28 bottom-0 h-60 w-60 rounded-full opacity-[0.07] blur-3xl" style={{ background: accent }} aria-hidden="true" />
      <div className="relative mx-auto max-w-[1440px] px-4 pb-11 pt-10 sm:px-8 xl:px-12">
        {crumbs.length ? (
          <nav aria-label="Breadcrumb" className="label flex flex-wrap items-center gap-1.5 text-muted">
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

        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
          {icon ? (
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border"
              style={{ color: accent, borderColor: `${accent}55`, background: `${accent}14` }}
              aria-hidden="true"
            >
              {icon}
            </span>
          ) : null}
          <div className="min-w-0">
            {eyebrow ? (
              <p className="label" style={{ color: accent }}>
                {eyebrow}
              </p>
            ) : null}
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-6xl">
              {title}
              {accentWord ? (
                <>
                  {" "}
                  <span style={{ color: accent }}>{accentWord}</span>
                </>
              ) : null}
            </h1>
            {intro ? <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{intro}</p> : null}
          </div>
        </div>

        {stats.length ? (
          <dl className="mt-7 flex flex-wrap gap-2.5">
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex items-baseline gap-2 rounded-full border px-3.5 py-1.5"
                style={{ borderColor: `${accent}44`, background: `${accent}0d` }}
              >
                <dt className="label text-[0.625rem] text-muted">{s.label}</dt>
                <dd className="font-display text-sm font-bold" style={{ color: accent }}>
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
