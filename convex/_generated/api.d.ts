/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as auth from "../auth.js";
import type * as catalog from "../catalog.js";
import type * as data_categories from "../data/categories.js";
import type * as data_index from "../data/index.js";
import type * as data_tools_build from "../data/tools_build.js";
import type * as data_tools_connect from "../data/tools_connect.js";
import type * as data_tools_operate from "../data/tools_operate.js";
import type * as data_tools_ship from "../data/tools_ship.js";
import type * as data_types from "../data/types.js";
import type * as lib_access from "../lib/access.js";
import type * as library from "../library.js";
import type * as seed from "../seed.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  auth: typeof auth;
  catalog: typeof catalog;
  "data/categories": typeof data_categories;
  "data/index": typeof data_index;
  "data/tools_build": typeof data_tools_build;
  "data/tools_connect": typeof data_tools_connect;
  "data/tools_operate": typeof data_tools_operate;
  "data/tools_ship": typeof data_tools_ship;
  "data/types": typeof data_types;
  "lib/access": typeof lib_access;
  library: typeof library;
  seed: typeof seed;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authUsername: import("@convex-dev/auth/components/username/_generated/component.js").ComponentApi<"authUsername">;
};
