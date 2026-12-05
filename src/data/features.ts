// The intelligence and discovery features, in one registry so the header,
// command palette, hub page and homepage always list the same set.

export type FeatureGroup = "plan" | "evaluate" | "operate" | "discover";

export type Feature = {
  href: string;
  title: string;
  description: string;
  icon: FeatureIconName;
  group: FeatureGroup;
  /** Extra words the command palette matches on. */
  keywords: string[];
};

export type FeatureIconName =
  | "layers"
  | "file-code"
  | "network"
  | "calculator"
  | "hammer"
  | "columns"
  | "shuffle"
  | "puzzle"
  | "gavel"
  | "badge-check"
  | "heart-pulse"
  | "arrow-right-left"
  | "clipboard-check"
  | "rss"
  | "git-branch"
  | "hand-helping"
  | "webhook"
  | "graduation-cap"
  | "compass"
  | "folder-heart"
  | "route";

/** One accent per group, used by the hub, page headers and cards. */
export const FEATURE_GROUP_ACCENT: Record<FeatureGroup, string> = {
  plan: "#3ecf8e",
  evaluate: "#7cc4f5",
  operate: "#f5b544",
  discover: "#fb7185",
};

export const FEATURE_GROUPS: { id: FeatureGroup; title: string; blurb: string }[] = [
  { id: "plan", title: "Plan a stack", blurb: "From requirements to a stack, diagram, costs and starter blueprint." },
  { id: "evaluate", title: "Evaluate tools", blurb: "Compare side by side and check evidence before you commit." },
  { id: "operate", title: "Run and maintain", blurb: "Keep an existing stack healthy, current and production-ready." },
  { id: "discover", title: "Discover and learn", blurb: "Open source, APIs, contribution and learning paths." },
];

