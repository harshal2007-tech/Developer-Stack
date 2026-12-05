// Recommended stacks for "Build My Tech Stack". Every slug must exist in the
// catalog — scripts/verify-catalog.mts checks this. Add a new app type by
// appending an entry; the UI renders it automatically.

export type StackLayer = {
  role: string;
  tool: string;
  why: string;
  alternatives: string[];
};

export type StackRecipe = {
  id: string;
  name: string;
  icon: "briefcase" | "layers" | "cart" | "bot" | "users" | "smartphone" | "dashboard";
  summary: string;
  layers: StackLayer[];
  notes: string[];
};

/** Each recipe as a flat list of its tools, for tools that start from a stack. */
export function stackPresets() {
  return STACKS.map((s) => ({ id: s.id, name: s.name, tools: [...new Set(s.layers.map((l) => l.tool))] }));
}

export const STACKS: StackRecipe[] = [
  {
    id: "saas",
    name: "SaaS application",
    icon: "layers",
    summary: "Subscriptions, user accounts, a dashboard and a realtime backend — the classic product build.",
    layers: [
      { role: "AI coding", tool: "cursor", why: "An AI editor speeds up building CRUD screens, APIs and tests.", alternatives: ["claude-code", "github-copilot"] },
      { role: "Frontend", tool: "nextjs", why: "Server rendering for marketing pages plus a full app router for the product.", alternatives: ["svelte", "vue"] },
      { role: "UI generation", tool: "v0", why: "Generates shadcn/ui + Tailwind screens that drop straight into Next.js.", alternatives: ["magic-patterns", "figma"] },
      { role: "Backend", tool: "convex", why: "Reactive queries keep dashboards live without writing sync or cache code.", alternatives: ["supabase", "firebase"] },
      { role: "Database", tool: "convex", why: "Convex includes its own transactional database, so there's one less service to run.", alternatives: ["postgresql", "neon"] },
      { role: "Authentication", tool: "clerk", why: "Prebuilt sign-in, organizations and roles fit multi-tenant SaaS.", alternatives: ["better-auth", "workos"] },
      { role: "Payments", tool: "stripe", why: "Checkout, subscriptions and a customer billing portal out of the box.", alternatives: [] },
      { role: "Testing", tool: "playwright", why: "End-to-end tests for sign-up, checkout and core flows across browsers.", alternatives: ["cypress", "vitest"] },
      { role: "Deployment", tool: "vercel", why: "Zero-config Next.js hosting with preview deployments for every PR.", alternatives: ["netlify", "railway"] },
      { role: "Monitoring", tool: "sentry", why: "Catches frontend and backend errors with stack traces and replays.", alternatives: ["posthog", "logrocket"] },
    ],
    notes: [
      "Convex and Clerk integrate through Convex's auth configuration; follow Convex's Clerk guide when wiring them together.",
      "If you prefer SQL, swap Convex for Supabase or Neon — the rest of the stack stays the same.",
      "Vercel's terms limit the Hobby plan to personal or non-commercial use, so move to Pro once you charge customers.",
    ],
  },
  {
    id: "portfolio",
    name: "Portfolio or personal site",
    icon: "briefcase",
    summary: "A fast, content-first site for showcasing work, writing and contact details.",
    layers: [
      { role: "Design", tool: "figma", why: "Sketch layouts and a simple style guide before you build.", alternatives: ["penpot", "framer"] },
      { role: "Frontend", tool: "astro", why: "Ships almost no JavaScript, so pages load instantly and rank well.", alternatives: ["nextjs", "framer"] },
      { role: "Styling", tool: "tailwindcss", why: "Consistent spacing and typography with very little CSS to maintain.", alternatives: ["shadcn-ui"] },
      { role: "Deployment", tool: "netlify", why: "Free hosting with Git deploys and built-in form handling for a contact form.", alternatives: ["vercel", "cloudflare"] },
      { role: "Analytics", tool: "posthog", why: "See which projects visitors read, with a generous free tier.", alternatives: [] },
    ],
    notes: [
      "No backend or database is required for a static portfolio.",
      "Prefer a no-code route? Framer or Webflow can replace the whole stack.",
    ],
  },
  {
    id: "ecommerce",
    name: "E-commerce store",
    icon: "cart",
    summary: "A storefront with product catalog, cart, checkout and order management.",
    layers: [
      { role: "Frontend", tool: "nextjs", why: "Static product pages for SEO with dynamic cart and checkout.", alternatives: ["astro"] },
      { role: "Backend", tool: "supabase", why: "Postgres for products, inventory and orders, with auth and storage for images.", alternatives: ["convex", "directus"] },
      { role: "Authentication", tool: "supabase", why: "Supabase Auth handles customer accounts in the same platform.", alternatives: ["clerk", "auth0"] },
      { role: "Payments", tool: "stripe", why: "Secure hosted checkout, many payment methods and tax support.", alternatives: [] },
      { role: "Security", tool: "snyk", why: "Scans dependencies of a payments-handling app for known vulnerabilities.", alternatives: ["socket", "github-advanced-security"] },
      { role: "Testing", tool: "playwright", why: "Protects the checkout flow with end-to-end tests.", alternatives: ["cypress"] },
      { role: "Deployment", tool: "vercel", why: "Global CDN for fast product pages and preview deploys for merchandising changes.", alternatives: ["netlify"] },
      { role: "Monitoring", tool: "sentry", why: "Alerts you when checkout errors start happening.", alternatives: ["datadog"] },
    ],
    notes: [
      "Use Stripe webhooks to mark orders as paid — never trust the client after redirect.",
      "Keep card data off your servers entirely by using Stripe Checkout or Payment Elements.",
    ],
  },
  {
    id: "ai-chatbot",
    name: "AI chatbot or assistant",
    icon: "bot",
    summary: "An LLM-powered assistant that answers from your own content and takes actions.",
    layers: [
      { role: "Model API", tool: "openai-api", why: "Strong chat and tool-calling models with embeddings for retrieval.", alternatives: ["anthropic-api"] },
      { role: "Orchestration", tool: "langchain", why: "Retrieval, tools and agent loops as composable code.", alternatives: ["dify", "langflow"] },
      { role: "Frontend", tool: "nextjs", why: "Streams responses to a chat UI and keeps API keys on the server.", alternatives: ["svelte"] },
      { role: "Backend", tool: "convex", why: "Stores conversations and runs long LLM calls in actions with realtime updates.", alternatives: ["supabase"] },
      { role: "Vector search", tool: "upstash", why: "Serverless vector store reachable from edge and serverless functions.", alternatives: ["postgresql"] },
      { role: "Authentication", tool: "clerk", why: "Ties conversations and usage limits to real users.", alternatives: ["better-auth"] },
      { role: "Deployment", tool: "vercel", why: "Streaming-friendly functions and easy environment secrets.", alternatives: ["railway"] },
      { role: "Monitoring", tool: "sentry", why: "Tracks failures and slow model calls in production.", alternatives: ["posthog"] },
    ],
    notes: [
      "Never expose model API keys in the browser — call providers from server code only.",
      "No-code alternative: Botpress, Voiceflow or Chatbase can replace the custom stack for support bots.",
    ],
  },
  {
    id: "social",
    name: "Social or community app",
    icon: "users",
    summary: "Profiles, feeds, comments, likes and notifications with realtime updates.",
    layers: [
      { role: "Frontend", tool: "nextjs", why: "SEO-friendly public profiles and posts plus an interactive app shell.", alternatives: ["svelte"] },
      { role: "Backend", tool: "convex", why: "Realtime feeds and notifications update automatically for every client.", alternatives: ["supabase", "firebase"] },
      { role: "Authentication", tool: "clerk", why: "Social logins and user profiles with minimal setup.", alternatives: ["better-auth", "authjs"] },
      { role: "Caching & rate limits", tool: "upstash", why: "Rate-limit posting and cache hot feeds from serverless code.", alternatives: ["redis"] },
      { role: "Security", tool: "semgrep", why: "Catches injection and authorization bugs common in user-generated content apps.", alternatives: ["snyk"] },
      { role: "Testing", tool: "playwright", why: "Covers sign-up, posting and moderation flows.", alternatives: ["cypress"] },
      { role: "Deployment", tool: "vercel", why: "Scales automatically with traffic spikes.", alternatives: ["netlify"] },
      { role: "Analytics", tool: "posthog", why: "Funnels and retention cohorts show whether the community is growing.", alternatives: ["logrocket"] },
    ],
    notes: [
      "Plan moderation and reporting early — user-generated content needs abuse controls.",
      "Sanitize and escape all user content before rendering it.",
    ],
  },
  {
    id: "mobile",
    name: "Mobile application",
    icon: "smartphone",
    summary: "An iOS/Android app backed by authentication, data sync and crash reporting.",
    layers: [
      { role: "AI app builder", tool: "replit-agent", why: "Quickly prototype the app and its backend before committing to native work.", alternatives: ["bolt", "lovable"] },
      { role: "Backend", tool: "firebase", why: "Mature mobile SDKs for data, auth, push messaging and crash reporting.", alternatives: ["supabase", "appwrite"] },
      { role: "Authentication", tool: "firebase", why: "Firebase Authentication covers phone, email and social sign-in on mobile.", alternatives: ["clerk", "supabase"] },
      { role: "API testing", tool: "postman", why: "Test the backend endpoints your app depends on.", alternatives: ["insomnia"] },
      { role: "Device testing", tool: "browserstack", why: "Run the app on real iOS and Android devices without a device lab.", alternatives: [] },
      { role: "Monitoring", tool: "sentry", why: "Crash reports and performance traces from real devices.", alternatives: ["posthog"] },
    ],
    notes: [
      "This catalog doesn't yet list native frameworks; React Native (with Expo) and Flutter are the common choices to pair with this backend.",
      "App store distribution requires Apple and Google developer accounts.",
    ],
  },
  {
    id: "admin-dashboard",
    name: "Admin dashboard or internal tool",
    icon: "dashboard",
    summary: "Data tables, forms and charts for internal teams, behind secure sign-in.",
    layers: [
      { role: "UI components", tool: "shadcn-ui", why: "Accessible tables, forms and dialogs you fully control.", alternatives: ["tailwindcss"] },
      { role: "Frontend", tool: "nextjs", why: "Server-rendered data views with Server Actions for edits.", alternatives: ["vue"] },
      { role: "Backend", tool: "supabase", why: "Point it at your data and get APIs, auth and row-level security.", alternatives: ["directus", "hasura"] },
      { role: "Authentication", tool: "workos", why: "SSO with your company identity provider for staff sign-in.", alternatives: ["clerk", "auth0"] },
      { role: "Automation", tool: "n8n", why: "Automate the workflows the dashboard triggers, like exports and notifications.", alternatives: ["zapier", "make"] },
      { role: "Deployment", tool: "vercel", why: "Simple deploys with access protection for preview environments.", alternatives: ["render"] },
      { role: "Monitoring", tool: "sentry", why: "Know when internal workflows break before staff report it.", alternatives: ["better-stack"] },
    ],
    notes: [
      "Internal tools still need least-privilege access — enforce authorization on the server, not just in the UI.",
      "Directus can replace the custom UI entirely if a generic admin panel is enough.",
    ],
  },
];
