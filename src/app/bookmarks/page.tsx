import { Bookmark } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BookmarksView } from "@/components/account-views";
import { PageHero } from "@/components/page-hero";
import { categoryMeta } from "@/components/tool-card";
import { getCategories } from "@/lib/catalog";

export const metadata: Metadata = { title: "My bookmarks", robots: { index: false } };

export default async function Page() {
  const categories = categoryMeta(await getCategories());
  return (
    <div>
      <PageHero
        eyebrow="Account"
        title="My"
        accentWord="bookmarks"
        intro="Every tool you saved while exploring, ready when you need it."
        accent="#fb7185"
        icon={<Bookmark size={24} />}
        crumbs={[{ href: "/", label: "Home" }]}
      />
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 xl:px-12">
        <Suspense>
          <BookmarksView categories={categories} />
        </Suspense>
      </div>
    </div>
  );
}
