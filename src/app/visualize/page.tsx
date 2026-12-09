import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { ArchitectureVisualizer } from "@/components/intel/architecture-visualizer";
import { WorkbenchSkeleton } from "@/components/skeletons";
import { stackPresets } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Architecture Visualizer",
  description: "Draw your stack as a layered architecture diagram — frontend, backend, data, services and operations — and export it as SVG, PNG or Mermaid.",
  alternates: { canonical: "/visualize" },
});

export default async function VisualizePage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage href="/visualize">
      <Suspense fallback={<WorkbenchSkeleton panels={1} />}>
        <ArchitectureVisualizer tools={tools} presets={stackPresets()} />
      </Suspense>
    </FeaturePage>
  );
}
