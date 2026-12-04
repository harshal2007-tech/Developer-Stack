import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { CATALOG_VERIFIED_AT, CATEGORIES, TOOLS } from "./data";

/**
 * Loads the curated catalog.
 *
 *   npx convex run seed:run                       # insert anything missing
 *   npx convex run seed:run '{"overwrite": true}' # also refresh existing rows
 *
 * Without `overwrite`, existing tools are left alone so admin edits survive.
 */
export const run = internalMutation({
  args: { overwrite: v.optional(v.boolean()) },
  handler: async (ctx, { overwrite = false }) => {
    const verifiedAt = Date.parse(CATALOG_VERIFIED_AT);
    const now = Date.now();
    let categoriesInserted = 0;
    let toolsInserted = 0;
    let toolsUpdated = 0;

    for (const category of CATEGORIES) {
      const existing = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", category.slug))
        .unique();
      if (existing === null) {
        await ctx.db.insert("categories", category);
        categoriesInserted++;
      } else if (overwrite) {
        await ctx.db.patch(existing._id, category);
      }
    }

    for (const seed of TOOLS) {
      const existing = await ctx.db
        .query("tools")
        .withIndex("by_slug", (q) => q.eq("slug", seed.slug))
        .unique();
      const data = {
        ...seed,
        featured: seed.featured ?? false,
        status: "published" as const,
        verificationStatus: "verified" as const,
        lastVerifiedAt: verifiedAt,
        updatedAt: now,
      };
      if (existing === null) {
        await ctx.db.insert("tools", { ...data, createdAt: verifiedAt });
        toolsInserted++;
      } else if (overwrite) {
        await ctx.db.patch(existing._id, data);
        toolsUpdated++;
      }
    }

    return { categoriesInserted, toolsInserted, toolsUpdated, totalTools: TOOLS.length };
  },
});
