"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SectionHeader } from "./section-header";
import { ToolCard, type CategoryMeta } from "./tool-card";

/**
 * Tools ranked by real bookmark counts. Renders nothing until the community
 * has bookmarked at least a few tools, so we never show invented popularity.
 */
export function CommunityPicks({ categories }: { categories: CategoryMeta }) {
  const tools = useQuery(api.catalog.mostBookmarked, { limit: 4 });
  if (!tools || tools.length < 3) return null;
  return (
    <section className="py-10">
      <SectionHeader eyebrow="Community signal" title="Most bookmarked">
        <p className="mt-2 text-sm text-muted">Ranked by how many members saved each tool.</p>
      </SectionHeader>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((tool) => (
          <li key={tool.id}>
            <ToolCard tool={tool} categories={categories} />
            <p className="label mt-3 text-muted">{tool.bookmarkCount} bookmarks</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
