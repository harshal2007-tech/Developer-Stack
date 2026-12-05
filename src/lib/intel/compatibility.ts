import { INTEGRATIONS, integrationBetween, type Integration } from "@/data/integrations";
import { BUNDLED, ROLES, rolesOf, type RoleId } from "@/data/roles";

// Evidence-based compatibility: an integration is only "documented" when an
// official page says so (src/data/integrations.ts). The absence of a page is
// reported as "no documented integration", never as "incompatible".

export type PairStatus = "documented" | "overlap" | "none";

export type PairResult = {
  a: string;
  b: string;
  status: PairStatus;
  integration?: Integration;
  sharedRoles: RoleId[];
};

export type Overlap = {
  role: RoleId;
  tools: string[];
  /** Documented integrations among the overlapping tools (e.g. Supabase + Clerk). */
  explainedBy: Integration[];
  /** True when documented integrations connect every overlapping tool. */
  explained: boolean;
  /** Tools not covered by any documented integration with the others. */
  unexplainedTools: string[];
  notes: string[];
};

export type CompatibilityReport = {
  tools: string[];
  pairs: PairResult[];
  overlaps: Overlap[];
  roles: { role: RoleId; tools: string[] }[];
  suggestions: { tool: string; integration: Integration }[];
};

export function analyzeCompatibility(input: string[]): CompatibilityReport {
  const tools = [...new Set(input)];
  const pairs: PairResult[] = [];
  for (let i = 0; i < tools.length; i++) {
    for (let j = i + 1; j < tools.length; j++) {
      const a = tools[i];
      const b = tools[j];
      const integration = integrationBetween(a, b);
      const sharedRoles = rolesOf(a).filter((r) => ROLES[r].exclusive && rolesOf(b).includes(r));
      pairs.push({ a, b, integration, sharedRoles, status: integration ? "documented" : sharedRoles.length ? "overlap" : "none" });
    }
  }

  const byRole = new Map<RoleId, string[]>();
  for (const t of tools) for (const r of rolesOf(t)) byRole.set(r, [...(byRole.get(r) ?? []), t]);

  const overlaps: Overlap[] = [];
  for (const [role, members] of byRole) {
    if (members.length < 2 || !ROLES[role].exclusive) continue;
    const explainedBy: Integration[] = [];
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const found = integrationBetween(members[i], members[j]);
        if (found) explainedBy.push(found);
      }
    }
    const notes = members.map((m) => BUNDLED[m]).filter((n): n is string => Boolean(n));
    if (ROLES[role].note) notes.push(ROLES[role].note!);
    // Union-find over documented pairs: explained only if all members connect.
    const parent = new Map(members.map((m) => [m, m]));
    const find = (x: string): string => (parent.get(x) === x ? x : find(parent.get(x)!));
    for (const i of explainedBy) parent.set(find(i.a), find(i.b));
    const roots = new Set(members.map(find));
    const covered = new Set(explainedBy.flatMap((i) => [i.a, i.b]));
    overlaps.push({
      role,
      tools: members,
      explainedBy,
      explained: roots.size === 1,
      unexplainedTools: roots.size === 1 ? [] : members.filter((m) => !covered.has(m)),
      notes,
    });
  }

  // Documented integrations from the selection to tools that are not selected.
  const selected = new Set(tools);
  const suggestions: CompatibilityReport["suggestions"] = [];
  for (const integration of INTEGRATIONS) {
    const inA = selected.has(integration.a);
    const inB = selected.has(integration.b);
    if (inA !== inB) suggestions.push({ tool: inA ? integration.b : integration.a, integration });
  }

  return {
    tools,
    pairs,
    overlaps,
    roles: [...byRole.entries()].map(([role, members]) => ({ role, tools: members })),
    suggestions,
  };
}
