import Link from "next/link";
import type { ReactNode } from "react";
import { HeaderSquiggle } from "./decor";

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
        <p className="label inline-flex items-center gap-2 rounded-full border-2 border-line-strong bg-surface px-3 py-1.5 text-muted shadow-[2px_2px_0_var(--line)]">
          {icon ? <span className="text-primary">{icon}</span> : null}
          {eyebrow}
        </p>
        <h2 className="display-title mt-4 text-[2.2rem] text-text sm:text-[3rem]">
          {title}
          <span aria-hidden="true" className="text-primary">
            .
          </span>
        </h2>
        <HeaderSquiggle className="mt-2 h-2 w-24 -rotate-1 text-primary" />
        {children}
      </div>
      {href ? (
        <Link
          href={href}
          className="squish label group inline-flex items-center gap-2.5 rounded-full border-2 border-text bg-surface py-1.5 pl-4 pr-1.5 text-text shadow-[3px_3px_0_var(--primary)] hover:shadow-[5px_5px_0_var(--primary)]"
        >
          {linkLabel}
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-text text-[0.75rem] text-cta-ink transition group-hover:rotate-45"
          >
            ↗
          </span>
        </Link>
      ) : null}
    </div>
  );
}
