import type { Metadata } from "next";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { CostCalculator } from "@/components/intel/cost-calculator";
import { stackPresets } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Cost Calculator",
  description:
    "Estimate the monthly cost of your stack from official plan prices — with the source and date for every number, and usage charges flagged instead of guessed.",
  alternates: { canonical: "/cost" },
};

export default async function CostPage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage href="/cost">
      <Suspense fallback={<p className="label text-muted">Loading…</p>}>
        <CostCalculator tools={tools} presets={stackPresets()} />
      </Suspense>
    </FeaturePage>
  );
}
