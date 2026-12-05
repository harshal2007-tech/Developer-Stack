import type { RoleId } from "./roles";

// Production readiness checklist. Items are either covered by a tool in the
// stack (matched by role or slug) or are practices the team confirms by hand.
// Each links to official guidance; all URLs are checked by the link checker.

export type ReadinessItem = {
  id: string;
  area: "Security" | "Reliability" | "Quality" | "Delivery" | "Product & compliance";
  title: string;
  why: string;
  guide: { label: string; url: string };
  /** Tools that cover the item. Without `covers`, it is a manual practice. */
  covers?: { roles?: RoleId[]; slugs?: string[] };
  /** Only applies when the stack has one of these roles. */
  when?: RoleId[];
  /** Catalog tools to suggest when the item isn't covered. */
  suggest?: string[];
};

export const READINESS: ReadinessItem[] = [
  {
    id: "https-hsts",
    area: "Security",
    title: "HTTPS everywhere, with HSTS",
    why: "Encrypts every request and stops downgrade attacks once browsers have seen your site.",
    guide: { label: "MDN: Strict-Transport-Security", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security" },
  },
  {
    id: "security-headers",
    area: "Security",
    title: "Security headers (CSP, frame and MIME protections)",
    why: "A Content-Security-Policy and related headers limit the damage of injected scripts and clickjacking.",
    guide: { label: "OWASP Secure Headers Project", url: "https://owasp.org/www-project-secure-headers/" },
  },
  {
    id: "auth",
    area: "Security",
    title: "Authentication from a vetted provider or library",
    why: "Password storage, sessions and MFA are easy to get wrong when hand-rolled.",
    guide: { label: "OWASP Authentication Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html" },
    covers: { roles: ["auth"] },
    suggest: ["clerk", "better-auth", "supabase", "auth0"],
  },
  {
    id: "authorization",
    area: "Security",
    title: "Authorization enforced on the server for every request",
    why: "Hiding a button is not access control; every API and database call must check permissions.",
    guide: { label: "OWASP Authorization Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" },
  },
  {
    id: "secrets",
    area: "Security",
    title: "Secrets out of the repository and client bundles",
    why: "Leaked keys are found by scanners within minutes of being pushed.",
    guide: { label: "OWASP Secrets Management Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" },
    covers: { slugs: ["gitleaks", "trufflehog", "gitguardian", "infisical", "vault", "openbao", "github-advanced-security"] },
    suggest: ["gitleaks", "infisical", "trufflehog"],
  },
  {
    id: "dependencies",
    area: "Security",
    title: "Dependency vulnerability scanning",
    why: "Most code you ship is third-party; known vulnerabilities need to be flagged before release.",
    guide: { label: "OWASP Vulnerable Dependency Management", url: "https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" },
    covers: { slugs: ["snyk", "socket", "dependabot", "renovate", "osv-scanner", "trivy", "grype", "github-advanced-security", "sonarqube"] },
    suggest: ["dependabot", "osv-scanner", "snyk"],
  },
  {
    id: "rate-limits",
    area: "Security",
    title: "Rate limits on sign-in, sign-up and expensive endpoints",
    why: "Stops credential stuffing, scraping and runaway costs from a single client.",
    guide: { label: "OWASP API4:2023 Unrestricted Resource Consumption", url: "https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/" },
    covers: { slugs: ["upstash", "cloudflare", "kong", "crowdsec"] },
    suggest: ["upstash", "cloudflare"],
  },
  {
    id: "llm-safety",
    area: "Security",
    title: "Prompt-injection and model-output safeguards",
    why: "Model output is untrusted input: validate it before it reaches tools, queries or other users.",
    guide: { label: "OWASP Top 10 for LLM Applications", url: "https://genai.owasp.org/llm-top-10/" },
    when: ["llm-api", "llm-framework"],
  },
  {
    id: "errors",
    area: "Reliability",
    title: "Error tracking with alerts",
    why: "You hear about crashes from your tools, not from your users.",
    guide: { label: "Sentry: what is error monitoring", url: "https://docs.sentry.io/product/issues/" },
    covers: { roles: ["errors"], slugs: ["logrocket", "posthog", "datadog", "new-relic", "better-stack"] },
    suggest: ["sentry", "glitchtip"],
  },
  {
    id: "uptime",
    area: "Reliability",
    title: "Uptime monitoring and on-call alerts",
    why: "An external check notices outages even when your own monitoring is down.",
    guide: { label: "Google SRE book: Monitoring distributed systems", url: "https://sre.google/sre-book/monitoring-distributed-systems/" },
    covers: { slugs: ["better-stack", "uptime-kuma", "grafana", "datadog", "new-relic", "netdata", "zabbix", "signoz"] },
    suggest: ["uptime-kuma", "better-stack"],
  },
  {
    id: "observability",
    area: "Reliability",
    title: "Logs, metrics and traces you can search",
    why: "Debugging production without logs is guesswork.",
    guide: { label: "OpenTelemetry: observability primer", url: "https://opentelemetry.io/docs/concepts/observability-primer/" },
    covers: { roles: ["observability"], slugs: ["opentelemetry", "prometheus", "loki", "jaeger", "openobserve", "langfuse"] },
    suggest: ["opentelemetry", "grafana", "axiom"],
  },
  {
    id: "backups",
    area: "Reliability",
    title: "Database backups, with a tested restore",
    why: "A backup you have never restored is a hope, not a plan.",
    guide: { label: "PostgreSQL: Backup and Restore", url: "https://www.postgresql.org/docs/current/backup.html" },
    when: ["database", "backend-platform"],
  },
  {
    id: "e2e",
    area: "Quality",
    title: "End-to-end tests for critical flows",
    why: "Sign-up, checkout and core actions should be tested the way users run them.",
    guide: { label: "Playwright: best practices", url: "https://playwright.dev/docs/best-practices" },
    covers: { roles: ["e2e"] },
    suggest: ["playwright", "cypress"],
  },
  {
    id: "unit",
    area: "Quality",
    title: "Unit and integration tests",
    why: "Fast tests catch regressions in business logic before review.",
    guide: { label: "Vitest: getting started", url: "https://vitest.dev/guide/" },
    covers: { roles: ["unit-test"], slugs: ["pytest"] },
    suggest: ["vitest", "jest", "pytest"],
  },
  {
    id: "ci",
    area: "Quality",
    title: "CI that runs tests and checks on every change",
    why: "Nothing reaches production without passing the same checks every time.",
    guide: { label: "GitHub Actions: continuous integration", url: "https://docs.github.com/en/actions/about-github-actions/about-continuous-integration-with-github-actions" },
    covers: { roles: ["ci"], slugs: ["gitlab"] },
    suggest: ["github-actions"],
  },
  {
    id: "lint",
    area: "Quality",
    title: "Linting and formatting enforced",
    why: "Consistent code is easier to review, and linters catch real bugs.",
    guide: { label: "ESLint: getting started", url: "https://eslint.org/docs/latest/use/getting-started" },
    covers: { roles: ["linter", "formatter"], slugs: ["ruff"] },
    suggest: ["biome", "eslint", "ruff"],
  },
  {
    id: "a11y",
    area: "Quality",
    title: "Accessibility checks (WCAG)",
    why: "Keyboard, screen-reader and contrast issues block real users and can carry legal risk.",
    guide: { label: "W3C: WCAG overview", url: "https://www.w3.org/WAI/standards-guidelines/wcag/" },
    covers: { slugs: ["axe-core", "lighthouse"] },
    suggest: ["axe-core", "lighthouse"],
  },
  {
    id: "performance",
    area: "Quality",
    title: "Core Web Vitals measured",
    why: "Loading speed and responsiveness affect conversion and search ranking.",
    guide: { label: "web.dev: Web Vitals", url: "https://web.dev/articles/vitals" },
    covers: { slugs: ["lighthouse", "vercel", "netlify", "cloudflare"] },
    suggest: ["lighthouse"],
  },
  {
    id: "hosting",
    area: "Delivery",
    title: "Hosting with preview deploys and quick rollback",
    why: "Reviewing changes on a real URL and rolling back in seconds makes releases safe.",
    guide: { label: "The Twelve-Factor App", url: "https://12factor.net/" },
    covers: { roles: ["hosting"] },
    suggest: ["vercel", "netlify", "render", "coolify"],
  },
  {
    id: "updates",
    area: "Delivery",
    title: "Automated dependency updates",
    why: "Small, regular upgrades are far easier than one painful upgrade a year.",
    guide: { label: "GitHub: Dependabot version updates", url: "https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/about-dependabot-version-updates" },
    covers: { slugs: ["renovate", "dependabot"] },
    suggest: ["renovate", "dependabot"],
  },
  {
    id: "webhooks",
    area: "Product & compliance",
    title: "Payment webhooks verified and idempotent",
    why: "Only signed webhook events should mark orders as paid, and retries must not double-charge.",
    guide: { label: "Stripe: webhooks", url: "https://docs.stripe.com/webhooks" },
    when: ["payments"],
  },
  {
    id: "privacy",
    area: "Product & compliance",
    title: "Privacy policy and lawful basis for personal data",
    why: "Collecting personal data (including analytics) brings legal duties in many regions.",
    guide: { label: "European Commission: data protection", url: "https://commission.europa.eu/law/law-topic/data-protection_en" },
  },
  {
    id: "licenses",
    area: "Product & compliance",
    title: "Licenses of shipped dependencies reviewed",
    why: "Copyleft, source-available and model licenses can carry obligations for your product.",
    guide: { label: "License Awareness", url: "/licenses" },
  },
  {
    id: "analytics",
    area: "Product & compliance",
    title: "Product analytics for key journeys",
    why: "You need to see whether people finish sign-up and use the core feature.",
    guide: { label: "PostHog: product analytics docs", url: "https://posthog.com/docs/product-analytics" },
    covers: { roles: ["analytics"] },
    suggest: ["posthog", "umami", "plausible"],
  },
];
