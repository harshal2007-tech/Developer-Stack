import { Bookmark } from "lucide-react";
import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { BookmarksView } from "@/components/bookmarks-view";
import { PageHero } from "@/components/page-hero";
import { categoryMeta } from "@/components/tool-card";
import { getAllTools, getCategories } from "@/lib/catalog";

export const metadata: Metadata = socialMetadata({
  title: "Bookmarks",
  description: "Tools you saved while exploring the Developer AI Stack catalog, kept in your browser.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/bookmarks" },
});

export default async function BookmarksPage() {
  const [categories, tools] = await Promise.all([getCategories(), getAllTools()]);
  return (
    <div>
      <PageHero
        eyebrow="Saved for later"
        title="Your"
        accentWord="bookmarks"
        intro="Every tool you saved while exploring, ready when you need it. Bookmarks stay in this browser and need no account."
        accent="#8A6A0A"
        icon={<Bookmark size={24} />}
        crumbs={[{ href: "/", label: "Home" }]}
      />
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 xl:px-12">
        <BookmarksView tools={tools} categories={categoryMeta(categories)} />
      </div>
    </div>
  );
}
