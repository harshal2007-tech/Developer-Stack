import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { CostCalculator } from "@/components/intel/cost-calculator";
import { WorkbenchSkeleton } from "@/components/skeletons";
import { stackPresets } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Cost Calculator",
  description:
    "Estimate the monthly cost of your stack from official plan prices — with the source and date for every number, and usage charges flagged instead of guessed.",
  alternates: { canonical: "/cost" },
});

export default async function CostPage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage href="/cost">
      <Suspense fallback={<WorkbenchSkeleton />}>
        <CostCalculator tools={tools} presets={stackPresets()} />
      </Suspense>
    </FeaturePage>
  );
}
