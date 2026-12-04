import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const pricingValidator = v.union(
  v.literal("free"),
  v.literal("freemium"),
  v.literal("paid"),
);

export const toolStatusValidator = v.union(
  v.literal("published"),
  v.literal("draft"),
);

export const verificationValidator = v.union(
  v.literal("verified"),
  v.literal("needs_review"),
);

export const themeValidator = v.union(
  v.literal("dark"),
  v.literal("light"),
  v.literal("system"),
);

export default defineSchema({
  // App-owned user rows. Auth identities (username, password hash, sessions)
  // live in the Convex Auth components; `username` is mirrored here on sign-in
  // so queries don't need a component call for display.
  users: defineTable({
    username: v.optional(v.string()),
    displayName: v.optional(v.string()),
    bio: v.optional(v.string()),
    theme: v.optional(themeValidator),
    trackRecentlyViewed: v.optional(v.boolean()),
    productUpdates: v.optional(v.boolean()),
    lastSignedInAt: v.optional(v.number()),
  }).index("by_username", ["username"]),

  categories: defineTable({
    slug: v.string(),
    name: v.string(),
    shortName: v.string(),
    description: v.string(),
    intro: v.string(),
    icon: v.string(),
    accent: v.string(),
    order: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  tools: defineTable({
    slug: v.string(),
    name: v.string(),
    tagline: v.string(),
    description: v.string(),
    logoStorageId: v.optional(v.id("_storage")),
    officialUrl: v.string(),
    docsUrl: v.optional(v.string()),
    githubUrl: v.optional(v.string()),
    // categories[0] is the primary category; the rest are secondary listings.
    categories: v.array(v.string()),
    pricing: pricingValidator,
    openSource: v.boolean(),
    beginnerFriendly: v.boolean(),
    aiPowered: v.boolean(),
    bestFor: v.string(),
    features: v.array(v.string()),
    useCases: v.array(v.string()),
    pros: v.array(v.string()),
    cons: v.array(v.string()),
    alternatives: v.array(v.string()),
    tags: v.array(v.string()),
    featured: v.boolean(),
    status: toolStatusValidator,
    verificationStatus: verificationValidator,
    lastVerifiedAt: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),

  bookmarks: defineTable({
    userId: v.id("users"),
    toolId: v.id("tools"),
    createdAt: v.number(),
  })
    .index("by_user", ["userId", "createdAt"])
    .index("by_user_tool", ["userId", "toolId"])
    .index("by_tool", ["toolId"]),

  recentViews: defineTable({
    userId: v.id("users"),
    toolId: v.id("tools"),
    viewedAt: v.number(),
  })
    .index("by_user", ["userId", "viewedAt"])
    .index("by_user_tool", ["userId", "toolId"])
    .index("by_tool", ["toolId"]),
});
