import type { Metadata } from "next";
import { CollectionsView } from "@/components/collections-view";
import { FeaturePage } from "@/components/feature-page";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections & saved stacks",
  robots: { index: false },
};

export default async function CollectionsPage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage href="/collections" intro="Your own lists of tools and the stacks you saved from the Stack Architect. Only you can see them.">
      <CollectionsView tools={Object.fromEntries(tools.map((t) => [t.slug, t]))} />
    </FeaturePage>
  );
}
