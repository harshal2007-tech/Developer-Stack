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
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="label text-terminal">
          {index ? `[ ${index} ] ` : ""}
          {eyebrow}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-text sm:text-[2.6rem]">{title}</h2>
        {children}
      </div>
      {href ? (
        <Link href={href} className="label text-text hover:text-terminal">
          {linkLabel} →
        </Link>
      ) : null}
    </div>
  );
}
