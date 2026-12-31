import { ArrowUpRight, BookOpen, ClipboardCheck, Layers, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ToolLogo } from "@/components/tool-logo";
import { WORKFLOWS, workflowById } from "@/data/workflows";
import { getSlimTools } from "@/lib/catalog";
import { breadcrumbJsonLd, socialMetadata } from "@/lib/seo";
import type { SlimTool } from "@/lib/slim";
import { PRICING_MODEL_LABEL, displayHost, outboundHref } from "@/lib/utils";

export function generateStaticParams() {
  return WORKFLOWS.map((w) => ({ id: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/workflows/[id]">): Promise<Metadata> {
  const { id } = await params;
  const w = workflowById(id);
  if (!w) return { title: "Workflow not found" };
  return socialMetadata({ title: w.title, description: w.summary, alternates: { canonical: `/workflows/${w.id}` } });
}

export default async function WorkflowPage({ params }: PageProps<"/workflows/[id]">) {
  const { id } = await params;
  const w = workflowById(id);
  if (!w) notFound();
  const tools = await getSlimTools();
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const docs = (t: SlimTool) => t.docsUrl ?? t.officialUrl;

  return (
    <div>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Workflows", path: "/workflows" },
          { name: w.title, path: `/workflows/${w.id}` },
        ])}
      />
      <section className="relative overflow-hidden border-b border-line">
        <div className="relative mx-auto max-w-[1100px] px-4 pb-11 pt-10 sm:px-8">
          <nav aria-label="Breadcrumb" className="label text-muted">
            <Link href="/" className="hover:text-text">Home</Link> / <Link href="/workflows" className="hover:text-text">Workflows</Link> /{" "}
            <span className="text-text">{w.title}</span>
          </nav>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="label inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[0.625rem] text-text">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: w.level === "Beginner" ? "#7ee787" : "#ffc53d" }}
                  aria-hidden="true"
                />
                {w.level}
              </span>
              <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">{w.title}</h1>
              <p className="mt-3 max-w-2xl text-lg text-muted">{w.summary}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {w.stack ? (
                <Link href={`/stack-builder?type=${w.stack}`} className="btn btn-primary">
                  <Layers size={15} aria-hidden="true" /> Open in Stack Builder
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-8">

      <Section n="01" title="What you need">
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {w.needs.map((n) => (
            <li key={n} className="panel px-4 py-3 text-sm">
              {n}
            </li>
          ))}
        </ul>
      </Section>

      <Section n="02" title="Recommended tools">
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="workflow-tools">
          {w.tools.map((t) => {
            const tool = bySlug.get(t.slug);
            if (!tool) return null;
            const alts = (t.alternatives ?? []).map((s) => bySlug.get(s)).filter((x): x is SlimTool => Boolean(x));
            return (
              <li key={t.role} className="panel flex gap-4 p-4" style={{ ["--accent" as string]: tool.accent, borderTopColor: tool.accent, borderTopWidth: 2 }}>
                <ToolLogo name={tool.name} logoUrl={tool.logoUrl} accent={tool.accent} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="label accent-text text-[0.625rem]">{t.role}</p>
                  <p className="flex flex-wrap items-center gap-2">
                    <Link href={`/tools/${tool.slug}`} className="font-display text-lg font-bold hover:underline">
                      {tool.name}
                    </Link>
                    <span className="chip">{PRICING_MODEL_LABEL[tool.pricingModel]}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-muted">{tool.tagline}</p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    <a href={outboundHref(docs(tool))} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 underline-offset-2 hover:underline">
                      <BookOpen size={12} aria-hidden="true" /> Docs ({displayHost(docs(tool))})
                    </a>
                    {alts.length ? (
                      <span className="text-muted">
                        Alternatives:{" "}
                        {alts.map((a, i) => (
                          <span key={a.slug}>
                            <Link href={`/tools/${a.slug}`} className="text-text underline-offset-2 hover:underline">
                              {a.name}
                            </Link>
                            {i < alts.length - 1 ? ", " : ""}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section n="03" title="Implementation sequence">
        <ol className="space-y-3" data-testid="workflow-steps">
          {w.steps.map((s, i) => {
            const tool = s.tool ? bySlug.get(s.tool) : undefined;
            return (
              <li key={s.title} className="panel flex gap-4 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 font-mono text-sm text-muted">{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-semibold">{s.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{s.detail}</p>
                  {tool ? (
                    <a
                      href={outboundHref(docs(tool))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold underline-offset-2 hover:underline"
                    >
                      {tool.name} docs <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section n="04" title="Security considerations">
        <div className="note-warn rounded-md p-5">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <ShieldAlert size={16} aria-hidden="true" /> Check these before real users arrive
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
            {w.security.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section n="05" title="Deployment steps">
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          {w.deploy.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ol>
      </Section>

      <div className="panel mt-12 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <p className="text-sm text-muted">Built it? Check what&apos;s still missing before launch.</p>
        <Link href={`/readiness?tools=${w.tools.map((t) => t.slug).join(",")}`} className="btn btn-outline">
          <ClipboardCheck size={15} aria-hidden="true" /> Readiness check
        </Link>
      </div>
      <p className="mt-6 text-xs text-muted">Guidance only — not a security audit. Links go to each tool&apos;s official documentation.</p>
      </div>
    </div>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="flex items-baseline gap-3 font-display text-2xl font-bold">
        <span className="font-mono text-sm text-muted">{n}</span> {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
