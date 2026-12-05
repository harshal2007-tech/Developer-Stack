import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { requireAdmin } from "./lib/access";
import {
  hostingValidator,
  licenseTypeValidator,
  pricingModelValidator,
  pricingValidator,
  toolKindValidator,
  toolStatusValidator,
  verificationValidator,
} from "./schema";

// Every function in this module calls requireAdmin first. Authorization is
// enforced here on the server; the admin UI is only a convenience.

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const MAX_LIST = 30;

function invalid(message: string): never {
  throw new ConvexError({ code: "INVALID", message });
}

function cleanText(value: string, field: string, max: number, required = true): string {
  const text = value.trim();
  if (required && text.length === 0) invalid(`${field} is required.`);
  if (text.length > max) invalid(`${field} must be ${max} characters or fewer.`);
  return text;
}

function cleanUrl(value: string | undefined, field: string, required = false): string | undefined {
  const raw = value?.trim() ?? "";
  if (raw.length === 0) {
    if (required) invalid(`${field} is required.`);
    return undefined;
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    invalid(`${field} must be a valid URL.`);
  }
  // Only https links are allowed so nothing like javascript: can reach an href.
  if (url.protocol !== "https:") invalid(`${field} must start with https://`);
  if (raw.length > 500) invalid(`${field} is too long.`);
  return url.toString();
}

function cleanList(values: string[], field: string, maxItems = MAX_LIST, maxLen = 200): string[] {
  const list = values.map((s) => s.trim()).filter((s) => s.length > 0);
  if (list.length > maxItems) invalid(`${field} can have at most ${maxItems} items.`);
  for (const item of list) if (item.length > maxLen) invalid(`An item in ${field} is too long.`);
  return [...new Set(list)];
}

async function requireCategories(ctx: MutationCtx, slugs: string[]) {
  if (slugs.length === 0) invalid("Choose at least one category.");
  for (const slug of slugs) {
    const cat = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (cat === null) invalid(`Unknown category "${slug}".`);
  }
}

export const isAdmin = query({
  args: {},
  handler: async (ctx) => {
    try {
      await requireAdmin(ctx);
      return true;
    } catch {
      return false;
    }
  },
});

export const listTools = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const tools = await ctx.db.query("tools").collect();
    tools.sort((a, b) => a.name.localeCompare(b.name));
    return tools.map((t) => ({
      id: t._id,
      slug: t.slug,
      name: t.name,
      categories: t.categories,
      pricing: t.pricing,
      pricingModel: t.pricingModel ?? null,
      licenseType: t.licenseType ?? null,
      repo: t.repo ?? null,
      status: t.status,
      featured: t.featured,
      verificationStatus: t.verificationStatus,
      lastVerifiedAt: t.lastVerifiedAt,
      updatedAt: t.updatedAt,
    }));
  },
});

export const getTool = query({
  args: { id: v.id("tools") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const tool = await ctx.db.get(id);
    if (tool === null) return null;
    return {
      ...tool,
      logoUrl: tool.logoStorageId ? await ctx.storage.getUrl(tool.logoStorageId) : null,
    };
  },
});

const toolInput = {
  slug: v.string(),
  name: v.string(),
  tagline: v.string(),
  description: v.string(),
  officialUrl: v.string(),
  docsUrl: v.optional(v.string()),
  githubUrl: v.optional(v.string()),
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
  // Pricing and license are separate; the legacy `pricing` / `openSource`
  // fields are derived from these when they are provided.
  pricingModel: v.optional(pricingModelValidator),
  pricingNote: v.optional(v.string()),
  pricingUrl: v.optional(v.string()),
  licenseType: v.optional(licenseTypeValidator),
  license: v.optional(v.string()),
  licenseNote: v.optional(v.string()),
  repo: v.optional(v.string()),
  kind: v.optional(toolKindValidator),
  hosting: v.optional(hostingValidator),
  statusNote: v.optional(v.string()),
};

function legacyPricing(model: Doc<"tools">["pricingModel"]) {
  if (model === "free_forever") return "free" as const;
  if (model === "free_tier" || model === "freemium") return "freemium" as const;
  return "paid" as const;
}

