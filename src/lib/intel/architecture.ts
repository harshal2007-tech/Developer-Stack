import { ROLES, rolesOf, type RoleId } from "@/data/roles";

// Places each tool of a stack in an architectural tier, using its role (or
// its category when no role is recorded), for the Architecture Visualizer.

export type TierId = "frontend" | "backend" | "data" | "services" | "operations";

export const TIERS: { id: TierId; label: string; blurb: string }[] = [
  { id: "frontend", label: "Frontend", blurb: "What runs in the browser and renders pages" },
  { id: "backend", label: "Backend & API", blurb: "Business logic, APIs and server code" },
  { id: "data", label: "Data", blurb: "Databases, caches, search and vectors" },
  { id: "services", label: "Third-party services", blurb: "Auth, payments, AI and other APIs" },
  { id: "operations", label: "Delivery & operations", blurb: "Hosting, CI, testing, monitoring and tooling" },
];

const ROLE_TIER: Record<RoleId, TierId> = {
  "web-framework": "frontend",
  "ui-library": "frontend",
  css: "frontend",
  components: "frontend",
  "backend-platform": "backend",
  "server-framework": "backend",
  runtime: "backend",
  orm: "backend",
  "llm-framework": "backend",
  database: "data",
  "vector-db": "data",
  cache: "data",
  search: "data",
  auth: "services",
  payments: "services",
  "llm-api": "services",
  analytics: "services",
  automation: "services",
  hosting: "operations",
  e2e: "operations",
  "unit-test": "operations",
  errors: "operations",
  observability: "operations",
  linter: "operations",
  formatter: "operations",
  ci: "operations",
  iac: "operations",
  "package-manager": "operations",
  "ai-coding": "operations",
  "security-scan": "operations",
  design: "operations",
};

const CATEGORY_TIER: Record<string, TierId> = {
  frontend: "frontend",
  "ui-ux-design": "operations",
  backend: "backend",
  database: "data",
  authentication: "services",
  "api-integration": "services",
  "ai-chatbots": "services",
  "ai-models": "services",
  "ai-agents": "backend",
};

export type DiagramNode = { slug: string; name: string; accent: string; tier: TierId; also: string[] };

export function placeTools(tools: { slug: string; name: string; accent: string; categories: string[] }[]): DiagramNode[] {
  return tools.map((t) => {
    const roles = rolesOf(t.slug);
    const tier = roles.length ? ROLE_TIER[roles[0]] : (CATEGORY_TIER[t.categories[0]] ?? "operations");
    const also = roles.slice(1).map((r) => ROLES[r].label);
    return { slug: t.slug, name: t.name, accent: t.accent, tier, also };
  });
}

const id = (s: string) => s.replace(/[^a-zA-Z0-9]/g, "_");
const label = (s: string) => s.replace(/["[\]{}()<>]/g, "");

export function toMermaid(nodes: DiagramNode[]): string {
  const lines = ["flowchart TB", '  users(["Users: browser or mobile app"])'];
  const present = TIERS.filter((t) => nodes.some((n) => n.tier === t.id));
  for (const tier of present) {
    lines.push(`  subgraph ${tier.id}["${tier.label}"]`);
    for (const n of nodes.filter((x) => x.tier === tier.id)) {
      lines.push(`    ${id(n.slug)}["${label(n.name)}${n.also.length ? `<br/><small>${label(n.also.join(", "))}</small>` : ""}"]`);
    }
    lines.push("  end");
  }
  const has = (t: TierId) => present.some((p) => p.id === t);
  const first = has("frontend") ? "frontend" : has("backend") ? "backend" : null;
  if (first) lines.push(`  users --> ${first}`);
  if (has("frontend") && has("backend")) lines.push("  frontend --> backend");
  const app = has("backend") ? "backend" : has("frontend") ? "frontend" : null;
  if (app && has("data")) lines.push(`  ${app} --> data`);
  if (app && has("services")) lines.push(`  ${app} --> services`);
  if (has("operations") && app) lines.push(`  operations -. deploys and monitors .-> ${app}`);
  return lines.join("\n");
}
