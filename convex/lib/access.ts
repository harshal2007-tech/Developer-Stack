import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type Ctx = QueryCtx | MutationCtx;

/**
 * Admins are configured on the deployment, never in client code:
 *   npx convex env set ADMIN_USERNAMES "alice,bob"
 * Usernames are compared case-insensitively.
 */
export function adminUsernames(): Set<string> {
  const raw = process.env.ADMIN_USERNAMES ?? "";
  return new Set(
    raw
      .split(",")
      .map((name) => name.trim().toLowerCase())
      .filter((name) => name.length > 0),
  );
}

export function isAdminDoc(user: Doc<"users"> | null): boolean {
  if (!user?.username) return false;
  return adminUsernames().has(user.username.toLowerCase());
}

export async function currentUser(ctx: Ctx): Promise<Doc<"users"> | null> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;
  return await ctx.db.get(userId);
}

export async function requireUserId(ctx: Ctx): Promise<Id<"users">> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) {
    throw new ConvexError({ code: "UNAUTHENTICATED", message: "Sign in to continue." });
  }
  return userId;
}

export async function requireAdmin(ctx: Ctx): Promise<Doc<"users">> {
  const user = await currentUser(ctx);
  if (!isAdminDoc(user)) {
    throw new ConvexError({ code: "FORBIDDEN", message: "Administrator access required." });
  }
  return user!;
}
