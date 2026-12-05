import type { Metadata } from "next";
import { FeaturePage } from "@/components/feature-page";
import { BuildVsBuy } from "@/components/intel/build-vs-buy";
import { getSlimTools } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Build vs Buy Advisor",
  description: "Decide whether to build authentication, payments, search, analytics and more yourself, buy a managed service, or self-host open source.",
  alternates: { canonical: "/build-vs-buy" },
};

export default async function BuildVsBuyPage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage
      href="/build-vs-buy"
      intro="Pick a capability and answer five questions. The advisor shows which way they point and why, alongside the managed and open-source options in the catalog."
    >
      <BuildVsBuy tools={Object.fromEntries(tools.map((t) => [t.slug, t]))} />
    </FeaturePage>
  );
}
