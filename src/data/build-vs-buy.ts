// Build vs buy: what it takes to build each capability yourself, and the
// managed and open-source options in the catalog. Effort is described
// qualitatively from the scope of the work — no invented time estimates.

export type Capability = {
  id: string;
  name: string;
  summary: string;
  /** What you'd have to build and keep running yourself. */
  buildScope: string[];
  complexity: "moderate" | "high" | "very-high";
  /** Building it yourself is not a realistic option (e.g. card processing). */
  neverBuild?: string;
  buy: string[];
  selfHost: string[];
  guide: { label: string; url: string };
};

export const CAPABILITIES: Capability[] = [
  {
    id: "auth",
    name: "Authentication",
    summary: "Sign-up, sign-in, sessions, social login, MFA and account recovery.",
    buildScope: ["Password hashing and breach checks", "Sessions and token rotation", "Email verification and password reset", "MFA and social OAuth providers", "Brute-force protection"],
    complexity: "high",
    buy: ["clerk", "auth0", "workos", "kinde", "stytch"],
    selfHost: ["better-auth", "authjs", "keycloak", "supertokens", "logto", "zitadel"],
    guide: { label: "OWASP Authentication Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html" },
  },
  {
    id: "payments",
    name: "Payments & billing",
    summary: "Taking card payments, subscriptions, invoices and tax.",
    buildScope: ["Card processing and PCI DSS compliance", "Subscription and proration logic", "Invoices, refunds and disputes", "Tax calculation"],
    complexity: "very-high",
    neverBuild: "Processing cards yourself puts your systems in PCI DSS scope. Use a payment processor and build only your own billing rules on top.",
    buy: ["stripe"],
    selfHost: ["lago", "hyperswitch"],
    guide: { label: "PCI Security Standards Council", url: "https://www.pcisecuritystandards.org/" },
  },
  {
    id: "search",
    name: "Search",
    summary: "Fast, typo-tolerant search over your content or products.",
    buildScope: ["Indexing pipeline that stays in sync", "Relevance tuning and typo tolerance", "Faceting and filtering", "Scaling the index"],
    complexity: "moderate",
    buy: [],
    selfHost: ["meilisearch", "typesense", "postgresql"],
    guide: { label: "PostgreSQL: full text search", url: "https://www.postgresql.org/docs/current/textsearch.html" },
  },
  {
    id: "analytics",
    name: "Product analytics",
    summary: "Events, funnels and retention for understanding how people use your app.",
    buildScope: ["Event collection SDKs", "Storage that handles high volume", "Funnel and retention queries", "Dashboards and privacy controls"],
    complexity: "high",
    buy: ["posthog", "logrocket"],
    selfHost: ["posthog", "umami", "plausible", "matomo"],
    guide: { label: "PostHog: product analytics docs", url: "https://posthog.com/docs/product-analytics" },
  },
  {
    id: "errors",
    name: "Error monitoring",
    summary: "Capturing crashes and exceptions with stack traces and alerts.",
    buildScope: ["SDKs for every runtime", "Source-map handling", "Grouping and de-duplication", "Alerting and retention"],
    complexity: "high",
    buy: ["sentry", "better-stack", "new-relic"],
    selfHost: ["sentry", "glitchtip", "signoz"],
    guide: { label: "Sentry: issues", url: "https://docs.sentry.io/product/issues/" },
  },
  {
    id: "notifications",
    name: "Notifications",
    summary: "Email, push, SMS and in-app messages with user preferences.",
    buildScope: ["Multi-channel delivery and retries", "Templates", "User preferences and unsubscribe", "Digesting and rate limits"],
    complexity: "moderate",
    buy: ["novu"],
    selfHost: ["novu", "react-email"],
    guide: { label: "Novu docs", url: "https://docs.novu.co/" },
  },
  {
    id: "workflows",
    name: "Background jobs & workflows",
    summary: "Durable jobs, retries, schedules and long-running processes.",
    buildScope: ["Queues with retries and backoff", "Scheduling", "Durable state for multi-step jobs", "Visibility into failed runs"],
    complexity: "high",
    buy: ["trigger-dev", "pipedream"],
    selfHost: ["temporal", "trigger-dev", "n8n", "airflow"],
    guide: { label: "Temporal: what is Temporal", url: "https://docs.temporal.io/temporal" },
  },
  {
    id: "ai-chat",
    name: "AI assistant over your content",
    summary: "A chat assistant that answers from your documents and can take actions.",
    buildScope: ["Document ingestion and chunking", "Embeddings and vector search", "Prompting, tools and evaluation", "Cost and abuse controls"],
    complexity: "high",
    buy: ["chatbase", "intercom-fin", "botpress"],
    selfHost: ["dify", "flowise", "anything-llm", "librechat"],
    guide: { label: "OWASP Top 10 for LLM Applications", url: "https://genai.owasp.org/llm-top-10/" },
  },
  {
    id: "admin",
    name: "Admin panel / internal tools",
    summary: "Data tables, forms and dashboards for your team.",
    buildScope: ["CRUD screens per table", "Role-based access", "Audit logs", "Keeping it in sync with schema changes"],
    complexity: "moderate",
    buy: ["xano"],
    selfHost: ["appsmith", "directus", "nocodb"],
    guide: { label: "OWASP Authorization Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" },
  },
];

export type Answers = {
  differentiator: boolean;
  dataControl: boolean;
  expertise: boolean;
  timePressure: boolean;
  minimizeSpend: boolean;
};

export type Verdict = { pick: "buy" | "self-host" | "build"; reasons: { factor: string; effect: string }[] };

/** Transparent scoring: every answer's effect is reported back. */
export function advise(cap: Capability, a: Answers): Verdict {
  const score = { buy: 0, "self-host": 0, build: 0 };
  const reasons: Verdict["reasons"] = [];
  const add = (pick: keyof typeof score, n: number, factor: string, effect: string) => {
    score[pick] += n;
    reasons.push({ factor, effect });
  };

  if (cap.neverBuild) reasons.push({ factor: "Scope", effect: cap.neverBuild });
  const weight = cap.complexity === "very-high" ? 3 : cap.complexity === "high" ? 2 : 1;
  add("buy", weight, "Complexity", `Building it means owning ${cap.buildScope.length} hard parts (${cap.complexity.replace("-", " ")} complexity).`);
  if (a.differentiator) add("build", 3, "Differentiator", "It's core to your product, so owning it can be worth the cost.");
  else add("buy", 2, "Differentiator", "It isn't what makes your product different — a proven option frees your team.");
  if (a.dataControl) {
    add("self-host", 3, "Data control", "Your data must stay on your infrastructure, which favors self-hosting.");
    score.buy -= 2;
  }
  if (a.expertise) add("build", 2, "Expertise", "Your team has deep experience here, which lowers the risk of building.");
  else add("buy", 1, "Expertise", "Without specialists, a maintained product carries less risk.");
  if (a.timePressure) add("buy", 2, "Time to market", "You need it soon; managed services are the fastest to adopt.");
  if (a.minimizeSpend) add("self-host", 2, "Budget", "Self-hosting open source avoids subscription fees, at the cost of running it.");

  if (cap.neverBuild) score.build = -Infinity;
  if (!cap.selfHost.length) score["self-host"] = -Infinity;
  if (!cap.buy.length) score.buy = -Infinity;
  const pick = (Object.keys(score) as (keyof typeof score)[]).sort((x, y) => score[y] - score[x])[0];
  return { pick, reasons };
}
