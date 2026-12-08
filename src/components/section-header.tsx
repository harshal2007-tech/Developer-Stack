import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHeader({
  icon,
  eyebrow,
  title,
  href,
  linkLabel = "See all",
  children,
}: {
  /** Small icon shown beside the eyebrow. */
  icon?: ReactNode;
  eyebrow: string;
  title: string;
  href?: string;
  linkLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <p className="label flex items-center gap-2 text-muted">
          <span className="h-3 w-0.5 bg-primary" aria-hidden="true" />
          {icon ? <span className="text-primary">{icon}</span> : null}
          {eyebrow}
        </p>
        <h2 className="display-title mt-3 text-[2rem] text-text sm:text-[2.6rem]">{title}</h2>
        {children}
      </div>
      {href ? (
        <Link
          href={href}
          className="group inline-flex items-center gap-1.5 border-b border-line pb-1 text-sm font-semibold text-text transition hover:border-primary hover:text-primary"
        >
          {linkLabel}
          <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      ) : null}
    </div>
  );
}
