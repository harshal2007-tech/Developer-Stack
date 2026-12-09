import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import { FeaturePage } from "@/components/feature-page";
import { EFFORT_LABEL, MIGRATIONS, SOURCE_LABEL } from "@/data/migrations";
import { getSlimTools } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "Migration Assistant",
  description:
    "Step-by-step migration checklists — Jest to Vitest, Heroku to Render, Auth0 to Clerk, Firebase to Supabase and more — built from each project's official guide.",
  alternates: { canonical: "/migrate" },
});

const migrationSlug = (from: string, to: string) => `${from}-to-${to}`;

export default async function MigratePage() {
  const tools = await getSlimTools();
  const name = (slug: string) => SOURCE_LABEL[slug] ?? tools.find((t) => t.slug === slug)?.name ?? slug;
  const official = MIGRATIONS.filter((m) => m.official);
  const missing = MIGRATIONS.filter((m) => !m.official);
  return (
    <FeaturePage
      href="/migrate"
      intro={
        <>
          {official.length} migration paths with an official guide, each turned into a checklist with the guide&apos;s exact commands and caveats. For{" "}
          {missing.length} more common moves we checked and found no official guide — we list them so you know where the gaps are.
        </>
      }
    >
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {official.map((m) => (
          <li key={migrationSlug(m.from, m.to)}>
            <Link href={`/migrate/${migrationSlug(m.from, m.to)}`} className="panel flex h-full flex-col gap-3 p-5 transition hover:border-line-strong hover:shadow-[var(--shadow-md)]" data-testid="migration-card">
              <span className="flex items-center gap-2 font-display text-lg font-bold">
                {name(m.from)} <ArrowRight size={16} aria-hidden="true" /> {name(m.to)}
              </span>
              <span className="text-sm text-muted">{m.steps.length} steps · {m.commands.length} commands · {m.caveats.length} caveats</span>
              <span className={cn("chip mt-auto self-start", m.effort === "large" && "note-warn")}>
                Effort: {EFFORT_LABEL[m.effort].split(" — ")[0]}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-14" aria-labelledby="no-guide">
        <h2 id="no-guide" className="font-display text-2xl font-bold">
          No official guide found
        </h2>
        <p className="mt-1 max-w-3xl text-muted">
          We looked for an official guide from either project and didn&apos;t find one. Third-party tutorials exist for some of these, but we don&apos;t turn
          them into checklists.
        </p>
        <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {missing.map((m) => (
            <li key={migrationSlug(m.from, m.to)}>
              <Link href={`/migrate/${migrationSlug(m.from, m.to)}`} className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-line-strong p-4 hover:bg-surface-2">
                <span className="font-semibold">
                  {name(m.from)} → {name(m.to)}
                </span>
                <span className="label text-[0.625rem] text-muted">What we checked →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </FeaturePage>
  );
}
