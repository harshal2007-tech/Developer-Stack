import { BUILD_TOOLS } from "./tools_build";
import { CONNECT_TOOLS } from "./tools_connect";
import { OPERATE_TOOLS } from "./tools_operate";
import { SHIP_TOOLS } from "./tools_ship";
import type { ToolSeed } from "./types";

export type { ToolSeed } from "./types";
export { CATEGORIES } from "./categories";

export const TOOLS: ToolSeed[] = [
  ...BUILD_TOOLS,
  ...SHIP_TOOLS,
  ...CONNECT_TOOLS,
  ...OPERATE_TOOLS,
];

/** Date the catalog links and facts were last checked (ISO). */
export const CATALOG_VERIFIED_AT = "2026-12-04";
