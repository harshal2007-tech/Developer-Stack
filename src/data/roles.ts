// The job each tool does in a stack, used to spot overlaps ("two auth
// providers") and gaps in coverage. Editorial classification of catalog tools;
// tools not listed fall back to their category.

export type RoleId =
  | "web-framework"
  | "ui-library"
  | "css"
  | "components"
  | "backend-platform"
  | "server-framework"
  | "runtime"
  | "database"
  | "orm"
  | "vector-db"
  | "cache"
  | "search"
  | "auth"
  | "payments"
  | "hosting"
  | "e2e"
  | "unit-test"
  | "errors"
  | "analytics"
  | "observability"
  | "llm-api"
  | "llm-framework"
  | "linter"
  | "formatter"
  | "ci"
  | "iac"
  | "package-manager"
  | "ai-coding"
  | "automation"
  | "security-scan"
  | "design";

export type Role = { label: string; exclusive: boolean; note?: string };

export const ROLES: Record<RoleId, Role> = {
  "web-framework": { label: "Web framework", exclusive: true },
  "ui-library": { label: "UI library", exclusive: true },
  css: { label: "CSS framework", exclusive: true },
  components: { label: "Component library", exclusive: true, note: "Mixing component libraries usually means two design systems to maintain." },
  "backend-platform": { label: "Backend platform", exclusive: true },
  "server-framework": { label: "Server framework", exclusive: true },
  runtime: { label: "Server runtime", exclusive: true },
  database: { label: "Database", exclusive: false, note: "Several databases can be intentional, e.g. Postgres plus an analytics store." },
  orm: { label: "ORM / query builder", exclusive: true },
  "vector-db": { label: "Vector store", exclusive: true },
  cache: { label: "Cache / key-value", exclusive: true },
  search: { label: "Search engine", exclusive: true },
  auth: { label: "Authentication", exclusive: true },
  payments: { label: "Payments", exclusive: true },
  hosting: { label: "Hosting", exclusive: false, note: "Two hosts can be intentional, e.g. frontend and API deployed separately." },
  e2e: { label: "End-to-end testing", exclusive: true },
  "unit-test": { label: "Unit test runner", exclusive: true },
  errors: { label: "Error monitoring", exclusive: true },
  analytics: { label: "Product analytics", exclusive: true },
  observability: { label: "Logs, metrics & traces", exclusive: false },
  "llm-api": { label: "Model provider", exclusive: false, note: "Several model providers are common for fallback and cost." },
  "llm-framework": { label: "LLM / agent framework", exclusive: true },
  linter: { label: "Linter", exclusive: true },
  formatter: { label: "Formatter", exclusive: true },
  ci: { label: "CI/CD", exclusive: true },
  iac: { label: "Infrastructure as code", exclusive: true },
  "package-manager": { label: "Package manager", exclusive: true },
  "ai-coding": { label: "AI coding assistant", exclusive: false },
  automation: { label: "Workflow automation", exclusive: false },
  "security-scan": { label: "Security scanning", exclusive: false },
  design: { label: "Design tool", exclusive: true },
};

const R = (...roles: RoleId[]) => roles;

