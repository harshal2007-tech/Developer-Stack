import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { HealthMonitor } from "@/components/intel/health-monitor";
import { WorkbenchSkeleton } from "@/components/skeletons";
import { stackPresets } from "@/data/stacks";
import { getRepositories, getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Stack Health Monitor",
  description:
    "Check the maintenance health of the open-source projects in your stack: last push, recent commits, releases and archive status, straight from the GitHub API.",
  alternates: { canonical: "/health" },
});

export default async function HealthPage() {
  const [repos, tools] = await Promise.all([getRepositories(), getSlimTools()]);
  return (
    <FeaturePage
      href="/health"
      intro={
        <>
          Add the projects your app depends on to see which are thriving, slowing down or abandoned. Scores use GitHub activity only — see{" "}
          <Link href="/trust#health" className="underline underline-offset-2 hover:text-text">
            how health is scored
          </Link>
          .
        </>
      }
    >
      <Suspense fallback={<WorkbenchSkeleton />}>
        <HealthMonitor repos={repos} tools={tools} presets={stackPresets()} />
      </Suspense>
    </FeaturePage>
  );
}
