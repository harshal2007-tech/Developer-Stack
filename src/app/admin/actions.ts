"use server";

import { fetchQuery } from "convex/nextjs";
import { updateTag } from "next/cache";
import { api } from "../../../convex/_generated/api";
import { CATALOG_TAG } from "@/lib/catalog";
import { convexAuthNextjsAccessToken } from "@/lib/convexAuth";

/**
 * Invalidates the cached public catalog after an admin edit. Re-checks admin
 * status on the server so this can't be used by anyone else to churn the cache.
 */
export async function refreshCatalog(): Promise<{ ok: boolean }> {
  const token = await convexAuthNextjsAccessToken();
  if (!token) return { ok: false };
  const isAdmin = await fetchQuery(api.admin.isAdmin, {}, { token });
  if (!isAdmin) return { ok: false };
  updateTag(CATALOG_TAG);
  return { ok: true };
}
