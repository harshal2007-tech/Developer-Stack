import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { WorkbenchSkeleton } from "@/components/skeletons";
import { StackBuilder } from "@/components/stack-builder";
import { STACKS } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Stack Architect — build my tech stack",
  description:
    "Pick the type of app you're building and your requirements — open source, self-hosted, free, beginner friendly — and get a tool for every layer with reasons, alternatives and documented integrations.",
  alternates: { canonical: "/stack-builder" },
});

export default async function StackBuilderPage() {
  const tools = await getSlimTools();
  const bySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
  return (
    <FeaturePage
      href="/stack-builder"
      accent="#ff5a1f"
      intro="Tell us what you're building and what matters to you. Each layer gets a proven tool with the reason it was picked; requirements like open source or self-hosting swap in a matching alternative."
      stats={[
        { label: "App types", value: String(STACKS.length) },
        { label: "Layers per stack", value: `${Math.min(...STACKS.map((s) => s.layers.length))}–${Math.max(...STACKS.map((s) => s.layers.length))}` },
        { label: "Constraint aware", value: "OSS · Self-host · Budget" },
      ]}
    >
      <Suspense fallback={<WorkbenchSkeleton panels={3} />}>
        <StackBuilder stacks={STACKS} tools={bySlug} />
      </Suspense>
    </FeaturePage>
  );
}
