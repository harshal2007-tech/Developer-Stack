import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHeader({
  index,
  eyebrow,
  title,
  href,
  linkLabel = "See all",
  children,
}: {
  index?: string;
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
          {index ? <span className="text-primary">{index}</span> : null}
          <span className="h-px w-6 bg-line-strong" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="display-title mt-3 text-[2.1rem] text-text sm:text-[2.85rem]">{title}</h2>
        <span className="rainbow-line-short mt-4 block" aria-hidden="true" />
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
