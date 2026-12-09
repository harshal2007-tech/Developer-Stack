import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { ReadinessChecker } from "@/components/intel/readiness-checker";
import { WorkbenchSkeleton } from "@/components/skeletons";
import { stackPresets } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Production Readiness",
  description:
    "A launch checklist for security, reliability, testing, delivery and compliance — matched against the tools in your stack, with official guidance for each item.",
  alternates: { canonical: "/readiness" },
});

export default async function ReadinessPage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage href="/readiness">
      <Suspense fallback={<WorkbenchSkeleton />}>
        <ReadinessChecker tools={tools} presets={stackPresets()} />
      </Suspense>
    </FeaturePage>
  );
}
