import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FeaturePage } from "@/components/feature-page";
import { SavedWorkflowBadge } from "@/components/save-workflow";
import { ToolLogo } from "@/components/tool-logo";
import { WORKFLOWS } from "@/data/workflows";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Developer Workflows",
  description: "Step-by-step workflows for SaaS apps, AI chatbots, e-commerce, portfolios, authentication, databases, admin dashboards and deployment.",
  alternates: { canonical: "/workflows" },
};

const LEVEL_TONE: Record<string, string> = {
  Beginner: "#7ee787",
  Intermediate: "#ffc53d",
};

export default async function WorkflowsPage() {
  const tools = await getSlimTools();
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const steps = WORKFLOWS.reduce((sum, w) => sum + w.steps.length, 0);

  return (
    <FeaturePage
      href="/workflows"
      accent="#6ea8ff"
      eyebrow="Guided builds"
      crumbs={[{ href: "/", label: "Home" }]}
      intro="Pick what you're building. Each workflow lists what you need, the tools, the order of work, official docs, security checks and how to deploy."
      stats={[
        { label: "Workflows", value: String(WORKFLOWS.length) },
        { label: "Steps covered", value: String(steps) },
        { label: "Levels", value: "Beginner → Intermediate" },
      ]}
    >
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" data-testid="workflow-list">
        {WORKFLOWS.map((w) => {
          const tone = LEVEL_TONE[w.level] ?? "#9aa2ac";
          return (
            <li key={w.id}>
              <Link
                href={`/workflows/${w.id}`}
                className="panel group relative flex h-full flex-col gap-4 overflow-hidden p-6 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-md)]"
                data-testid="workflow-card"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="label inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[0.625rem] text-text">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: tone }} aria-hidden="true" />
                    {w.level}
                  </span>
                  <SavedWorkflowBadge id={w.id} />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold">{w.title}</h2>
                  <p className="mt-1 text-sm text-muted">{w.summary}</p>
                </div>
                <ul className="flex flex-wrap gap-2" aria-label="Tools">
                  {w.tools.slice(0, 6).map((t) => {
                    const tool = bySlug.get(t.slug);
                    return tool ? (
                      <li key={t.slug} className="flex items-center gap-1.5 rounded-full border border-line bg-surface-2 py-0.5 pl-0.5 pr-2.5 text-xs">
                        <ToolLogo name={tool.name} logoUrl={tool.logoUrl} accent={tool.accent} size={20} className="rounded-full" />
                        {tool.name}
                      </li>
                    ) : null;
                  })}
                </ul>
                <span className="label accent-text mt-auto flex items-center gap-1.5 text-[0.625rem]">
                  {w.steps.length} steps <ArrowRight size={12} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
                </span>
                <span className="rainbow-line absolute inset-x-0 bottom-0 h-0.5 opacity-70" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </FeaturePage>
  );
}