function optionalText(value: string | undefined, field: string, max: number) {
  const text = value?.trim() ?? "";
  if (text.length > max) invalid(`${field} must be ${max} characters or fewer.`);
  return text.length ? text : undefined;
}

export const saveTool = mutation({
  args: { id: v.optional(v.id("tools")), tool: v.object(toolInput) },
  returns: v.id("tools"),
  handler: async (ctx, { id, tool }) => {
    await requireAdmin(ctx);
    const slug = tool.slug.trim().toLowerCase();
    if (!SLUG_RE.test(slug) || slug.length > 60) {
      invalid("Slug must be lowercase letters, numbers and hyphens (max 60).");
    }
    const clash = await ctx.db
      .query("tools")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (clash && clash._id !== id) invalid(`Another tool already uses the slug "${slug}".`);

    const categories = cleanList(tool.categories, "Categories", 6, 40);
    await requireCategories(ctx, categories);
    const alternatives = cleanList(tool.alternatives, "Alternatives", 8, 60).filter((s) => s !== slug);

    const repo = tool.repo?.trim() || undefined;
    if (repo && (!REPO_RE.test(repo) || repo.length > 100)) invalid("Repository must look like owner/name.");

    const now = Date.now();
    const data = {
      slug,
      name: cleanText(tool.name, "Name", 80),
      tagline: cleanText(tool.tagline, "Tagline", 140),
      description: cleanText(tool.description, "Description", 2000),
      officialUrl: cleanUrl(tool.officialUrl, "Official website", true)!,
      docsUrl: cleanUrl(tool.docsUrl, "Documentation URL"),
      githubUrl: cleanUrl(tool.githubUrl, "GitHub URL"),
      categories,
      pricing: tool.pricingModel ? legacyPricing(tool.pricingModel) : tool.pricing,
      openSource: tool.licenseType ? tool.licenseType === "open_source" : tool.openSource,
      pricingModel: tool.pricingModel,
      pricingNote: optionalText(tool.pricingNote, "Pricing note", 200),
      pricingUrl: cleanUrl(tool.pricingUrl, "Pricing URL"),
      licenseType: tool.licenseType,
      license: optionalText(tool.license, "License", 80),
      licenseNote: optionalText(tool.licenseNote, "License note", 300),
      repo,
      kind: tool.kind,
      hosting: tool.hosting,
      statusNote: optionalText(tool.statusNote, "Status note", 300),
      beginnerFriendly: tool.beginnerFriendly,
      aiPowered: tool.aiPowered,
      bestFor: cleanText(tool.bestFor, "Best for", 140),
      features: cleanList(tool.features, "Features"),
      useCases: cleanList(tool.useCases, "Use cases"),
      pros: cleanList(tool.pros, "Advantages"),
      cons: cleanList(tool.cons, "Limitations"),
      alternatives,
      tags: cleanList(tool.tags, "Tags", 20, 40).map((t) => t.toLowerCase()),
      featured: tool.featured,
      status: tool.status,
      updatedAt: now,
      // Catalog refreshes (seed:run with overwrite) skip admin-edited tools.
      editedByAdminAt: now,
    };

    if (id) {
      const existing = await ctx.db.get(id);
      if (existing === null) invalid("Tool not found.");
      // Changing the official link means it must be re-verified.
      const linkChanged = existing.officialUrl !== data.officialUrl;
      await ctx.db.patch(id, {
        ...data,
        ...(linkChanged ? { verificationStatus: "needs_review" as const } : {}),
      });
      return id;
    }
    return await ctx.db.insert("tools", {
      ...data,
      verificationStatus: "needs_review",
      lastVerifiedAt: now,
      createdAt: now,
    });
  },
});

export const deleteTool = mutation({
  args: { id: v.id("tools") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const tool = await ctx.db.get(id);
    if (tool === null) return;
    const [bookmarks, views] = await Promise.all([
      ctx.db.query("bookmarks").withIndex("by_tool", (q) => q.eq("toolId", id)).collect(),
      ctx.db.query("recentViews").withIndex("by_tool", (q) => q.eq("toolId", id)).collect(),
    ]);
    await Promise.all([...bookmarks, ...views].map((row) => ctx.db.delete(row._id)));
    if (tool.logoStorageId) await ctx.storage.delete(tool.logoStorageId);
    await ctx.db.delete(id);
  },
});

