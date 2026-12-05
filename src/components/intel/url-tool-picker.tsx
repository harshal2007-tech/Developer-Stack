"use client";

import { useMemo } from "react";
import type { SlimTool } from "@/lib/slim";
import { ToolPicker } from "../tool-picker";
import { useToolsParam } from "./compatibility-checker";

/** Picker bound to a URL parameter; the server renders the result. */
export function UrlToolPicker({
  tools,
  max,
  label,
  param = "tools",
  placeholder,
}: {
  tools: SlimTool[];
  max: number;
  label: string;
  param?: string;
  placeholder?: string;
}) {
  const known = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);
  const [value, setValue] = useToolsParam(known, max, param);
  return <ToolPicker tools={tools} value={value} onChange={setValue} max={max} label={label} placeholder={placeholder} />;
}
