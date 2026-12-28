import Link from "next/link";
import type { ReactNode } from "react";

export type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/contact", label: "Contact" },
];

/**
 * Shared shell for the public legal and policy pages. Keeps headings,
 * contents navigation and readable prose consistent across documents.
 */
export function LegalPage({
  eyebrow,
  title,
  summary,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-8 sm:py-20">
      <header className="max-w-3xl">
        <p className="label text-terminal">{eyebrow}</p>
        <h1 className="display-title mt-3 break-words text-[2.4rem] leading-[0.95] sm:text-6xl">{title}</h1>
        <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{summary}</p>
        <p className="label mt-5 text-[0.625rem] text-muted">
          Last updated: {updated} &middot; Effective: {updated}
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
          <p className="label text-[0.625rem] text-muted">On this page</p>
          <ol className="mt-3 space-y-1.5 border-l-2 border-line pl-3">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="text-sm leading-snug text-muted underline-offset-4 transition hover:text-text hover:underline"
                >
                  {index + 1}. {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 space-y-10">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="scroll-mt-28 border-t-2 border-line pt-6 first:border-t-0 first:pt-0"
            >
              <h2 id={`${section.id}-heading`} className="font-display text-2xl font-bold tracking-tight">
                <span className="mr-2 text-muted">{String(index + 1).padStart(2, "0")}</span>
                {section.title}
              </h2>
              <div className="legal-prose mt-3 space-y-3 break-words text-[0.9375rem] leading-relaxed text-muted">
                {section.content}
              </div>
            </section>
          ))}
        </div>
      </div>

      <aside className="panel mt-14 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-muted">
          Questions about this policy or how the site works?{" "}
          <Link href="/contact" className="font-semibold text-text underline underline-offset-2 hover:text-terminal">
            Contact Developer Stack
          </Link>
          .
        </p>
        <nav aria-label="Legal pages" className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
          {LEGAL_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted underline underline-offset-2 transition hover:text-text">
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <p className="mt-5 text-xs leading-relaxed text-muted">
        This document describes how the Site currently operates in plain language and is not legal advice. Governing
        law, liability, intellectual-property and data-protection provisions should be reviewed by a qualified lawyer
        for your jurisdiction before being relied on as a compliance statement.
      </p>
    </div>
  );
}