export const TOOL_ROLES: Record<string, RoleId[]> = {
  // Frontend
  nextjs: R("web-framework"),
  astro: R("web-framework"),
  nuxt: R("web-framework"),
  sveltekit: R("web-framework"),
  "react-router": R("web-framework"),
  angular: R("web-framework"),
  vite: R("web-framework"),
  react: R("ui-library"),
  vue: R("ui-library"),
  svelte: R("ui-library"),
  solidjs: R("ui-library"),
  htmx: R("ui-library"),
  tailwindcss: R("css"),
  bootstrap: R("css"),
  "shadcn-ui": R("components"),
  mui: R("components"),
  "chakra-ui": R("components"),
  mantine: R("components"),
  "ant-design": R("components"),
  daisyui: R("components"),
  "radix-ui": R("components"),
  // Backend
  convex: R("backend-platform", "database"),
  supabase: R("backend-platform", "database", "auth"),
  firebase: R("backend-platform", "database", "auth", "hosting"),
  appwrite: R("backend-platform", "database", "auth"),
  pocketbase: R("backend-platform", "database", "auth"),
  backendless: R("backend-platform", "database"),
  xano: R("backend-platform", "database"),
  express: R("server-framework"),
  fastify: R("server-framework"),
  nestjs: R("server-framework"),
  hono: R("server-framework"),
  django: R("server-framework"),
  flask: R("server-framework"),
  fastapi: R("server-framework"),
  laravel: R("server-framework"),
  rails: R("server-framework"),
  "spring-boot": R("server-framework"),
  gin: R("server-framework"),
  axum: R("server-framework"),
  nodejs: R("runtime"),
  bun: R("runtime", "package-manager"),
  deno: R("runtime"),
  // Data
  postgresql: R("database"),
  neon: R("database"),
  mysql: R("database"),
  mariadb: R("database"),
  mongodb: R("database"),
  planetscale: R("database"),
  turso: R("database"),
  sqlite: R("database"),
  cockroachdb: R("database"),
  prisma: R("orm"),
  drizzle: R("orm"),
  sqlalchemy: R("orm"),
  redis: R("cache"),
  valkey: R("cache"),
  upstash: R("cache"),
  meilisearch: R("search"),
  typesense: R("search"),
  pgvector: R("vector-db"),
  qdrant: R("vector-db"),
  chroma: R("vector-db"),
  weaviate: R("vector-db"),
  milvus: R("vector-db"),
  // Auth
  clerk: R("auth"),
  auth0: R("auth"),
  "better-auth": R("auth"),
  authjs: R("auth"),
  workos: R("auth"),
  kinde: R("auth"),
  descope: R("auth"),
  logto: R("auth"),
  stytch: R("auth"),
  supertokens: R("auth"),
  keycloak: R("auth"),
  "ory-kratos": R("auth"),
  casdoor: R("auth"),
  zitadel: R("auth"),
  authentik: R("auth"),
  // Payments
  stripe: R("payments"),
  hyperswitch: R("payments"),
  // Hosting
  vercel: R("hosting"),
  netlify: R("hosting"),
  render: R("hosting"),
  railway: R("hosting"),
  "fly-io": R("hosting"),
  cloudflare: R("hosting"),
  aws: R("hosting"),
  "google-cloud": R("hosting"),
  azure: R("hosting"),
  digitalocean: R("hosting"),
  coolify: R("hosting"),
  dokploy: R("hosting"),
  dokku: R("hosting"),
  caprover: R("hosting"),
  "github-pages": R("hosting"),
  // Testing
  playwright: R("e2e"),
  cypress: R("e2e"),
  selenium: R("e2e"),
  webdriverio: R("e2e"),
  vitest: R("unit-test"),
  jest: R("unit-test"),
  // Monitoring
  sentry: R("errors"),
  glitchtip: R("errors"),
  posthog: R("analytics"),
  umami: R("analytics"),
  plausible: R("analytics"),
  matomo: R("analytics"),
  datadog: R("observability"),
  "new-relic": R("observability"),
  grafana: R("observability"),
  signoz: R("observability"),
  "better-stack": R("observability"),
  axiom: R("observability"),
  // AI
  "openai-api": R("llm-api"),
  "anthropic-api": R("llm-api"),
  groq: R("llm-api"),
  openrouter: R("llm-api"),
  "google-ai-studio": R("llm-api"),
  ollama: R("llm-api"),
  langchain: R("llm-framework"),
  llamaindex: R("llm-framework"),
  "vercel-ai-sdk": R("llm-framework"),
  mastra: R("llm-framework"),
  crewai: R("llm-framework"),
  haystack: R("llm-framework"),
  "pydantic-ai": R("llm-framework"),
  cursor: R("ai-coding"),
  "claude-code": R("ai-coding"),
  "github-copilot": R("ai-coding"),
  "openai-codex": R("ai-coding"),
  "gemini-cli": R("ai-coding"),
  cline: R("ai-coding"),
  aider: R("ai-coding"),
  continue: R("ai-coding"),
  opencode: R("ai-coding"),
  goose: R("ai-coding"),
  // Tooling
  eslint: R("linter"),
  prettier: R("formatter"),
  biome: R("linter", "formatter"),
  "github-actions": R("ci"),
  terraform: R("iac"),
  opentofu: R("iac"),
  pulumi: R("iac"),
  pnpm: R("package-manager"),
  n8n: R("automation"),
  zapier: R("automation"),
  make: R("automation"),
  snyk: R("security-scan"),
  semgrep: R("security-scan"),
  figma: R("design"),
  penpot: R("design"),
};

/** Built-in capabilities of all-in-one platforms, used to explain overlaps. */
export const BUNDLED: Record<string, string> = {
  supabase: "Supabase includes Postgres, Auth, Storage and Realtime.",
  firebase: "Firebase includes Firestore, Authentication and Hosting.",
  convex: "Convex includes its own transactional database.",
  appwrite: "Appwrite includes databases, auth, storage and functions.",
  pocketbase: "PocketBase includes an SQLite database and auth in one binary.",
  bun: "Bun is a runtime that also includes a package manager and test runner.",
  biome: "Biome is both a linter and a formatter.",
};

export function rolesOf(slug: string): RoleId[] {
  return TOOL_ROLES[slug] ?? [];
}
