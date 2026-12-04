import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import { components } from "../_generated/api";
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

/**
 * The user's username. It is mirrored onto the user row on sign-in, but on the
 * very first sign-up the auth component stores it after `onSignIn` runs, so
 * fall back to the component when the mirror is missing.
 */
export async function usernameOf(ctx: Ctx, user: Doc<"users">): Promise<string | null> {
  if (user.username) return user.username;
  return await ctx.runQuery(components.authUsername.public.getUsername, { userId: user._id });
}

export async function isAdminUser(ctx: Ctx, user: Doc<"users"> | null): Promise<boolean> {
  if (user === null) return false;
  const username = await usernameOf(ctx, user);
  return username !== null && adminUsernames().has(username.toLowerCase());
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
  if (!(await isAdminUser(ctx, user))) {
    throw new ConvexError({ code: "FORBIDDEN", message: "Administrator access required." });
  }
  return user!;
}
