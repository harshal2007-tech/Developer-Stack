// Category definitions. `icon` is a lucide-react icon name rendered by the UI.
// Colours are paired Sanzo Wada combinations from colors.elwyn.co, deepened for
// contrast on warm paper. The primary drives the category wash and rules; the
// companion tone is reserved for small markers and logo tiles.
export type CategorySeed = {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  intro: string;
  icon: string;
  accent: string;
  order: number;
};

export const CATEGORIES: CategorySeed[] = [
  {
    slug: "frontend",
    name: "Frontend",
    shortName: "Frontend",
    description: "Frameworks, build tools and UI kits for the part users see.",
    intro:
      "Frameworks, build tools, styling systems and component libraries for building fast, accessible interfaces — plus AI builders that generate frontend code for you.",
    icon: "layout-template",
    accent: "#163A75",
    order: 1,
  },
  {
    slug: "backend",
    name: "Backend",
    shortName: "Backend",
    description: "Backend-as-a-service, app hosting and server platforms.",
    intro:
      "Backend-as-a-service platforms, app hosting and server tooling that handle data, APIs, auth and business logic so you can ship faster.",
    icon: "server",
    accent: "#12603A",
    order: 2,
  },
  {
    slug: "ui-ux-design",
    name: "UI/UX Design",
    shortName: "UI/UX",
    description: "Design, prototyping and AI interface generation tools.",
    intro:
      "Design tools for wireframing, prototyping and handing off interfaces, including AI tools that turn prompts into editable UI.",
    icon: "pen-tool",
    accent: "#C94F6D",
    order: 3,
  },
  {
    slug: "testing-qa",
    name: "Testing & QA",
    shortName: "Testing",
    description: "Unit, end-to-end, API, visual and load testing.",
    intro:
      "Test runners, browser automation, API clients, visual regression and load testing tools that catch bugs before your users do.",
    icon: "flask-conical",
    accent: "#A84A18",
    order: 4,
  },
  {
    slug: "security",
    name: "Security",
    shortName: "Security",
    description: "Code, dependency, secret and runtime security scanning.",
    intro:
      "Static analysis, dependency and container scanning, secret detection and dynamic testing tools that help you ship code without known vulnerabilities.",
    icon: "shield-check",
    accent: "#A80E2C",
    order: 5,
  },
  {
    slug: "deployment",
    name: "Deployment",
    shortName: "Deploy",
    description: "Hosting, edge platforms and cloud providers.",
    intro:
      "Hosting platforms and cloud providers for putting frontends, APIs, containers and databases into production.",
    icon: "rocket",
    accent: "#00756D",
    order: 6,
  },
  {
    slug: "database",
    name: "Database",
    shortName: "Database",
    description: "Relational, document, key-value and serverless databases.",
    intro:
      "Relational, document, key-value and serverless databases — managed and self-hosted — for storing your application's data.",
    icon: "database",
    accent: "#96305D",
    order: 7,
  },
  {
    slug: "authentication",
    name: "Authentication",
    shortName: "Auth",
    description: "Sign-in, user management and identity platforms.",
    intro:
      "Hosted identity platforms and open-source auth libraries for sign-up, sign-in, sessions, SSO and user management.",
    icon: "key-round",
    accent: "#C85A0A",
    order: 8,
  },
  {
    slug: "api-integration",
    name: "API Integration",
    shortName: "APIs",
    description: "API design, gateways, automation and webhooks.",
    intro:
      "Tools to design, document, test and manage APIs, connect services with workflow automation, and send or receive webhooks and payments.",
    icon: "plug",
    accent: "#303552",
    order: 9,
  },
  {
    slug: "ai-agents",
    name: "AI Agents",
    shortName: "AI Agents",
    description: "AI coding agents, assistants and app builders.",
    intro:
      "AI coding agents and assistants that write, edit, explain and review code — in your editor, terminal or browser.",
    icon: "bot",
    accent: "#844F88",
    order: 10,
  },
  {
    slug: "ai-chatbots",
    name: "AI Chatbots",
    shortName: "Chatbots",
    description: "Platforms and APIs for building conversational AI.",
    intro:
      "Platforms, frameworks and model APIs for building chatbots, support agents and LLM-powered conversational workflows.",
    icon: "message-square",
    accent: "#007A8A",
    order: 11,
  },
  {
    slug: "monitoring",
    name: "Monitoring & Analytics",
    shortName: "Monitoring",
    description: "Error tracking, observability, logs and product analytics.",
    intro:
      "Error tracking, metrics, logs, tracing, uptime and product analytics tools that show you what's happening in production.",
    icon: "activity",
    accent: "#005A99",
    order: 12,
  },
  {
    slug: "maintenance",
    name: "Maintenance & Updates",
    shortName: "Maintenance",
    description: "Dependency updates, CI automation and release tooling.",
    intro:
      "Automated dependency updates, CI pipelines, release and changelog tooling and code-health checks that keep a project healthy over time.",
    icon: "refresh-cw",
    accent: "#555A2E",
    order: 13,
  },
  {
    slug: "ai-models",
    name: "AI Models & Inference",
    shortName: "AI Models",
    description: "Open-weight models, model APIs and local inference engines.",
    intro:
      "Open-weight model families, hosted model APIs and the engines that run them — locally or in production. Licenses differ: some weights are OSI-licensed, others carry usage restrictions.",
    icon: "brain-circuit",
    accent: "#3D0B35",
    order: 14,
  },
  {
    slug: "mcp-servers",
    name: "MCP Servers",
    shortName: "MCP",
    description: "Model Context Protocol servers, SDKs and tooling.",
    intro:
      "The Model Context Protocol ecosystem: official reference servers, vendor MCP servers for databases, browsers and clouds, SDKs for building your own, and tools for testing them.",
    icon: "cable",
    accent: "#3B2F6B",
    order: 15,
  },
  {
    slug: "ai-cli",
    name: "AI CLI & Desktop Agents",
    shortName: "CLI & Desktop",
    description: "Terminal and desktop AI agents, plus LLM command-line tools.",
    intro:
      "Two ways to put AI to work on your machine: terminal agents that edit a repository and run commands, and desktop apps for local chat, models and agent workflows. The list also includes small LLM utilities you can pipe into shell scripts.",
    icon: "terminal",
    accent: "#B8323E",
    order: 16,
  },
  {
    slug: "developer-tools",
    name: "Developer Tools",
    shortName: "Dev Tools",
    description: "Editors, Git hosting, package managers and docs tooling.",
    intro:
      "The everyday toolkit: code editors, Git and code hosting, package managers, monorepo build systems, terminals and documentation site generators.",
    icon: "wrench",
    accent: "#26343A",
    order: 17,
  },
  {
    slug: "learning",
    name: "Groundwork",
    shortName: "Groundwork",
    description: "Free courses, docs, roadmaps and student benefits.",
    intro:
      "Groundwork is where a stack starts: free, reputable places to learn, official documentation, open curricula, university courses, roadmaps, practice platforms and student developer benefits.",
    icon: "graduation-cap",
    accent: "#8A6A0A",
    order: 18,
  },
];
