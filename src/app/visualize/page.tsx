import type { Metadata } from "next";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { ArchitectureVisualizer } from "@/components/intel/architecture-visualizer";
import { stackPresets } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Architecture Visualizer",
  description: "Draw your stack as a layered architecture diagram — frontend, backend, data, services and operations — and export it as SVG, PNG or Mermaid.",
  alternates: { canonical: "/visualize" },
};

export default async function VisualizePage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage href="/visualize">
      <Suspense fallback={<p className="label text-muted">Loading…</p>}>
        <ArchitectureVisualizer tools={tools} presets={stackPresets()} />
      </Suspense>
    </FeaturePage>
  );
}
