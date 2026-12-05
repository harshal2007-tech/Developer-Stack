import type { Metadata } from "next";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { CompatibilityChecker } from "@/components/intel/compatibility-checker";
import { INTEGRATIONS } from "@/data/integrations";
import { stackPresets } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Compatibility Checker",
  description:
    "Check which tools in your stack have officially documented integrations, where two tools do the same job, and what else your tools are documented to work with.",
  alternates: { canonical: "/compatibility" },
};

export default async function CompatibilityPage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage
      href="/compatibility"
      intro={
        <>
          Pick the tools in your stack. Integrations are marked as documented only when one of the vendors publishes an official guide —{" "}
          {INTEGRATIONS.length} verified guides so far. Missing evidence is reported as unknown, never as incompatible.
        </>
      }
    >
      <Suspense fallback={<p className="label text-muted">Loading…</p>}>
        <CompatibilityChecker tools={tools} presets={stackPresets()} />
      </Suspense>
    </FeaturePage>
  );
}
