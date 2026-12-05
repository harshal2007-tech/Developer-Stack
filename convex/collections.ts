import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { toCard } from "./catalog";
import { currentUser, requireUserId } from "./lib/access";
import { stackLayerValidator } from "./schema";

// User collections (curated tool lists) and saved technology stacks. Every
// function resolves the signed-in user on the server and only ever reads or
// writes that user's rows.

const MAX_COLLECTIONS = 50;
const MAX_TOOLS_PER_COLLECTION = 200;
const MAX_STACKS = 50;
const MAX_LAYERS = 20;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function invalid(message: string): never {
  throw new ConvexError({ code: "INVALID", message });
}

function cleanName(value: string, field = "Name") {
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length === 0) invalid(`${field} is required.`);
  if (name.length > 80) invalid(`${field} must be 80 characters or fewer.`);
  return name;
}

function cleanDescription(value: string | undefined) {
  const text = value?.trim() ?? "";
  if (text.length > 500) invalid("Description must be 500 characters or fewer.");
  return text.length ? text : undefined;
}

async function ownCollection(ctx: MutationCtx, id: Id<"collections">, userId: Id<"users">) {
  const collection = await ctx.db.get(id);
  // Someone else's collection is reported as missing, not forbidden.
  if (collection === null || collection.userId !== userId) invalid("Collection not found.");
  return collection;
}

// ── Collections ────────────────────────────────────────────

export const listCollections = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (user === null) return [];
    const rows = await ctx.db
      .query("collections")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(MAX_COLLECTIONS);
    return await Promise.all(
      rows.map(async (c) => {
        const tools = (await Promise.all(c.toolIds.map((id) => ctx.db.get(id)))).filter(
          (t): t is Doc<"tools"> => t !== null && t.status === "published",
        );
        return {
          id: c._id,
          name: c.name,
          description: c.description ?? null,
          updatedAt: c.updatedAt,
          tools: await Promise.all(tools.map((t) => toCard(ctx, t))),
        };
      }),
    );
  },
});

/** Lightweight membership view for "add to collection" menus. */
export const collectionsForTool = query({
  args: { toolId: v.id("tools") },
  handler: async (ctx, { toolId }) => {
    const user = await currentUser(ctx);
    if (user === null) return [];
    const rows = await ctx.db
      .query("collections")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(MAX_COLLECTIONS);
    return rows.map((c) => ({ id: c._id, name: c.name, hasTool: c.toolIds.includes(toolId), size: c.toolIds.length }));
  },
});

export const createCollection = mutation({
  args: { name: v.string(), description: v.optional(v.string()), toolId: v.optional(v.id("tools")) },
  returns: v.id("collections"),
  handler: async (ctx, { name, description, toolId }) => {
    const userId = await requireUserId(ctx);
    const existing = await ctx.db
      .query("collections")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(MAX_COLLECTIONS + 1);
    if (existing.length >= MAX_COLLECTIONS) invalid(`You can have up to ${MAX_COLLECTIONS} collections.`);
    const toolIds: Id<"tools">[] = [];
    if (toolId) {
      const tool = await ctx.db.get(toolId);
      if (tool === null || tool.status !== "published") invalid("Tool not found.");
      toolIds.push(toolId);
    }
    const now = Date.now();
    return await ctx.db.insert("collections", {
      userId,
      name: cleanName(name),
      description: cleanDescription(description),
      toolIds,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateCollection = mutation({
  args: { id: v.id("collections"), name: v.string(), description: v.optional(v.string()) },
  handler: async (ctx, { id, name, description }) => {
    const userId = await requireUserId(ctx);
    await ownCollection(ctx, id, userId);
    await ctx.db.patch(id, { name: cleanName(name), description: cleanDescription(description), updatedAt: Date.now() });
  },
});

export const deleteCollection = mutation({
  args: { id: v.id("collections") },
  handler: async (ctx, { id }) => {
    const userId = await requireUserId(ctx);
    await ownCollection(ctx, id, userId);
    await ctx.db.delete(id);
  },
});

export const setToolInCollection = mutation({
  args: { id: v.id("collections"), toolId: v.id("tools"), present: v.boolean() },
  handler: async (ctx, { id, toolId, present }) => {
    const userId = await requireUserId(ctx);
    const collection = await ownCollection(ctx, id, userId);
    const has = collection.toolIds.includes(toolId);
    if (present === has) return;
    if (present) {
      const tool = await ctx.db.get(toolId);
      if (tool === null || tool.status !== "published") invalid("Tool not found.");
      if (collection.toolIds.length >= MAX_TOOLS_PER_COLLECTION) {
        invalid(`A collection can hold up to ${MAX_TOOLS_PER_COLLECTION} tools.`);
      }
    }
    await ctx.db.patch(id, {
      toolIds: present ? [...collection.toolIds, toolId] : collection.toolIds.filter((t) => t !== toolId),
      updatedAt: Date.now(),
    });
  },
});

// ── Saved stacks ───────────────────────────────────────────

export const listStacks = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (user === null) return [];
    const rows = await ctx.db
      .query("savedStacks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(MAX_STACKS);
    return rows.map((s) => ({
      id: s._id,
      name: s.name,
      description: s.description ?? null,
      tier: s.tier ?? null,
      layers: s.layers,
      updatedAt: s.updatedAt,
    }));
  },
});

export const saveStack = mutation({
  args: {
    id: v.optional(v.id("savedStacks")),
    name: v.string(),
    description: v.optional(v.string()),
    tier: v.optional(v.string()),
    layers: v.array(stackLayerValidator),
  },
  returns: v.id("savedStacks"),
  handler: async (ctx, { id, name, description, tier, layers }) => {
    const userId = await requireUserId(ctx);
    if (layers.length === 0) invalid("A stack needs at least one tool.");
    if (layers.length > MAX_LAYERS) invalid(`A stack can have up to ${MAX_LAYERS} layers.`);
    const cleanLayers = [];
    for (const layer of layers) {
      const role = cleanName(layer.role, "Layer name");
      const slug = layer.toolSlug.trim().toLowerCase();
      if (!SLUG_RE.test(slug)) invalid("Invalid tool in stack.");
      const tool = await ctx.db
        .query("tools")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (tool === null || tool.status !== "published") invalid(`Unknown tool "${slug}".`);
      cleanLayers.push({ role, toolSlug: slug });
    }
    const cleanTier = tier?.trim().slice(0, 40) || undefined;
    const now = Date.now();
    if (id) {
      const existing = await ctx.db.get(id);
      if (existing === null || existing.userId !== userId) invalid("Stack not found.");
      await ctx.db.patch(id, {
        name: cleanName(name),
        description: cleanDescription(description),
        tier: cleanTier,
        layers: cleanLayers,
        updatedAt: now,
      });
      return id;
    }
    const count = (
      await ctx.db
        .query("savedStacks")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .take(MAX_STACKS + 1)
    ).length;
    if (count >= MAX_STACKS) invalid(`You can save up to ${MAX_STACKS} stacks.`);
    return await ctx.db.insert("savedStacks", {
      userId,
      name: cleanName(name),
      description: cleanDescription(description),
      tier: cleanTier,
      layers: cleanLayers,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const deleteStack = mutation({
  args: { id: v.id("savedStacks") },
  handler: async (ctx, { id }) => {
    const userId = await requireUserId(ctx);
    const stack = await ctx.db.get(id);
    if (stack === null || stack.userId !== userId) invalid("Stack not found.");
    await ctx.db.delete(id);
  },
});
