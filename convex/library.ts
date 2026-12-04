import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { toCard } from "./catalog";
import { currentUser, requireUserId } from "./lib/access";

const MAX_BOOKMARKS = 500;
const MAX_RECENT = 24;

// ── Bookmarks ──────────────────────────────────────────────────────────

/** Tool ids the current user has bookmarked (empty when signed out). */
export const myBookmarkIds = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (user === null) return [];
    const rows = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .take(MAX_BOOKMARKS);
    return rows.map((r) => r.toolId);
  },
});

export const listBookmarks = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (user === null) return [];
    const rows = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(MAX_BOOKMARKS);
    const tools = await Promise.all(rows.map((r) => ctx.db.get(r.toolId)));
    return await Promise.all(
      tools
        .filter((t): t is Doc<"tools"> => t !== null && t.status === "published")
        .map((t) => toCard(ctx, t)),
    );
  },
});

export const toggleBookmark = mutation({
  args: { toolId: v.id("tools") },
  returns: v.boolean(),
  handler: async (ctx, { toolId }) => {
    const userId = await requireUserId(ctx);
    const tool = await ctx.db.get(toolId);
    if (tool === null || tool.status !== "published") {
      throw new Error("Tool not found");
    }
    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_tool", (q) => q.eq("userId", userId).eq("toolId", toolId))
      .unique();
    if (existing) {
      await ctx.db.delete(existing._id);
      return false;
    }
    const count = (
      await ctx.db
        .query("bookmarks")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .take(MAX_BOOKMARKS)
    ).length;
    if (count >= MAX_BOOKMARKS) throw new Error(`Bookmark limit of ${MAX_BOOKMARKS} reached`);
    await ctx.db.insert("bookmarks", { userId, toolId, createdAt: Date.now() });
    return true;
  },
});

// ── Recently viewed ────────────────────────────────────────────────────

export const recordView = mutation({
  args: { toolId: v.id("tools") },
  returns: v.null(),
  handler: async (ctx, { toolId }) => {
    const user = await currentUser(ctx);
    // Signed-out visitors and users who opted out are not tracked.
    if (user === null || user.trackRecentlyViewed === false) return null;
    const tool = await ctx.db.get(toolId);
    if (tool === null) return null;

    const existing = await ctx.db
      .query("recentViews")
      .withIndex("by_user_tool", (q) => q.eq("userId", user._id).eq("toolId", toolId))
      .unique();
    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { viewedAt: now });
    } else {
      await ctx.db.insert("recentViews", { userId: user._id, toolId, viewedAt: now });
    }

    // Keep only the most recent entries.
    const all = await ctx.db
      .query("recentViews")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
    await Promise.all(all.slice(MAX_RECENT).map((row) => ctx.db.delete(row._id)));
    return null;
  },
});

export const listRecentlyViewed = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const user = await currentUser(ctx);
    if (user === null) return [];
    const rows = await ctx.db
      .query("recentViews")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(Math.min(limit ?? MAX_RECENT, MAX_RECENT));
    const tools = await Promise.all(rows.map((r) => ctx.db.get(r.toolId)));
    const cards = [];
    for (let i = 0; i < rows.length; i++) {
      const tool = tools[i];
      if (tool && tool.status === "published") {
        cards.push({ ...(await toCard(ctx, tool)), viewedAt: rows[i].viewedAt });
      }
    }
    return cards;
  },
});

export const clearRecentlyViewed = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const rows = await ctx.db
      .query("recentViews")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    await Promise.all(rows.map((row) => ctx.db.delete(row._id)));
  },
});
