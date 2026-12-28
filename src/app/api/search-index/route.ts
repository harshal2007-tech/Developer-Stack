import { getAllTools, getCategories } from "@/lib/catalog";

// A compact index for the Ctrl+K command palette. Prerendered at build time
// from the versioned catalog, so it is served as a static asset.

export const dynamic = "force-static";

export async function GET() {
  const [tools, categories] = await Promise.all([getAllTools(), getCategories()]);
  const categoryName = new Map(categories.map((c) => [c.slug, c.name]));
  return Response.json(
    {
      tools: tools.map((t) => ({
        slug: t.slug,
        name: t.name,
        tagline: t.tagline,
        category: categoryName.get(t.categories[0]) ?? "",
        pricingModel: t.pricingModel,
        licenseType: t.licenseType,
        kind: t.kind,
        tags: t.tags.slice(0, 8),
      })),
      categories: categories.map((c) => ({ slug: c.slug, name: c.name, accent: c.accent, toolCount: c.toolCount })),
    },
    {
      // The index is rebuilt with each deployment. `no-cache` keeps proxies and
      // browsers from heuristically serving yesterday's catalog; the generated
      // ETag still makes the revalidation a cheap 304.
      headers: { "Cache-Control": "no-cache" },
    },
  );
}
