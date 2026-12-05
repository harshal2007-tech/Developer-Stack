import { fetchQuery } from "convex/nextjs";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "../../convex/_generated/api";
import { slimTools } from "./slim";

// Public catalog reads for Server Components. Cached across requests and tagged
// "catalog" so admin edits can invalidate them (see app/admin/actions.ts).

export const CATALOG_TAG = "catalog";

export async function getCategories() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return await fetchQuery(api.catalog.listCategories, {});
}

export async function getCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getAllTools() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return await fetchQuery(api.catalog.listTools, {});
}

export async function getTool(slug: string) {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return await fetchQuery(api.catalog.getTool, { slug });
}

export async function getSlugs() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return await fetchQuery(api.catalog.listSlugs, {});
}

/** Tools with a GitHub repository and their full snapshot (stars, activity, releases). */
export async function getRepositories() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return await fetchQuery(api.catalog.listRepositories, {});
}

/** The whole catalog in the compact shape interactive features use. */
export async function getSlimTools() {
  const [tools, categories] = await Promise.all([getAllTools(), getCategories()]);
  return slimTools(tools, categories);
}

export type Category = Awaited<ReturnType<typeof getCategories>>[number];
export type ToolCardData = Awaited<ReturnType<typeof getAllTools>>[number];
export type ToolDetail = NonNullable<Awaited<ReturnType<typeof getTool>>>;
export type RepoRow = Awaited<ReturnType<typeof getRepositories>>[number];
