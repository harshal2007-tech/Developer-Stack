import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

/** Legacy coarse pricing bucket; derived from `pricingModel` for new data. */
export const pricingValidator = v.union(
  v.literal("free"),
  v.literal("freemium"),
  v.literal("paid"),
);

export const pricingModelValidator = v.union(
  v.literal("free_forever"),
  v.literal("free_tier"),
  v.literal("freemium"),
  v.literal("free_trial"),
  v.literal("paid"),
  v.literal("usage_based"),
  v.literal("unknown"),
);

export const licenseTypeValidator = v.union(
  v.literal("open_source"),
  v.literal("source_available"),
  v.literal("proprietary"),
  v.literal("unknown"),
);

export const toolKindValidator = v.union(
  v.literal("product"),
  v.literal("platform"),
  v.literal("framework"),
  v.literal("library"),
  v.literal("runtime"),
  v.literal("database"),
  v.literal("model"),
  v.literal("mcp_server"),
  v.literal("cli"),
  v.literal("api"),
  v.literal("standard"),
  v.literal("learning"),
);

export const hostingValidator = v.union(
  v.literal("managed"),
  v.literal("self_hosted"),
  v.literal("both"),
  v.literal("local"),
  v.literal("library"),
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

export const releaseValidator = v.object({
  tag: v.string(),
  name: v.union(v.string(), v.null()),
  publishedAt: v.number(),
  url: v.string(),
});

export const stackLayerValidator = v.object({
  role: v.string(),
  toolSlug: v.string(),
});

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
    // Legacy coarse fields, kept in sync with pricingModel / licenseType.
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

    // ── Added in the catalog expansion (all optional: safe migration) ──
    // Pricing and license are independent: free ≠ open source.
    pricingModel: v.optional(pricingModelValidator),
    pricingNote: v.optional(v.string()),
    pricingUrl: v.optional(v.string()),
    licenseType: v.optional(licenseTypeValidator),
    license: v.optional(v.string()),
    licenseNote: v.optional(v.string()),
    /** GitHub owner/name; live statistics live in the `repos` table. */
    repo: v.optional(v.string()),
    kind: v.optional(toolKindValidator),
    hosting: v.optional(hostingValidator),
    /** Lifecycle notice from the project itself (archived, deprecated, moved). */
    statusNote: v.optional(v.string()),
    /** Attribution when a listing was discovered via another directory. */
    discoveredVia: v.optional(v.string()),
    discoveryUrl: v.optional(v.string()),
    /** Set when an admin edits the tool so catalog refreshes never overwrite it. */
    editedByAdminAt: v.optional(v.number()),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),

  /**
   * Public GitHub repository snapshots, fetched from the GitHub API (never
   * hand-written). A failed refresh records `lastError` and leaves the last
   * good snapshot in place.
   */
  repos: defineTable({
    fullName: v.string(),
    canonicalName: v.string(),
    found: v.boolean(),
    description: v.union(v.string(), v.null()),
    homepage: v.union(v.string(), v.null()),
    stars: v.number(),
    forks: v.number(),
    openIssues: v.number(),
    goodFirstIssues: v.optional(v.number()),
    helpWantedIssues: v.optional(v.number()),
    hasContributing: v.optional(v.boolean()),
    language: v.union(v.string(), v.null()),
    topics: v.array(v.string()),
    licenseSpdx: v.union(v.string(), v.null()),
    licenseName: v.union(v.string(), v.null()),
    archived: v.boolean(),
    isFork: v.boolean(),
    pushedAt: v.union(v.number(), v.null()),
    repoCreatedAt: v.union(v.number(), v.null()),
    commitsLast30d: v.optional(v.union(v.number(), v.null())),
    latestRelease: v.union(releaseValidator, v.null()),
    fetchedAt: v.number(),
    /** "graphql" (full snapshot) or "rest" (cron refresh without a token). */
    source: v.union(v.literal("graphql"), v.literal("rest")),
    lastAttemptAt: v.optional(v.number()),
    lastError: v.optional(v.string()),
  })
    .index("by_fullName", ["fullName"])
    .index("by_lastAttempt", ["lastAttemptAt"]),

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

  /** User-curated groups of tools. */
  collections: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    toolIds: v.array(v.id("tools")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId", "updatedAt"]),

  /** Technology stacks saved from the Stack Architect or built by hand. */
  savedStacks: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    tier: v.optional(v.string()),
    layers: v.array(stackLayerValidator),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId", "updatedAt"]),
});
