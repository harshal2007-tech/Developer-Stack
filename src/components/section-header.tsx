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
  /** Small icon that replaces the old section number. */
  icon?: ReactNode;
  eyebrow: string;
  title: string;
  href?: string;
  linkLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
      <div className="min-w-0">
        <p className="label flex items-center gap-2.5 text-muted">
          {icon ? <span className="text-primary">{icon}</span> : null}
          <span className="h-px w-6 bg-line-strong" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="display-title mt-3 text-[2.1rem] text-text sm:text-[2.85rem]">{title}</h2>
        <span className="mt-4 block h-1 w-24 bg-primary" aria-hidden="true" />
        {children}
      </div>
      {href ? (
        <Link
          href={href}
          className="label group inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-text transition hover:border-primary hover:text-primary"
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