export const FEATURES: Feature[] = [
  {
    href: "/stack-builder",
    title: "Stack Architect",
    description: "Answer a few questions about your project and get a layer-by-layer stack with reasons and alternatives.",
    icon: "layers",
    group: "plan",
    keywords: ["stack builder", "recommend", "tech stack", "architect"],
  },
  {
    href: "/blueprint",
    title: "Blueprint Generator",
    description: "Turn a stack into a starter plan: setup commands, environment variables, folder layout and a README.",
    icon: "file-code",
    group: "plan",
    keywords: ["scaffold", "starter", "readme", "setup", "template"],
  },
  {
    href: "/visualize",
    title: "Architecture Visualizer",
    description: "See how the pieces of a stack connect, and export the diagram as SVG or Mermaid.",
    icon: "network",
    group: "plan",
    keywords: ["diagram", "architecture", "mermaid", "svg"],
  },
  {
    href: "/cost",
    title: "Cost Calculator",
    description: "Estimate monthly costs from official plan prices, with the source and date for every number.",
    icon: "calculator",
    group: "plan",
    keywords: ["pricing", "budget", "estimate", "monthly"],
  },
  {
    href: "/build-vs-buy",
    title: "Build vs Buy Advisor",
    description: "Weigh building a capability yourself against a managed service or a self-hosted open-source project.",
    icon: "hammer",
    group: "plan",
    keywords: ["make or buy", "self-host", "decision"],
  },
  {
    href: "/compare",
    title: "Comparison Lab",
    description: "Put up to four tools side by side: pricing, license, hosting, GitHub activity and trade-offs.",
    icon: "columns",
    group: "evaluate",
    keywords: ["compare", "versus", "vs", "side by side"],
  },
  {
    href: "/alternatives",
    title: "Alternatives Finder",
    description: "Find replacements for a tool that match your constraints, such as open source or self-hostable.",
    icon: "shuffle",
    group: "evaluate",
    keywords: ["replace", "similar", "instead of"],
  },
  {
    href: "/compatibility",
    title: "Compatibility Checker",
    description: "Check which tools in a stack have officially documented integrations, and where roles overlap.",
    icon: "puzzle",
    group: "evaluate",
    keywords: ["integration", "works with", "conflict"],
  },
  {
    href: "/licenses",
    title: "License Awareness",
    description: "Understand what each license allows, and scan a stack for copyleft, source-available or model terms.",
    icon: "gavel",
    group: "evaluate",
    keywords: ["license", "agpl", "gpl", "mit", "apache", "bsl", "sspl", "legal"],
  },
  {
    href: "/trust",
    title: "Trust & Verification",
    description: "How every listing is sourced and verified, how fresh the data is, and where it came from.",
    icon: "badge-check",
    group: "evaluate",
    keywords: ["methodology", "sources", "verified", "freshness"],
  },
  {
    href: "/health",
    title: "Stack Health Monitor",
    description: "Track maintenance signals for the projects you depend on: activity, releases and archive status.",
    icon: "heart-pulse",
    group: "operate",
    keywords: ["maintenance", "abandoned", "archived", "activity", "risk"],
  },
  {
    href: "/migrate",
    title: "Migration Assistant",
    description: "Step-by-step checklists for common migrations, built from each project's official guide.",
    icon: "arrow-right-left",
    group: "operate",
    keywords: ["migrate", "switch", "move from", "upgrade"],
  },
  {
    href: "/readiness",
    title: "Production Readiness",
    description: "A launch checklist for security, reliability, testing and compliance, matched against your stack.",
    icon: "clipboard-check",
    group: "operate",
    keywords: ["launch", "checklist", "production", "go live"],
  },
  {
    href: "/releases",
    title: "Release Feed",
    description: "The latest releases across the open-source projects in the catalog, straight from GitHub.",
    icon: "rss",
    group: "operate",
    keywords: ["changelog", "new version", "updates"],
  },
  {
    href: "/open-source",
    title: "Open Source Explorer",
    description: "Browse open-source projects with live GitHub stars, activity, releases and license data.",
    icon: "git-branch",
    group: "discover",
    keywords: ["github", "oss", "repositories", "stars"],
  },
  {
    href: "/contribute",
    title: "Contribution Finder",
    description: "Find projects with open good-first-issue and help-wanted work, by language and category.",
    icon: "hand-helping",
    group: "discover",
    keywords: ["good first issue", "contribute", "open source", "help wanted"],
  },
  {
    href: "/apis",
    title: "API Discovery",
    description: "Discover API tools and standards, and try public HTTP APIs in a browser-side playground.",
    icon: "webhook",
    group: "discover",
    keywords: ["api", "rest", "playground", "http", "request"],
  },
  {
    href: "/workflows",
    title: "Developer Workflows",
    description: "Step-by-step build sequences — tools, order of work, docs, security and deployment for common projects.",
    icon: "route",
    group: "plan",
    keywords: ["workflow", "guide", "how to", "steps", "tutorial", "deploy", "saas", "chatbot", "portfolio", "auth", "database"],
  },
  {
    href: "/learn",
    title: "Learning Hub",
    description: "Learning paths that link free courses with the official getting-started docs of each tool.",
    icon: "graduation-cap",
    group: "discover",
    keywords: ["learn", "course", "tutorial", "docs", "roadmap"],
  },
  {
    href: "/start",
    title: "Beginner Guide",
    description: "New to building software? A plain-language walk-through of what a web app needs, step by step.",
    icon: "compass",
    group: "discover",
    keywords: ["beginner", "getting started", "new", "first app"],
  },
  {
    href: "/collections",
    title: "Collections & Saved Stacks",
    description: "Group tools into your own collections and keep the stacks you design. Requires a free account.",
    icon: "folder-heart",
    group: "discover",
    keywords: ["save", "list", "favorites", "my stacks"],
  },
];

export function featuresIn(group: FeatureGroup) {
  return FEATURES.filter((f) => f.group === group);
}
