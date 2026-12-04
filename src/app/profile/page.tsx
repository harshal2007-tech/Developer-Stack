import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileView } from "@/components/account-views";
import { categoryMeta } from "@/components/tool-card";
import { getCategories } from "@/lib/catalog";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default async function Page() {
  const categories = categoryMeta(await getCategories());
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
      <Suspense>
        <ProfileView categories={categories} />
      </Suspense>
    </div>
  );
}
