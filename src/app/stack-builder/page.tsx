import type { Metadata } from "next";
import { Suspense } from "react";
import { StackBuilder } from "@/components/stack-builder";
import { categoryMeta } from "@/components/tool-card";
import { STACKS } from "@/data/stacks";
import { getAllTools, getCategories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Build my tech stack",
  description:
    "Pick the type of app you're building and get a recommended tool for every layer — frontend, backend, auth, testing, deployment and monitoring — with reasons and alternatives.",
  alternates: { canonical: "/stack-builder" },
};

export default async function StackBuilderPage() {
  const [tools, categories] = await Promise.all([getAllTools(), getCategories()]);
  const bySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8">
      <p className="label text-muted">Home / Stack builder</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">Build my tech stack</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Tell us what you&apos;re building and we&apos;ll suggest a proven tool for each layer, explain why, and show alternatives.
      </p>
      <div className="mt-12">
        <Suspense fallback={<p className="label text-muted">Loading…</p>}>
          <StackBuilder stacks={STACKS} tools={bySlug} categories={categoryMeta(categories)} />
        </Suspense>
      </div>
    </div>
  );
}
