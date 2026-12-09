import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { BlueprintGenerator } from "@/components/intel/blueprint-generator";
import { WorkbenchSkeleton } from "@/components/skeletons";
import { SETUP } from "@/data/setup";
import { stackPresets } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Blueprint Generator",
  description:
    "Turn your stack into a starter plan: setup commands from official quickstarts, an .env.example, the files each tool creates, and a downloadable README.",
  alternates: { canonical: "/blueprint" },
});

export default async function BlueprintPage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage
      href="/blueprint"
      intro={
        <>
          Pick a stack and get an ordered setup plan with each tool&apos;s official commands, environment variable names and files — {SETUP.length} tools
          have verified setup data. Download it as a README, an .env.example or JSON.
        </>
      }
    >
      <Suspense fallback={<WorkbenchSkeleton panels={3} />}>
        <BlueprintGenerator tools={tools} presets={stackPresets()} />
      </Suspense>
    </FeaturePage>
  );
}
