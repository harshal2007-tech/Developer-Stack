import { setupFor, type SetupInfo } from "@/data/setup";
import { rolesOf } from "@/data/roles";
import type { SlimTool } from "@/lib/slim";
import { LICENSE_TYPE_LABEL, PRICING_MODEL_LABEL } from "@/lib/utils";
import { TIERS, placeTools, toMermaid } from "./architecture";
import { analyzeCompatibility } from "./compatibility";

// Turns a stack into a starter plan. Everything here comes from the verified
// knowledge bases; tools without setup data are listed with a pointer to docs.

export const KB_CHECKED = "2026-12-05";

export type BlueprintStep = { tool: SlimTool; tier: string; setup: SetupInfo | undefined };

export type Blueprint = {
  name: string;
  steps: BlueprintStep[];
  env: { name: string; purpose: string; tool: string }[];
  files: { path: string; tool: string }[];
  integrations: { a: string; b: string; url: string; summary: string }[];
  mermaid: string;
};

export function buildBlueprint(name: string, tools: SlimTool[]): Blueprint {
  const nodes = placeTools(tools);
  const tierIndex = (slug: string) => TIERS.findIndex((t) => t.id === nodes.find((n) => n.slug === slug)?.tier);
  // Scaffold the app first and deploy last; everything else follows the tiers.
  const rank = (t: SlimTool) => {
    const roles = rolesOf(t.slug);
    if (roles.includes("web-framework")) return -1;
    if (roles.includes("hosting")) return 99;
    return tierIndex(t.slug);
  };
  const ordered = [...tools].sort((a, b) => rank(a) - rank(b));
  const steps = ordered.map((tool) => ({
    tool,
    tier: TIERS.find((t) => t.id === nodes.find((n) => n.slug === tool.slug)?.tier)?.label ?? "",
    setup: setupFor(tool.slug),
  }));

  const env: Blueprint["env"] = [];
  const files: Blueprint["files"] = [];
  for (const s of steps) {
    for (const v of s.setup?.envVars ?? []) if (!env.some((e) => e.name === v.name)) env.push({ ...v, tool: s.tool.name });
    for (const f of s.setup?.files ?? []) if (!files.some((x) => x.path === f)) files.push({ path: f, tool: s.tool.name });
  }

  const report = analyzeCompatibility(tools.map((t) => t.slug));
  const nameOf = (slug: string) => tools.find((t) => t.slug === slug)?.name ?? slug;
  const integrations = report.pairs
    .filter((p) => p.integration)
    .map((p) => ({ a: nameOf(p.a), b: nameOf(p.b), url: p.integration!.url, summary: p.integration!.summary }));

  return { name, steps, env, files, integrations, mermaid: toMermaid(nodes) };
}

export function envExample(bp: Blueprint) {
  if (!bp.env.length) return "# No environment variables are listed in the quickstarts for this stack.\n";
  const lines = ["# Environment variables named in each tool's official quickstart.", "# Fill in real values locally; never commit this file with secrets.", ""];
  let last = "";
  for (const e of bp.env) {
    if (e.tool !== last) {
      if (last) lines.push("");
      lines.push(`# ── ${e.tool} ──`);
      last = e.tool;
    }
    // Comments go on their own line: inline comments after "=" are parsed
    // differently by different dotenv loaders.
    if (e.purpose) lines.push(`# ${e.purpose}`);
    lines.push(`${e.name}=`);
  }
  return lines.join("\n") + "\n";
}

export function readme(bp: Blueprint) {
  const out: string[] = [];
  out.push(`# ${bp.name}`, "");
  out.push(
    `Starter blueprint generated with Developer AI Stack. Commands and environment variable names are copied from each tool's official documentation (checked ${KB_CHECKED}); review them before running.`,
    "",
  );
  out.push("## Stack", "", "| Layer | Tool | License | Pricing | Docs |", "| --- | --- | --- | --- | --- |");
  for (const s of bp.steps) {
    const license = s.tool.license ?? LICENSE_TYPE_LABEL[s.tool.licenseType];
    out.push(`| ${s.tier} | ${s.tool.name} | ${license} | ${PRICING_MODEL_LABEL[s.tool.pricingModel]} | ${s.setup?.docsUrl ?? s.tool.officialUrl} |`);
  }
  out.push("", "## Architecture", "", "```mermaid", bp.mermaid, "```", "");
  out.push("## Setup", "");
  bp.steps.forEach((s, i) => {
    out.push(`### ${i + 1}. ${s.tool.name}`, "");
    if (s.setup) {
      out.push(`Official guide: ${s.setup.docsUrl}`, "");
      if (s.setup.commands.length) out.push("```bash", ...s.setup.commands, "```", "");
      if (s.setup.notes) out.push(`> ${s.setup.notes}`, "");
    } else {
      out.push(`No verified setup commands yet — follow the official site: ${s.tool.officialUrl}`, "");
    }
  });
  out.push("## Environment variables", "", "Create a local env file (for example `.env.local`) and keep it out of version control:", "", "```dotenv", envExample(bp).trimEnd(), "```", "");
  if (bp.files.length) {
    out.push("## Files the quickstarts create", "");
    for (const f of bp.files) out.push(`- \`${f.path}\` (${f.tool})`);
    out.push("");
  }
  if (bp.integrations.length) {
    out.push("## Documented integrations", "");
    for (const i of bp.integrations) out.push(`- **${i.a} + ${i.b}** — ${i.summary} ${i.url}`);
    out.push("");
  }
  out.push("## Before you launch", "", "- Run through a production readiness checklist (security headers, backups, monitoring, error tracking).", "- Confirm current pricing on each vendor's site.", "- Check licenses of every dependency you ship.", "");
  return out.join("\n");
}

export function blueprintJson(bp: Blueprint) {
  return JSON.stringify(
    {
      name: bp.name,
      knowledgeBaseChecked: KB_CHECKED,
      stack: bp.steps.map((s) => ({
        tool: s.tool.slug,
        name: s.tool.name,
        layer: s.tier,
        license: s.tool.license ?? s.tool.licenseType,
        pricingModel: s.tool.pricingModel,
        docs: s.setup?.docsUrl ?? null,
        commands: s.setup?.commands ?? [],
      })),
      env: bp.env.map((e) => ({ name: e.name, purpose: e.purpose, tool: e.tool })),
      files: bp.files,
      integrations: bp.integrations,
      mermaid: bp.mermaid,
    },
    null,
    2,
  );
}
