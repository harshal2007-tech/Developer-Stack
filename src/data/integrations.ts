// Officially documented integrations between catalog tools. Each entry was
// confirmed on the publisher's own documentation (see `url`) on `verifiedAt`.
// The compatibility checker only ever claims an integration listed here.

export type Integration = {
  a: string;
  b: string;
  publisher: string;
  url: string;
  summary: string;
  verifiedAt: string;
};

const V = "2026-12-05";

export const INTEGRATIONS: Integration[] = [
  { a: "convex", b: "clerk", publisher: "Convex", url: "https://docs.convex.dev/auth/clerk", summary: "Configure Clerk as Convex's authentication provider.", verifiedAt: V },
  { a: "convex", b: "nextjs", publisher: "Convex", url: "https://docs.convex.dev/quickstart/nextjs", summary: "Query a Convex backend from a Next.js App Router app.", verifiedAt: V },
  { a: "convex", b: "auth0", publisher: "Convex", url: "https://docs.convex.dev/auth/auth0", summary: "Configure Auth0 as Convex's authentication provider.", verifiedAt: V },
  { a: "convex", b: "vercel", publisher: "Convex", url: "https://docs.convex.dev/production/hosting/vercel", summary: "Deploy Convex apps on Vercel, including preview deployments.", verifiedAt: V },
  { a: "convex", b: "netlify", publisher: "Convex", url: "https://docs.convex.dev/production/hosting/netlify", summary: "Deploy Convex apps on Netlify, including Deploy Previews.", verifiedAt: V },
  { a: "supabase", b: "nextjs", publisher: "Supabase", url: "https://supabase.com/docs/guides/getting-started/quickstarts/nextjs", summary: "Create a Supabase project and query it from Next.js.", verifiedAt: V },
  { a: "supabase", b: "vercel", publisher: "Supabase", url: "https://supabase.com/partners/integrations/vercel", summary: "Install the Supabase integration on a Vercel project and sync env vars.", verifiedAt: V },
  { a: "supabase", b: "prisma", publisher: "Supabase", url: "https://supabase.com/docs/guides/database/prisma", summary: "Connect Prisma to Supabase Postgres with pooler connection strings.", verifiedAt: V },
  { a: "supabase", b: "drizzle", publisher: "Supabase", url: "https://supabase.com/docs/guides/database/drizzle", summary: "Connect Drizzle ORM to Supabase Postgres.", verifiedAt: V },
  { a: "supabase", b: "clerk", publisher: "Supabase", url: "https://supabase.com/docs/guides/auth/third-party/clerk", summary: "Use Clerk as a third-party auth provider, with RLS on Clerk claims.", verifiedAt: V },
  { a: "clerk", b: "nextjs", publisher: "Clerk", url: "https://clerk.com/docs/quickstarts/nextjs", summary: "Add Clerk authentication to a Next.js App Router app.", verifiedAt: V },
  { a: "clerk", b: "stripe", publisher: "Clerk", url: "https://clerk.com/docs/billing/overview", summary: "Clerk Billing processes payments through a connected Stripe account.", verifiedAt: V },
  { a: "neon", b: "vercel", publisher: "Neon", url: "https://neon.com/docs/guides/vercel-overview", summary: "Vercel-managed, Neon-managed or manual Neon–Vercel integration.", verifiedAt: V },
  { a: "neon", b: "prisma", publisher: "Neon", url: "https://neon.com/docs/guides/prisma", summary: "Connect Prisma to Neon with pooled and direct connection strings.", verifiedAt: V },
  { a: "neon", b: "drizzle", publisher: "Neon", url: "https://neon.com/docs/guides/drizzle", summary: "Connect Drizzle ORM to Neon and run Drizzle Kit migrations.", verifiedAt: V },
  { a: "prisma", b: "nextjs", publisher: "Prisma", url: "https://www.prisma.io/docs/guides/nextjs", summary: "Set up Prisma ORM in a Next.js app through to deployment.", verifiedAt: V },
  { a: "drizzle", b: "turso", publisher: "Drizzle", url: "https://orm.drizzle.team/docs/connect-turso", summary: "Connect Drizzle ORM to Turso using the libSQL driver.", verifiedAt: V },
  { a: "drizzle", b: "postgresql", publisher: "Drizzle", url: "https://orm.drizzle.team/docs/get-started-postgresql", summary: "Connect Drizzle ORM to PostgreSQL.", verifiedAt: V },
  { a: "stripe", b: "nextjs", publisher: "Stripe", url: "https://docs.stripe.com/checkout/quickstart?client=next", summary: "Stripe-hosted Checkout with Next.js route handlers.", verifiedAt: V },
  { a: "sentry", b: "nextjs", publisher: "Sentry", url: "https://docs.sentry.io/platforms/javascript/guides/nextjs/", summary: "Set up the Sentry SDK in a Next.js application.", verifiedAt: V },
  { a: "sentry", b: "vercel", publisher: "Sentry", url: "https://docs.sentry.io/organization/integrations/deployment/vercel/", summary: "Sync releases and source maps from Vercel deployments.", verifiedAt: V },
  { a: "posthog", b: "nextjs", publisher: "PostHog", url: "https://posthog.com/docs/libraries/next-js", summary: "Integrate PostHog client- and server-side in Next.js.", verifiedAt: V },
  { a: "better-auth", b: "nextjs", publisher: "Better Auth", url: "https://www.better-auth.com/docs/integrations/next", summary: "Mount Better Auth in Next.js route handlers and server code.", verifiedAt: V },
  { a: "better-auth", b: "drizzle", publisher: "Better Auth", url: "https://www.better-auth.com/docs/adapters/drizzle", summary: "Use the Better Auth Drizzle adapter and schema generation.", verifiedAt: V },
  { a: "better-auth", b: "prisma", publisher: "Better Auth", url: "https://www.better-auth.com/docs/adapters/prisma", summary: "Use the Better Auth Prisma adapter.", verifiedAt: V },
  { a: "authjs", b: "nextjs", publisher: "Auth.js", url: "https://authjs.dev/getting-started/installation?framework=next.js", summary: "Install and configure Auth.js in a Next.js App Router project.", verifiedAt: V },
  { a: "upstash", b: "vercel", publisher: "Upstash", url: "https://upstash.com/docs/redis/howto/vercelintegration", summary: "Add the Upstash integration to Vercel and use its env vars.", verifiedAt: V },
  { a: "playwright", b: "github-actions", publisher: "Playwright", url: "https://playwright.dev/docs/ci-intro", summary: "Run Playwright tests on GitHub Actions with HTML reports.", verifiedAt: V },
  { a: "vitest", b: "vite", publisher: "Vitest", url: "https://vitest.dev/guide/", summary: "Vitest is Vite-powered and reads vite.config by default.", verifiedAt: V },
  { a: "tailwindcss", b: "nextjs", publisher: "Tailwind CSS", url: "https://tailwindcss.com/docs/installation/framework-guides/nextjs", summary: "Install Tailwind CSS in Next.js via @tailwindcss/postcss.", verifiedAt: V },
  { a: "tailwindcss", b: "vite", publisher: "Tailwind CSS", url: "https://tailwindcss.com/docs/installation/using-vite", summary: "Install Tailwind CSS as a Vite plugin.", verifiedAt: V },
  { a: "shadcn-ui", b: "nextjs", publisher: "shadcn/ui", url: "https://ui.shadcn.com/docs/installation/next", summary: "Install and configure shadcn/ui in a Next.js project.", verifiedAt: V },
  { a: "shadcn-ui", b: "tailwindcss", publisher: "shadcn/ui", url: "https://ui.shadcn.com/docs/tailwind-v4", summary: "Use shadcn/ui with Tailwind CSS v4.", verifiedAt: V },
  { a: "trpc", b: "nextjs", publisher: "tRPC", url: "https://trpc.io/docs/client/nextjs", summary: "tRPC integration for the Next.js App and Pages routers.", verifiedAt: V },
  { a: "tanstack-query", b: "nextjs", publisher: "TanStack", url: "https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr", summary: "Use React Query with Server Components and streaming.", verifiedAt: V },
  { a: "langchain", b: "openai-api", publisher: "LangChain", url: "https://docs.langchain.com/oss/python/integrations/chat/openai", summary: "ChatOpenAI integration for calling OpenAI models.", verifiedAt: V },
  { a: "vercel-ai-sdk", b: "openai-api", publisher: "Vercel (AI SDK)", url: "https://ai-sdk.dev/providers/ai-sdk-providers/openai", summary: "The @ai-sdk/openai provider.", verifiedAt: V },
  { a: "vercel-ai-sdk", b: "anthropic-api", publisher: "Vercel (AI SDK)", url: "https://ai-sdk.dev/providers/ai-sdk-providers/anthropic", summary: "The @ai-sdk/anthropic provider.", verifiedAt: V },
  { a: "vercel-ai-sdk", b: "nextjs", publisher: "Vercel (AI SDK)", url: "https://ai-sdk.dev/docs/getting-started/nextjs-app-router", summary: "Build a streaming chat agent in a Next.js App Router app.", verifiedAt: V },
  { a: "langfuse", b: "langchain", publisher: "Langfuse", url: "https://langfuse.com/integrations/frameworks/langchain", summary: "Trace LangChain and LangGraph runs with the Langfuse callback handler.", verifiedAt: V },
  { a: "ollama", b: "langchain", publisher: "LangChain", url: "https://docs.langchain.com/oss/python/integrations/chat/ollama", summary: "ChatOllama integration for local Ollama models.", verifiedAt: V },
  { a: "qdrant", b: "langchain", publisher: "LangChain", url: "https://docs.langchain.com/oss/python/integrations/vectorstores/qdrant", summary: "QdrantVectorStore for dense, sparse and hybrid retrieval.", verifiedAt: V },
  { a: "pgvector", b: "supabase", publisher: "Supabase", url: "https://supabase.com/docs/guides/database/extensions/pgvector", summary: "Enable pgvector in Supabase for embeddings and similarity search.", verifiedAt: V },
  { a: "firebase", b: "nextjs", publisher: "Firebase (Google)", url: "https://firebase.google.com/docs/app-hosting", summary: "Firebase App Hosting has built-in Next.js support.", verifiedAt: V },
  { a: "stripe", b: "supabase", publisher: "Supabase", url: "https://supabase.com/docs/guides/database/extensions/wrappers/stripe", summary: "Read and modify Stripe data from Postgres with the Stripe wrapper.", verifiedAt: V },
  { a: "docker", b: "coolify", publisher: "Coolify", url: "https://coolify.io/docs/applications/build-packs/docker-compose", summary: "Deploy Docker Compose stacks on Coolify.", verifiedAt: V },
  { a: "kubernetes", b: "helm", publisher: "Helm", url: "https://helm.sh/docs/", summary: "Helm is the package manager for Kubernetes.", verifiedAt: V },
  { a: "terraform", b: "aws", publisher: "HashiCorp", url: "https://registry.terraform.io/providers/hashicorp/aws/latest/docs", summary: "The official hashicorp/aws Terraform provider.", verifiedAt: V },
  { a: "opentelemetry", b: "grafana", publisher: "Grafana Labs", url: "https://grafana.com/docs/opentelemetry/", summary: "Instrument with OpenTelemetry and ingest OTLP into Grafana.", verifiedAt: V },
  { a: "cloudflare", b: "hono", publisher: "Hono", url: "https://hono.dev/docs/getting-started/cloudflare-workers", summary: "Build and deploy a Hono app on Cloudflare Workers.", verifiedAt: V },
  { a: "astro", b: "netlify", publisher: "Astro", url: "https://docs.astro.build/en/guides/deploy/netlify/", summary: "Deploy Astro to Netlify as static or server-rendered.", verifiedAt: V },
  { a: "astro", b: "vercel", publisher: "Astro", url: "https://docs.astro.build/en/guides/deploy/vercel/", summary: "Deploy Astro to Vercel with the Vercel adapter.", verifiedAt: V },
  { a: "sveltekit", b: "vercel", publisher: "Svelte", url: "https://svelte.dev/docs/kit/adapter-vercel", summary: "Deploy SvelteKit to Vercel with adapter-vercel.", verifiedAt: V },
  { a: "nuxt", b: "netlify", publisher: "Nuxt", url: "https://nuxt.com/deploy/netlify", summary: "Zero-config deployment of Nuxt to Netlify.", verifiedAt: V },
];

const KEY = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const INDEX = new Map(INTEGRATIONS.map((i) => [KEY(i.a, i.b), i]));

export function integrationBetween(a: string, b: string): Integration | undefined {
  return INDEX.get(KEY(a, b));
}

export function integrationsFor(slug: string): Integration[] {
  return INTEGRATIONS.filter((i) => i.a === slug || i.b === slug);
}
