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
import type * as collections from "../collections.js";
import type * as crons from "../crons.js";
import type * as data_categories from "../data/categories.js";
import type * as data_enrichment from "../data/enrichment.js";
import type * as data_helpers from "../data/helpers.js";
import type * as data_index from "../data/index.js";
import type * as data_tools_ai from "../data/tools_ai.js";
import type * as data_tools_build from "../data/tools_build.js";
import type * as data_tools_connect from "../data/tools_connect.js";
import type * as data_tools_data_api from "../data/tools_data_api.js";
import type * as data_tools_frameworks from "../data/tools_frameworks.js";
import type * as data_tools_mcp_cli from "../data/tools_mcp_cli.js";
import type * as data_tools_operate from "../data/tools_operate.js";
import type * as data_tools_ops_learn from "../data/tools_ops_learn.js";
import type * as data_tools_ship from "../data/tools_ship.js";
import type * as data_types from "../data/types.js";
import type * as lib_access from "../lib/access.js";
import type * as library from "../library.js";
import type * as repos from "../repos.js";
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
  collections: typeof collections;
  crons: typeof crons;
  "data/categories": typeof data_categories;
  "data/enrichment": typeof data_enrichment;
  "data/helpers": typeof data_helpers;
  "data/index": typeof data_index;
  "data/tools_ai": typeof data_tools_ai;
  "data/tools_build": typeof data_tools_build;
  "data/tools_connect": typeof data_tools_connect;
  "data/tools_data_api": typeof data_tools_data_api;
  "data/tools_frameworks": typeof data_tools_frameworks;
  "data/tools_mcp_cli": typeof data_tools_mcp_cli;
  "data/tools_operate": typeof data_tools_operate;
  "data/tools_ops_learn": typeof data_tools_ops_learn;
  "data/tools_ship": typeof data_tools_ship;
  "data/types": typeof data_types;
  "lib/access": typeof lib_access;
  library: typeof library;
  repos: typeof repos;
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
