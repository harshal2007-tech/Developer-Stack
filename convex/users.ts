import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import { internalMutation, mutation, query } from "./_generated/server";
import { currentUser, isAdminUser, requireUserId, usernameOf } from "./lib/access";
import { themeValidator } from "./schema";

// Username + password is the only configured sign-in method.
const vMethod = v.object({
  name: v.literal("usernamePassword"),
  profile: v.object({}),
});

export const createUser = internalMutation({
  args: { method: vMethod },
  returns: v.id("users"),
  handler: async (ctx) => {
    // No stored theme: new users follow the site default (light) until they
    // choose one in Settings.
    return await ctx.db.insert("users", {
      trackRecentlyViewed: true,
      productUpdates: false,
    });
  },
});

// Runs on every sign-in (including the first). Mirrors the username from the
// auth component so profile and admin checks can read it from the user row.
export const onSignIn = internalMutation({
  args: { method: vMethod, userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const username = await ctx.runQuery(components.authUsername.public.getUsername, {
      userId,
    });
    await ctx.db.patch(userId, {
      lastSignedInAt: Date.now(),
      ...(username !== null ? { username } : {}),
    });
    return null;
  },
});

export const me = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (user === null) return null;
    const username = await usernameOf(ctx, user);
    return {
      id: user._id,
      username,
      displayName: user.displayName ?? username ?? "Developer",
      bio: user.bio ?? "",
      theme: user.theme ?? "light",
      trackRecentlyViewed: user.trackRecentlyViewed ?? true,
      productUpdates: user.productUpdates ?? false,
      isAdmin: await isAdminUser(ctx, user),
      memberSince: user._creationTime,
    };
  },
});

export const updateProfile = mutation({
  args: {
    displayName: v.string(),
    bio: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const displayName = args.displayName.trim();
    const bio = args.bio.trim();
    if (displayName.length === 0 || displayName.length > 60) {
      throw new ConvexError({ code: "INVALID", message: "Display name must be 1–60 characters." });
    }
    if (bio.length > 280) {
      throw new ConvexError({ code: "INVALID", message: "Bio must be 280 characters or fewer." });
    }
    await ctx.db.patch(userId, { displayName, bio });
  },
});

export const updatePreferences = mutation({
  args: {
    theme: v.optional(themeValidator),
    trackRecentlyViewed: v.optional(v.boolean()),
    productUpdates: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await ctx.db.patch(userId, args);
    // Turning history off also clears what was already recorded.
    if (args.trackRecentlyViewed === false) {
      const views = await ctx.db
        .query("recentViews")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
      await Promise.all(views.map((view) => ctx.db.delete(view._id)));
    }
  },
});
