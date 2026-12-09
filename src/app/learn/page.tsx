import { ArrowUpRight, BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import { FeaturePage } from "@/components/feature-page";
import { ToolLogo } from "@/components/tool-logo";
import { LEARNING_PATHS } from "@/data/learning";
import { getSlimTools } from "@/lib/catalog";
import { PRICING_MODEL_LABEL, displayHost, outboundHref } from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "Groundwork",
  description:
    "Free learning paths for web development, frontend, backend, AI engineering, DevOps and security, linking free courses with each tool's official docs.",
  alternates: { canonical: "/learn" },
});

export default async function LearnPage() {
  const tools = await getSlimTools();
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const learning = tools.filter((t) => t.categories.includes("learning"));

  return (
    <FeaturePage
      href="/learn"
      intro={
        <>
          Step-by-step paths through free courses and official documentation. New to all of this? Start with{" "}
          <Link href="/explore?traits=beginner" className="underline underline-offset-2 hover:text-text">
            beginner-friendly tools
          </Link>
          .
        </>
      }
    >
      <nav aria-label="Groundwork paths" className="flex flex-wrap gap-2">
        {LEARNING_PATHS.map((p) => (
          <a key={p.id} href={`#${p.id}`} className="chip hover:border-line-strong">
            {p.title}
          </a>
        ))}
      </nav>

      <div className="mt-10 space-y-14">
        {LEARNING_PATHS.map((path) => (
          <section key={path.id} id={path.id} aria-labelledby={`${path.id}-title`} className="scroll-mt-24">
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 id={`${path.id}-title`} className="font-display text-2xl font-bold">
                {path.title}
              </h2>
              <span className="chip">{path.level}</span>
            </div>
            <p className="mt-1 text-muted">{path.blurb}</p>
            <ol className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {path.steps.map((step, i) => {
                const tool = bySlug.get(step.slug);
                if (!tool) return null;
                const docs = tool.docsUrl ?? tool.officialUrl;
                return (
                  <li key={step.slug} className="panel flex flex-col gap-3 p-5" data-testid="learn-step">
                    <div className="flex items-center gap-3">
                      <span className="label flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line-strong text-[0.625rem]">{i + 1}</span>
                      <ToolLogo name={tool.name} logoUrl={tool.logoUrl} accent={tool.accent} size={36} />
                      <div className="min-w-0">
                        <Link href={`/tools/${tool.slug}`} className="block truncate font-semibold hover:underline">
                          {tool.name}
                        </Link>
                        <span className="text-xs text-muted">{PRICING_MODEL_LABEL[tool.pricingModel]}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted">{step.note}</p>
                    <a
                      href={outboundHref(docs)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto flex items-center gap-1.5 text-sm font-semibold hover:underline"
                    >
                      {tool.categories.includes("learning") ? <ArrowUpRight size={14} aria-hidden="true" /> : <BookOpen size={14} aria-hidden="true" />}
                      {tool.categories.includes("learning") ? "Start learning" : "Official docs"}
                      <span className="font-normal text-muted">· {displayHost(docs)}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      <section className="mt-16" aria-labelledby="all-learning">
        <h2 id="all-learning" className="font-display text-2xl font-bold">
          All groundwork resources
        </h2>
        <p className="mt-1 text-muted">{learning.length} free and freemium courses, references and programs in the catalog.</p>
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {learning.map((t) => (
            <li key={t.slug}>
              <Link href={`/tools/${t.slug}`} className="panel flex h-full flex-col gap-1 p-4 transition hover:border-line-strong">
                <span className="font-semibold">{t.name}</span>
                <span className="text-sm text-muted">{t.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </FeaturePage>
  );
}
