import type { Metadata } from "next";
import { Suspense } from "react";
import { HistoryView } from "@/components/account-views";
import { categoryMeta } from "@/components/tool-card";
import { getCategories } from "@/lib/catalog";

export const metadata: Metadata = { title: "Recently viewed", robots: { index: false } };

export default async function Page() {
  const categories = categoryMeta(await getCategories());
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
      <p className="label text-muted">Account</p>
      <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Recently viewed</h1>
      <p className="mt-3 mb-10 text-muted">Tools you&apos;ve opened recently, newest first.</p>
      <Suspense>
        <HistoryView categories={categories} />
      </Suspense>
    </div>
  );
}
