import { ArrowRight, ArrowUpRight, BookOpen, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Checklist } from "@/components/checklist";
import { CopyButton } from "@/components/copy-button";
import { EFFORT_LABEL, MIGRATIONS, SOURCE_LABEL, type Migration } from "@/data/migrations";
import { getSlimTools } from "@/lib/catalog";
import { breadcrumbJsonLd, socialMetadata } from "@/lib/seo";
import { displayHost, formatDay, outboundHref } from "@/lib/utils";

const slugOf = (m: Migration) => `${m.from}-to-${m.to}`;
const find = (path: string) => MIGRATIONS.find((m) => slugOf(m) === path);

export function generateStaticParams() {
  return MIGRATIONS.map((m) => ({ path: slugOf(m) }));
}

export async function generateMetadata({ params }: PageProps<"/migrate/[path]">): Promise<Metadata> {
  const { path } = await params;
  const m = find(path);
  if (!m) return { title: "Migration not found" };
  return socialMetadata({
    title: `Migrate: ${m.title}`,
    description: m.official
      ? `A checklist for migrating ${m.title}, with the commands and caveats from the official guide.`
      : `We checked for an official ${m.title} migration guide and found none. Here's what we looked at.`,
    alternates: { canonical: `/migrate/${path}` },
  });
}

export default async function MigrationPage({ params }: PageProps<"/migrate/[path]">) {
  const { path } = await params;
  const m = find(path);
  if (!m) notFound();
  const tools = await getSlimTools();
  const tool = (slug: string) => tools.find((t) => t.slug === slug);
  const name = (slug: string) => SOURCE_LABEL[slug] ?? tool(slug)?.name ?? slug;
  const bothInCatalog = Boolean(tool(m.from) && tool(m.to));

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Migration Assistant", path: "/migrate" },
          { name: m.title, path: `/migrate/${path}` },
        ])}
      />
      <nav aria-label="Breadcrumb" className="label text-muted">
        <Link href="/" className="hover:text-text">Home</Link> / <Link href="/migrate" className="hover:text-text">Migration Assistant</Link> / {m.title}
      </nav>
      <h1 className="mt-4 flex flex-wrap items-center gap-x-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        {name(m.from)} <ArrowRight className="h-8 w-8" aria-hidden="true" /> {name(m.to)}
      </h1>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="chip">Effort: {EFFORT_LABEL[m.effort]}</span>
        <span className="text-xs text-muted">(our estimate)</span>
        <span className="text-xs text-muted">· Guide checked {formatDay(Date.parse(m.verifiedAt))}</span>
      </div>

      {m.official ? (
        <a
          href={outboundHref(m.guideUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="panel mt-8 flex items-center justify-between gap-4 p-5 transition hover:border-line-strong"
          data-testid="official-guide"
        >
          <span className="flex items-center gap-3">
            <BookOpen size={20} aria-hidden="true" />
            <span>
              <span className="block font-semibold">Official migration guide</span>
              <span className="block text-sm text-muted">{displayHost(m.guideUrl)} — follow it alongside this checklist</span>
            </span>
          </span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      ) : (
        <div className="mt-8 rounded-lg border border-dashed border-line-strong p-6" data-testid="no-official-guide">
          <p className="font-semibold">No official migration guide found</p>
          <p className="mt-2 text-muted">{m.notes ?? "Neither project publishes a guide for this move."}</p>
          <p className="mt-3 text-sm">
            Closest official resource:{" "}
            <a href={outboundHref(m.guideUrl)} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
              {displayHost(m.guideUrl)} ↗
            </a>
          </p>
        </div>
      )}

      {m.steps.length ? (
        <section className="mt-12" aria-labelledby="steps">
          <h2 id="steps" className="font-display text-2xl font-bold">
            Checklist
          </h2>
          <p className="mt-1 text-sm text-muted">Summarized from the official guide. Your progress is saved in this browser.</p>
          <div className="mt-4">
            <Checklist storageKey={`migrate:${path}`} items={m.steps} />
          </div>
        </section>
      ) : null}

      {m.commands.length ? (
        <section className="mt-12" aria-labelledby="commands">
          <h2 id="commands" className="font-display text-2xl font-bold">
            Commands from the guide
          </h2>
          <p className="mt-1 text-sm text-muted">Copied exactly as the guide shows them; replace placeholders in angle brackets.</p>
          <ul className="mt-4 space-y-2">
            {m.commands.map((c) => (
              <li key={c} className="flex items-center gap-3 rounded-lg border border-line bg-surface-2 p-3">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-sm">{c}</code>
                <CopyButton text={c} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {m.caveats.length ? (
        <section className="mt-12" aria-labelledby="caveats">
          <h2 id="caveats" className="font-display text-2xl font-bold">
            Watch out for
          </h2>
          <ul className="mt-4 space-y-2">
            {m.caveats.map((c) => (
              <li key={c} className="flex items-start gap-3 rounded-lg border note-warn p-3 text-[0.9375rem] text-text">
                <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {m.official && m.notes ? <p className="mt-8 text-sm text-muted">{m.notes}</p> : null}

      <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-8">
        {tool(m.to) ? (
          <Link href={`/tools/${m.to}`} className="btn btn-primary">
            About {name(m.to)}
          </Link>
        ) : null}
        {bothInCatalog ? (
          <Link href={`/compare?tools=${m.from},${m.to}`} className="btn btn-ghost">
            Compare {name(m.from)} and {name(m.to)}
          </Link>
        ) : null}
        {m.extraUrls.map((u) => (
          <a key={u} href={outboundHref(u)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            {displayHost(u)} ↗
          </a>
        ))}
      </div>
    </div>
  );
}
