import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "./json-ld";
import { breadcrumbJsonLd } from "@/lib/seo";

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
  canonicalPath,
  highlights,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  updated: string;
  sections: LegalSection[];
  canonicalPath: string;
  highlights?: string[];
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14 lg:py-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Legal", path: "/terms" },
          { name: title, path: canonicalPath },
        ])}
      />
      <nav aria-label="Breadcrumb" className="label flex flex-wrap items-center gap-2 text-muted">
        <Link href="/" className="min-h-11 inline-flex items-center underline-offset-4 hover:text-text hover:underline">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/terms" className="min-h-11 inline-flex items-center underline-offset-4 hover:text-text hover:underline">
          Legal
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-text" aria-current="page">{title}</span>
      </nav>

      <header className="relative mt-3 overflow-hidden rounded-lg border-2 border-text bg-surface p-5 shadow-[5px_5px_0_var(--text)] sm:p-8 lg:p-10">
        <div className="spectrum-line absolute inset-x-0 top-0" aria-hidden="true" />
        <div className="relative max-w-4xl">
          <p className="label text-terminal">{eyebrow} <span className="text-muted">/ DEVELOPER STACK</span></p>
          <h1 className="display-title mt-3 break-words text-[2.5rem] leading-[0.95] sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">{summary}</p>
          <p className="label mt-5 text-[0.6875rem] text-muted">
            Last updated: {updated} <span aria-hidden="true">·</span> Effective: {updated}
          </p>
        </div>
      </header>

      {highlights?.length ? (
        <section aria-labelledby="policy-brief-heading" className="mt-8 rounded-lg border-2 border-text bg-surface-2 p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="policy-brief-heading" className="font-display text-xl font-bold tracking-tight sm:text-2xl">
              The short version
            </h2>
            <span className="label text-[0.625rem] text-muted">AT A GLANCE</span>
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map((highlight, index) => (
              <li key={highlight} className="flex min-h-11 items-center gap-3 rounded-md border border-line bg-surface px-3 py-2.5 text-sm font-medium">
                <span className="label text-terminal" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <details className="mt-6 rounded-lg border-2 border-text bg-surface p-4 shadow-[3px_3px_0_var(--text)] lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
          <span>On this page <span className="ml-1 text-sm font-normal text-muted">({sections.length} sections)</span></span>
          <span aria-hidden="true" className="label text-terminal">+</span>
        </summary>
        <ol className="mt-3 grid gap-1 border-t border-line pt-3 sm:grid-cols-2">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="flex min-h-11 items-center gap-2 rounded-md px-2 text-sm text-muted underline-offset-4 transition hover:bg-surface-2 hover:text-text hover:underline">
                <span className="label text-[0.625rem] text-terminal">{String(index + 1).padStart(2, "0")}</span>
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </details>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="On this page" className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
          <p className="label text-[0.625rem] text-muted">ON THIS PAGE</p>
          <ol className="mt-3 max-h-[calc(100dvh-10rem)] space-y-1 overflow-y-auto border-l-2 border-line pl-3">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex min-h-10 items-center gap-2 text-sm leading-snug text-muted underline-offset-4 transition hover:text-text hover:underline"
                >
                  <span className="label text-[0.5625rem] text-terminal">{String(index + 1).padStart(2, "0")}</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 space-y-5">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="scroll-mt-24 rounded-lg border-2 border-line bg-surface p-5 sm:p-7"
            >
              <h2 id={`${section.id}-heading`} className="flex items-start gap-3 font-display text-xl font-bold tracking-tight sm:text-2xl">
                <span className="label mt-0.5 inline-flex h-8 min-w-8 items-center justify-center rounded border-2 border-text bg-lime px-1 text-[0.625rem] text-text">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 break-words">{section.title}</span>
              </h2>
              <div className="legal-prose mt-4 space-y-3 break-words text-[0.9375rem] leading-relaxed text-muted sm:text-base">
                {section.content}
              </div>
            </section>
          ))}
        </div>
      </div>

      <aside className="panel mt-10 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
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