export const setFlags = mutation({
  args: {
    id: v.id("tools"),
    featured: v.optional(v.boolean()),
    status: v.optional(toolStatusValidator),
    verificationStatus: v.optional(verificationValidator),
  },
  handler: async (ctx, { id, ...flags }) => {
    await requireAdmin(ctx);
    const now = Date.now();
    const patch: Partial<Doc<"tools">> = { ...flags, updatedAt: now, editedByAdminAt: now };
    if (flags.verificationStatus === "verified") patch.lastVerifiedAt = now;
    await ctx.db.patch(id, patch);
  },
});

export const generateLogoUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

const ALLOWED_LOGO_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export const setLogo = mutation({
  args: { id: v.id("tools"), storageId: v.union(v.id("_storage"), v.null()) },
  handler: async (ctx, { id, storageId }) => {
    await requireAdmin(ctx);
    const tool = await ctx.db.get(id);
    if (tool === null) invalid("Tool not found.");
    if (storageId) {
      const meta = await ctx.db.system.get(storageId);
      // SVG is excluded because it can carry script.
      if (!meta || !ALLOWED_LOGO_TYPES.has(meta.contentType ?? "") || meta.size > 512 * 1024) {
        await ctx.storage.delete(storageId);
        invalid("Logo must be a PNG, JPEG or WebP under 512 KB.");
      }
    }
    if (tool.logoStorageId && tool.logoStorageId !== storageId) {
      await ctx.storage.delete(tool.logoStorageId);
    }
    await ctx.db.patch(id, {
      logoStorageId: storageId ?? undefined,
      updatedAt: Date.now(),
    });
  },
});

export const saveCategory = mutation({
  args: {
    id: v.optional(v.id("categories")),
    category: v.object({
      slug: v.string(),
      name: v.string(),
      shortName: v.string(),
      description: v.string(),
      intro: v.string(),
      icon: v.string(),
      accent: v.string(),
      order: v.number(),
    }),
  },
  returns: v.id("categories"),
  handler: async (ctx, { id, category }) => {
    await requireAdmin(ctx);
    const slug = category.slug.trim().toLowerCase();
    if (!SLUG_RE.test(slug) || slug.length > 40) invalid("Invalid category slug.");
    if (!/^#[0-9a-fA-F]{6}$/.test(category.accent)) invalid("Accent must be a hex color like #8B6CFF.");
    if (!/^[a-z0-9-]{1,40}$/.test(category.icon)) invalid("Icon must be a lucide icon name.");
    const clash = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (clash && clash._id !== id) invalid(`Category "${slug}" already exists.`);
    const data = {
      slug,
      name: cleanText(category.name, "Name", 40),
      shortName: cleanText(category.shortName, "Short name", 20),
      description: cleanText(category.description, "Description", 160),
      intro: cleanText(category.intro, "Intro", 600),
      icon: category.icon,
      accent: category.accent,
      order: category.order,
    };
    if (id) {
      const existing = await ctx.db.get(id);
      if (existing === null) invalid("Category not found.");
      if (existing.slug !== slug) await renameCategoryOnTools(ctx, existing.slug, slug);
      await ctx.db.patch(id, data);
      return id;
    }
    return await ctx.db.insert("categories", data);
  },
});

async function renameCategoryOnTools(ctx: MutationCtx, from: string, to: string) {
  const tools = await ctx.db.query("tools").collect();
  for (const tool of tools) {
    if (tool.categories.includes(from)) {
      await ctx.db.patch(tool._id, {
        categories: tool.categories.map((c) => (c === from ? to : c)),
      });
    }
  }
}

export const listCategories = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("categories").withIndex("by_order").collect();
  },
});

/** Queues an immediate GitHub statistics refresh (same job as the hourly cron). */
export const requestRepoRefresh = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    await ctx.scheduler.runAfter(0, internal.repos.refresh, {});
  },
});

export type AdminToolId = Id<"tools">;
