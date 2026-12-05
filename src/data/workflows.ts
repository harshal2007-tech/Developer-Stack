// Developer workflows: practical build sequences that link to catalog tools,
// so every documentation link is the tool's verified official URL. The steps
// and security notes are editorial guidance, not a security certification.

export type Workflow = {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate";
  summary: string;
  /** Stack Builder project type with a matching recommendation, if any. */
  stack?: string;
  needs: string[];
  tools: { role: string; slug: string; alternatives?: string[] }[];
  steps: { title: string; detail: string; tool?: string }[];
  security: string[];
  deploy: string[];
};

export const WORKFLOWS: Workflow[] = [
  {
    id: "saas",
    title: "Build a SaaS application",
    level: "Intermediate",
    summary: "Accounts, a product dashboard and subscription billing.",
    stack: "saas",
    needs: ["Node.js installed", "A GitHub account", "A Stripe account (test mode is free)", "A domain (optional at first)"],
    tools: [
      { role: "Frontend", slug: "nextjs", alternatives: ["svelte", "vue"] },
      { role: "UI", slug: "shadcn-ui", alternatives: ["tailwindcss"] },
      { role: "Backend & database", slug: "convex", alternatives: ["supabase", "neon"] },
      { role: "Authentication", slug: "clerk", alternatives: ["better-auth", "auth0"] },
      { role: "Payments", slug: "stripe" },
      { role: "Testing", slug: "playwright", alternatives: ["vitest"] },
      { role: "Deployment", slug: "vercel", alternatives: ["netlify", "railway"] },
      { role: "Monitoring", slug: "sentry", alternatives: ["posthog"] },
    ],
    steps: [
      { title: "Create the app", detail: "Scaffold a Next.js project with TypeScript and push it to a new GitHub repository.", tool: "nextjs" },
      { title: "Add the design system", detail: "Install Tailwind CSS and add shadcn/ui components for forms, tables and dialogs.", tool: "shadcn-ui" },
      { title: "Model your data", detail: "Define a schema for users, teams and your core records; keep every query on the server.", tool: "convex" },
      { title: "Add sign-in", detail: "Protect app routes and tie each record to the signed-in user or team.", tool: "clerk" },
      { title: "Add billing", detail: "Create products in Stripe test mode, use hosted Checkout, and update plans from webhooks.", tool: "stripe" },
      { title: "Test the critical paths", detail: "Write end-to-end tests for sign-up, upgrade and the main feature.", tool: "playwright" },
      { title: "Monitor errors", detail: "Add error tracking to the client and server before real users arrive.", tool: "sentry" },
    ],
    security: [
      "Check authorization on the server for every query and mutation, not only in the UI.",
      "Verify Stripe webhook signatures before changing a subscription.",
      "Keep secret keys in environment variables; never ship them to the browser.",
      "Validate all user input on the server.",
    ],
    deploy: [
      "Import the repository into your host and set production environment variables.",
      "Deploy the backend to its production deployment before the frontend that calls it.",
      "Switch Stripe to live keys only after testing the full flow in test mode.",
      "Add your domain and confirm HTTPS.",
    ],
  },
  {
    id: "ai-chatbot",
    title: "Build an AI chatbot",
    level: "Intermediate",
    summary: "A streaming chat app that answers from your own documents.",
    stack: "ai-chatbot",
    needs: ["An API key from a model provider", "Documents to answer from (optional)", "Node.js installed"],
    tools: [
      { role: "Model API", slug: "openai-api", alternatives: ["anthropic-api"] },
      { role: "AI toolkit", slug: "vercel-ai-sdk", alternatives: ["langchain"] },
      { role: "Frontend", slug: "nextjs", alternatives: ["svelte"] },
      { role: "Backend & storage", slug: "convex", alternatives: ["supabase"] },
      { role: "Vector search", slug: "pgvector", alternatives: ["upstash"] },
      { role: "Authentication", slug: "clerk", alternatives: ["better-auth"] },
      { role: "Deployment", slug: "vercel", alternatives: ["railway"] },
    ],
    steps: [
      { title: "Stream a first reply", detail: "Call the model from a server route and stream tokens to a chat UI.", tool: "vercel-ai-sdk" },
      { title: "Save conversations", detail: "Store messages per user so chats survive reloads.", tool: "convex" },
      { title: "Add your knowledge", detail: "Split documents into chunks, embed them and store the vectors.", tool: "pgvector" },
      { title: "Retrieve before answering", detail: "Look up the closest chunks for each question and pass them to the model as context." },
      { title: "Require sign-in", detail: "Tie usage to accounts so you can apply limits.", tool: "clerk" },
    ],
    security: [
      "Call the model only from the server; the API key must never reach the browser.",
      "Rate-limit chat requests per user to control cost and abuse.",
      "Treat model output as untrusted: escape it before rendering and never execute it.",
      "Don't send personal or secret data to a provider without reviewing its data-use terms.",
    ],
    deploy: [
      "Set the model API key as a server-side environment variable.",
      "Check your host's function timeout supports streamed responses.",
      "Set a spending limit with the model provider.",
    ],
  },
  {
    id: "ecommerce",
    title: "Build an e-commerce store",
    level: "Intermediate",
    summary: "Product pages, a cart and secure hosted checkout.",
    stack: "ecommerce",
    needs: ["Product data and images", "A Stripe account", "Node.js installed"],
    tools: [
      { role: "Frontend", slug: "nextjs", alternatives: ["astro"] },
      { role: "Backend & database", slug: "supabase", alternatives: ["convex"] },
      { role: "Payments", slug: "stripe" },
      { role: "Testing", slug: "playwright" },
      { role: "Security", slug: "snyk", alternatives: ["dependabot"] },
      { role: "Deployment", slug: "vercel", alternatives: ["netlify"] },
    ],
    steps: [
      { title: "Model the catalog", detail: "Create tables for products, prices, inventory and orders.", tool: "supabase" },
      { title: "Build product pages", detail: "Pre-render product pages for speed and search engines.", tool: "nextjs" },
      { title: "Add a cart", detail: "Keep the cart client-side or per session; recalculate prices on the server." },
      { title: "Take payment", detail: "Send customers to hosted Checkout so card data never touches your servers.", tool: "stripe" },
      { title: "Fulfil from webhooks", detail: "Create the order and reduce inventory only when the payment webhook confirms it." },
      { title: "Test checkout", detail: "Cover add-to-cart through successful payment with end-to-end tests.", tool: "playwright" },
    ],
    security: [
      "Never trust prices or totals sent from the browser; compute them on the server.",
      "Verify webhook signatures and make order creation idempotent.",
      "Enable row-level security so customers only read their own orders.",
      "Scan dependencies regularly; payment apps are a common target.",
    ],
    deploy: [
      "Set production keys and the webhook signing secret as environment variables.",
      "Register the production webhook endpoint with your payment provider.",
      "Place a real low-value test order after going live.",
    ],
  },
  {
    id: "portfolio",
    title: "Deploy a portfolio",
    level: "Beginner",
    summary: "A fast personal site, live on the web for free.",
    stack: "portfolio",
    needs: ["A GitHub account", "Your projects and a short bio", "Node.js installed"],
    tools: [
      { role: "Framework", slug: "astro", alternatives: ["nextjs"] },
      { role: "Styling", slug: "tailwindcss" },
      { role: "Hosting", slug: "netlify", alternatives: ["vercel", "cloudflare"] },
      { role: "Analytics", slug: "posthog" },
    ],
    steps: [
      { title: "Start from a template", detail: "Create an Astro project and pick a simple layout.", tool: "astro" },
      { title: "Add your content", detail: "Write an about section, project cards with links, and contact details." },
      { title: "Style it", detail: "Use Tailwind CSS for consistent spacing and type.", tool: "tailwindcss" },
      { title: "Push to GitHub", detail: "Commit the site to a public or private repository.", tool: "github" },
      { title: "Connect hosting", detail: "Import the repository so every push redeploys the site.", tool: "netlify" },
    ],
    security: ["Don't publish a personal phone number or home address.", "Keep any API keys out of the repository."],
    deploy: [
      "Connect the repository to your host and use the detected build settings.",
      "Add a custom domain if you have one, then confirm HTTPS.",
      "Check the commercial-use terms of your host's free plan if the site sells anything.",
    ],
  },
  {
    id: "authentication",
    title: "Add authentication",
    level: "Beginner",
    summary: "Sign-up, sign-in and protected pages.",
    needs: ["An existing web app", "A decision: hosted service or self-hosted library"],
    tools: [
      { role: "Hosted auth", slug: "clerk", alternatives: ["auth0"] },
      { role: "Open-source library", slug: "better-auth", alternatives: ["authjs"] },
      { role: "Self-hosted server", slug: "keycloak" },
    ],
    steps: [
      { title: "Choose an approach", detail: "Hosted services are fastest; libraries and self-hosted servers keep user data in your database." },
      { title: "Add sign-in screens", detail: "Use the provider's prebuilt components or build forms against its API." },
      { title: "Protect routes", detail: "Redirect signed-out users away from private pages in middleware or route handlers." },
      { title: "Authorize data access", detail: "Check the user's identity and role on the server before every read or write." },
      { title: "Test it", detail: "Write tests for sign-up, sign-in, sign-out and a blocked request.", tool: "playwright" },
    ],
    security: [
      "Authorization belongs on the server; hiding a button is not access control.",
      "Use the provider's session handling instead of storing tokens in localStorage yourself.",
      "Rate-limit sign-in attempts and enable email verification.",
      "Hash passwords with the library's built-in method if you store them; never roll your own.",
    ],
    deploy: ["Add your production domain to the provider's allowed origins and redirect URLs.", "Use separate development and production keys."],
  },
  {
    id: "database",
    title: "Connect a database",
    level: "Beginner",
    summary: "Store and query app data safely.",
    needs: ["An app with a server side", "A rough list of the data you need to store"],
    tools: [
      { role: "Managed Postgres", slug: "neon", alternatives: ["supabase"] },
      { role: "Database engine", slug: "postgresql" },
      { role: "ORM", slug: "prisma", alternatives: ["drizzle"] },
      { role: "Reactive backend", slug: "convex" },
    ],
    steps: [
      { title: "Create the database", detail: "Provision a managed database and copy its connection string into a local .env file.", tool: "neon" },
      { title: "Define a schema", detail: "Describe tables and relations in code so changes are versioned.", tool: "prisma" },
      { title: "Run a migration", detail: "Apply the schema to the database with the ORM's migration command." },
      { title: "Query from the server", detail: "Read and write only in server code, using parameterized queries through the ORM." },
      { title: "Seed test data", detail: "Add a script that fills a development database with sample records." },
    ],
    security: [
      "Keep the connection string in environment variables and out of Git.",
      "Never build SQL by joining strings with user input.",
      "Give the app's database user only the permissions it needs.",
      "Turn on and test backups before you store real data.",
    ],
    deploy: ["Use a separate production database.", "Run migrations as part of deployment, before the new code serves traffic."],
  },
  {
    id: "admin-dashboard",
    title: "Build an admin dashboard",
    level: "Intermediate",
    summary: "Internal tables, forms and charts for your data.",
    stack: "admin-dashboard",
    needs: ["An existing database or API", "A list of who needs access"],
    tools: [
      { role: "UI components", slug: "shadcn-ui" },
      { role: "Frontend", slug: "nextjs", alternatives: ["vue"] },
      { role: "Backend", slug: "supabase", alternatives: ["convex"] },
      { role: "Charts", slug: "recharts", alternatives: ["echarts"] },
      { role: "Data fetching", slug: "tanstack-query" },
    ],
    steps: [
      { title: "Lay out the shell", detail: "Build a sidebar, header and page layout with shared components.", tool: "shadcn-ui" },
      { title: "List records", detail: "Add paginated, sortable tables for each main entity." },
      { title: "Edit records", detail: "Add forms with server-side validation and clear error messages." },
      { title: "Show trends", detail: "Chart the few numbers your team actually checks.", tool: "recharts" },
      { title: "Restrict access", detail: "Allow only staff roles, checked on the server for every action." },
      { title: "Log changes", detail: "Record who changed what and when, for important edits." },
    ],
    security: [
      "Enforce admin roles on the server; an unlisted URL is not protection.",
      "Ask for confirmation before destructive actions, and prefer soft deletes.",
      "Keep an audit log of admin changes.",
    ],
    deploy: ["Restrict who can reach the deployment (SSO, access protection or IP allowlists).", "Use a production database user with only the permissions the dashboard needs."],
  },
  {
    id: "full-stack-deploy",
    title: "Deploy a full-stack app",
    level: "Beginner",
    summary: "Take a working app from your laptop to production.",
    needs: ["An app that builds locally", "A GitHub repository", "Accounts with your chosen host"],
    tools: [
      { role: "Frontend hosting", slug: "vercel", alternatives: ["netlify", "cloudflare"] },
      { role: "Server & containers", slug: "railway", alternatives: ["render", "fly-io"] },
      { role: "CI", slug: "github-actions" },
      { role: "Dependency alerts", slug: "dependabot" },
      { role: "Monitoring", slug: "sentry", alternatives: ["uptime-kuma"] },
    ],
    steps: [
      { title: "Make the build reproducible", detail: "Commit the lockfile and confirm a clean install builds without errors." },
      { title: "List environment variables", detail: "Write an .env.example with every variable name and no real values." },
      { title: "Run checks in CI", detail: "Lint, typecheck and test on every pull request.", tool: "github-actions" },
      { title: "Deploy the backend", detail: "Provision the database and API service, then run migrations.", tool: "railway" },
      { title: "Deploy the frontend", detail: "Point it at the production API through environment variables.", tool: "vercel" },
      { title: "Watch it", detail: "Add error tracking and an uptime check, then smoke-test the live site.", tool: "sentry" },
    ],
    security: [
      "Never commit .env files; check your .gitignore before the first push.",
      "Use different secrets for development and production.",
      "Enable dependency alerts and update regularly.",
      "Take a database backup before every production migration.",
    ],
    deploy: ["Deploy to a preview environment first and test it.", "Promote to production, then run a smoke test.", "Keep the previous deployment available so you can roll back."],
  },
];

export function workflowById(id: string) {
  return WORKFLOWS.find((w) => w.id === id) ?? null;
}

/** Every catalog slug a workflow references (for validation). */
export function workflowSlugs(w: Workflow) {
  return [...new Set([...w.tools.flatMap((t) => [t.slug, ...(t.alternatives ?? [])]), ...w.steps.flatMap((s) => (s.tool ? [s.tool] : []))])];
}
