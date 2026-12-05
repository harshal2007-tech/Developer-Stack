// Setup facts for the Blueprint Generator: commands, environment variable
// names (never values) and files, copied from each tool's official quickstart
// (`docsUrl`) on `verifiedAt`. Commands appear exactly as the docs print them.

export type SetupInfo = {
  slug: string;
  docsUrl: string;
  commands: string[];
  envVars: { name: string; purpose: string }[];
  files: string[];
  notes?: string;
  verifiedAt: string;
};

export const SETUP: SetupInfo[] = [
  {
    "slug": "nextjs",
    "docsUrl": "https://nextjs.org/docs/app/getting-started/installation",
    "commands": [
      "npx create-next-app@latest my-app --yes",
      "cd my-app",
      "npm run dev"
    ],
    "envVars": [],
    "files": [
      "app/layout.tsx",
      "app/page.tsx",
      "AGENTS.md"
    ],
    "notes": "Minimum Node.js version 20.9. --yes uses defaults (TypeScript, Tailwind CSS, ESLint, App Router, Turbopack, alias @/*, AGENTS.md). npm variant read from the page's Markdown version (installation.md); HTML tab default is pnpm.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "vite",
    "docsUrl": "https://vite.dev/guide/",
    "commands": [
      "npm create vite@latest",
      "npm install -D vite",
      "npx vite"
    ],
    "envVars": [],
    "files": [
      "index.html"
    ],
    "notes": "Vite requires Node.js version 20.19+, 22.12+; some templates require a higher Node.js version. index.html is the entry point (manual install).",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "astro",
    "docsUrl": "https://docs.astro.build/en/install-and-setup/",
    "commands": [
      "npm create astro@latest",
      "npm install"
    ],
    "envVars": [],
    "files": [
      "src/pages/index.astro",
      "astro.config.mjs",
      "tsconfig.json"
    ],
    "notes": "Node.js v22.23.4 or higher; odd-numbered versions like v23 are not supported. Files listed are from the manual setup path.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "sveltekit",
    "docsUrl": "https://svelte.dev/docs/kit/creating-a-project",
    "commands": [
      "npx sv create my-app",
      "cd my-app",
      "npm run dev"
    ],
    "envVars": [],
    "files": [
      "src/routes"
    ],
    "notes": "Pages are added as files in src/routes. Dev server on localhost:5173; install dependencies first if skipped during creation.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "nuxt",
    "docsUrl": "https://nuxt.com/docs/getting-started/installation",
    "commands": [
      "npm create nuxt@latest <project-name>",
      "cd <project-name>",
      "npm run dev -- -o"
    ],
    "envVars": [],
    "files": [],
    "notes": "Nuxt v4 docs. Requires Node.js 22.x or newer (active LTS recommended).",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "react-router",
    "docsUrl": "https://reactrouter.com/start/framework/installation",
    "commands": [
      "npx create-react-router@latest my-react-router-app",
      "npm i",
      "npm run dev"
    ],
    "envVars": [],
    "files": [],
    "notes": "Framework mode. Run `npm i` and `npm run dev` inside my-react-router-app; app runs on http://localhost:5173. Templates available via --template remix-run/react-router-templates/<template-name>.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "tailwindcss",
    "docsUrl": "https://tailwindcss.com/docs/installation/framework-guides/nextjs",
    "commands": [
      "npm install tailwindcss @tailwindcss/postcss postcss",
      "npm install tailwindcss @tailwindcss/vite"
    ],
    "envVars": [],
    "files": [
      "postcss.config.mjs",
      "app/globals.css",
      "vite.config.ts"
    ],
    "notes": "Tailwind CSS v4.3 docs. First command is the Next.js guide (PostCSS plugin, add @import \"tailwindcss\" to ./app/globals.css). Second command is from https://tailwindcss.com/docs/installation/using-vite (add @tailwindcss/vite plugin to vite.config.ts).",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "shadcn-ui",
    "docsUrl": "https://ui.shadcn.com/docs/installation/next",
    "commands": [
      "npx shadcn@latest init -t next",
      "npx shadcn@latest init",
      "npx shadcn@latest add button"
    ],
    "envVars": [],
    "files": [],
    "notes": "First command scaffolds a new Next.js project; second initializes an existing one (requires Tailwind CSS and the @/* alias in tsconfig.json). npm variants read from the page's Markdown version (next.md); HTML tab default is pnpm dlx.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "convex",
    "docsUrl": "https://docs.convex.dev/quickstart/nextjs",
    "commands": [
      "npm create convex@latest",
      "npm install convex",
      "npx convex dev"
    ],
    "envVars": [
      {
        "name": "NEXT_PUBLIC_CONVEX_URL",
        "purpose": "Convex deployment URL passed to ConvexReactClient"
      }
    ],
    "files": [
      "convex/",
      "app/ConvexClientProvider.tsx",
      "convex/tasks.ts"
    ],
    "notes": "`npm create convex@latest` is the quick path; the guide alternative creates a Next.js app then installs convex. `npx convex dev` creates the convex/ folder and keeps syncing; can run locally without an account.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "supabase",
    "docsUrl": "https://supabase.com/docs/guides/getting-started/quickstarts/nextjs",
    "commands": [
      "npx create-next-app@latest my-app -e with-supabase",
      "npm run dev"
    ],
    "envVars": [
      {
        "name": "NEXT_PUBLIC_SUPABASE_URL",
        "purpose": "Supabase project URL"
      },
      {
        "name": "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "purpose": "Supabase publishable (client) key"
      }
    ],
    "files": [
      ".env.local",
      "app/instruments/page.tsx",
      "lib/supabase/proxy.ts"
    ],
    "notes": "Rename .env.example to .env.local. The with-supabase template installs @supabase/supabase-js and @supabase/ssr and creates lib/supabase/client.ts and lib/supabase/server.ts. Requires creating a Supabase project first.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "firebase",
    "docsUrl": "https://firebase.google.com/docs/web/setup",
    "commands": [
      "npm install firebase"
    ],
    "envVars": [],
    "files": [],
    "notes": "Create a Firebase project and register a web app to get a firebaseConfig object passed to initializeApp(). Modular API recommended; designed for module bundlers. No env var names are given on the page.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "appwrite",
    "docsUrl": "https://appwrite.io/docs/quick-starts/nextjs",
    "commands": [
      "npx create-next-app@latest my-app --ts --app && cd my-app",
      "npm install @appwrite.io/react appwrite node-appwrite @tanstack/react-query",
      "npm run dev"
    ],
    "envVars": [
      {
        "name": "NEXT_PUBLIC_APPWRITE_ENDPOINT",
        "purpose": "Appwrite API endpoint (region URL)"
      },
      {
        "name": "NEXT_PUBLIC_APPWRITE_PROJECT_ID",
        "purpose": "Appwrite project ID"
      },
      {
        "name": "APPWRITE_API_KEY",
        "purpose": "Server-only API key used by the SSR auth handler"
      }
    ],
    "files": [
      ".env.local",
      "app/api/appwrite/[...appwrite]/route.ts",
      "app/providers.tsx"
    ],
    "notes": "Add a Web platform with hostname localhost in the Appwrite Console. API key needs scopes users.read, users.write, sessions.write; never expose it to the browser.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "pocketbase",
    "docsUrl": "https://pocketbase.io/docs/",
    "commands": [
      "./pocketbase serve",
      "./pocketbase superuser create EMAIL PASS"
    ],
    "envVars": [],
    "files": [
      "pb_data",
      "pb_migrations",
      "pb_public"
    ],
    "notes": "Download the prebuilt executable (v0.43.0 at time of check) and extract it first; no package-manager install. Still under active development and not recommended for production-critical apps before v1.0.0. pb_data/pb_migrations are created automatically; pb_public is optional for static content.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "clerk",
    "docsUrl": "https://clerk.com/docs/quickstarts/nextjs",
    "commands": [
      "npx -y clerk@latest init",
      "npx -y clerk@latest doctor"
    ],
    "envVars": [
      {
        "name": "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
        "purpose": "Clerk publishable key (client)"
      },
      {
        "name": "CLERK_SECRET_KEY",
        "purpose": "Clerk secret key (server only)"
      }
    ],
    "files": [
      ".env.local",
      "proxy.ts",
      "middleware.ts"
    ],
    "notes": "The CLI writes the keys to .env.local and creates the middleware file: proxy.ts on Next.js 16+, middleware.ts on 15 and below. Manual fallback installs @clerk/nextjs. Page redirects to /docs/nextjs/getting-started/quickstart.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "better-auth",
    "docsUrl": "https://www.better-auth.com/docs/installation",
    "commands": [
      "npm install better-auth",
      "npx auth@latest generate",
      "npx auth@latest migrate"
    ],
    "envVars": [
      {
        "name": "BETTER_AUTH_SECRET",
        "purpose": "Secret for encryption and hashing (min 32 chars)"
      },
      {
        "name": "BETTER_AUTH_URL",
        "purpose": "Base URL of your app"
      }
    ],
    "files": [
      "auth.ts",
      "app/api/auth/[...all]/route.ts",
      "lib/auth-client.ts"
    ],
    "notes": "`migrate` only works with the built-in Kysely adapter; use `generate` for ORM adapters. BETTER_AUTH_SECRETS (plural) supports secret rotation. Social provider example uses GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "authjs",
    "docsUrl": "https://authjs.dev/getting-started/installation?framework=next.js",
    "commands": [
      "npm install next-auth@beta",
      "npx auth secret"
    ],
    "envVars": [
      {
        "name": "AUTH_SECRET",
        "purpose": "Random secret used to encrypt tokens and email verification hashes"
      }
    ],
    "files": [
      "auth.ts",
      "app/api/auth/[...nextauth]/route.ts",
      "proxy.ts"
    ],
    "notes": "Site banner: the Auth.js project is now part of Better Auth (a migration guide exists). As of Next.js 16, middleware.ts is renamed proxy.ts; `npx auth secret` writes AUTH_SECRET to .env.local.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "auth0",
    "docsUrl": "https://auth0.com/docs/quickstart/webapp/nextjs",
    "commands": [
      "npx create-next-app@latest auth0-nextjs --typescript --tailwind --eslint --app --src-dir --import-alias \"@/*\" --yes",
      "npm install @auth0/nextjs-auth0",
      "npm run dev"
    ],
    "envVars": [
      {
        "name": "AUTH0_DOMAIN",
        "purpose": "Auth0 tenant domain"
      },
      {
        "name": "AUTH0_CLIENT_ID",
        "purpose": "Auth0 application client ID"
      },
      {
        "name": "AUTH0_CLIENT_SECRET",
        "purpose": "Auth0 application client secret"
      },
      {
        "name": "AUTH0_SECRET",
        "purpose": "Secret used by the SDK to encrypt session cookies"
      },
      {
        "name": "APP_BASE_URL",
        "purpose": "Base URL of the app (e.g. http://localhost:3000)"
      }
    ],
    "files": [
      "src/lib/auth0.ts",
      "src/proxy.ts",
      ".env.local"
    ],
    "notes": "Auth0 Next.js v4 SDK; Node.js 20 LTS or newer. Routes are mounted at /auth/* (not /api/auth/* as in v3).",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "prisma",
    "docsUrl": "https://www.prisma.io/docs/getting-started/quickstart-prismaPostgres",
    "commands": [
      "npm create prisma@latest",
      "npx create-db@latest",
      "npm run db:init"
    ],
    "envVars": [
      {
        "name": "DATABASE_URL",
        "purpose": "Prisma Postgres connection string (exported in the shell, not .env)"
      }
    ],
    "files": [
      "prisma-8.md"
    ],
    "notes": "Docs default to Prisma ORM 8 (v7 docs at /orm/v7). Requires Node.js 22.18+ (22 line), 24.11+ (24 line) or 26+; Node 24 recommended. Choose PostgreSQL and answer No to 'Deploy to Prisma now?'. Claim the create-db database within 72 hours. Content served from /docs/prisma-postgres/quickstart/prisma-orm.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "drizzle",
    "docsUrl": "https://orm.drizzle.team/docs/get-started/postgresql-new",
    "commands": [
      "npm i drizzle-orm@rc pg dotenv",
      "npm i -D drizzle-kit@rc tsx @types/pg",
      "npx drizzle-kit push"
    ],
    "envVars": [
      {
        "name": "DATABASE_URL",
        "purpose": "PostgreSQL connection string"
      }
    ],
    "files": [
      ".env",
      "drizzle.config.ts",
      "src/db/schema.ts"
    ],
    "notes": "Install commands use the @rc tag (Drizzle v1 release line). Alternative migration flow: npx drizzle-kit generate then npx drizzle-kit migrate. Uses node-postgres driver.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "neon",
    "docsUrl": "https://neon.com/docs/guides/nextjs",
    "commands": [
      "npm i -g neon@latest",
      "neon link",
      "npm install @neondatabase/serverless"
    ],
    "envVars": [
      {
        "name": "DATABASE_URL",
        "purpose": "Neon Postgres connection string"
      }
    ],
    "files": [
      "lib/db.ts",
      ".env.local",
      ".neon"
    ],
    "notes": "Node.js 22.20 or later covers every step (Next.js needs 20.9, Neon CLI 20.19). Run `neon login` before `neon link`; `neon link` pulls DATABASE_URL into .env.local. Guide targets Next.js 16 with Cache Components.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "upstash",
    "docsUrl": "https://upstash.com/docs/redis/sdks/ts/getstarted",
    "commands": [
      "npm install @upstash/redis"
    ],
    "envVars": [
      {
        "name": "UPSTASH_REDIS_REST_URL",
        "purpose": "Upstash Redis REST endpoint URL"
      },
      {
        "name": "UPSTASH_REDIS_REST_TOKEN",
        "purpose": "Upstash Redis REST token"
      }
    ],
    "files": [],
    "notes": "Env var names appear as placeholders (<UPSTASH_REDIS_REST_URL>, <UPSTASH_REDIS_REST_TOKEN>) in the Redis constructor example rather than as an explicit env-file step. Create the database in the Upstash Console first (https://upstash.com/docs/redis/overall/getstarted).",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "stripe",
    "docsUrl": "https://docs.stripe.com/checkout/quickstart?client=next",
    "commands": [
      "npm install --save stripe @stripe/stripe-js next",
      "npm run dev"
    ],
    "envVars": [
      {
        "name": "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
        "purpose": "Stripe publishable key (client)"
      },
      {
        "name": "STRIPE_SECRET_KEY",
        "purpose": "Stripe secret key (server)"
      },
      {
        "name": "STRIPE_WEBHOOK_SECRET",
        "purpose": "Webhook signing secret (optional, for webhooks)"
      }
    ],
    "files": [
      "app/api/checkout_sessions/route.js",
      "lib/stripe.js",
      ".env"
    ],
    "notes": "Stripe-hosted Checkout. Env var names come from the sample .env in the page's Markdown version (checkout/quickstart.md?client=next). Get keys from Dashboard > Developers > API keys.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "sentry",
    "docsUrl": "https://docs.sentry.io/platforms/javascript/guides/nextjs/",
    "commands": [
      "npx sentry@latest init",
      "npm run dev"
    ],
    "envVars": [],
    "files": [],
    "notes": "Requires Next.js 14+ and Node.js 20.19.0+. The AI-powered `sentry init` flow is marked experimental; the existing Next.js wizard and Manual Setup remain alternatives. Optional Sentry CLI install: curl https://cli.sentry.dev/install -fsS | bash. No env var names shown on the page.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "posthog",
    "docsUrl": "https://posthog.com/docs/libraries/next-js",
    "commands": [
      "npx @posthog/wizard",
      "npm install --save posthog-js@1",
      "npm install posthog-node@6 --save"
    ],
    "envVars": [
      {
        "name": "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN",
        "purpose": "PostHog project token"
      },
      {
        "name": "NEXT_PUBLIC_POSTHOG_HOST",
        "purpose": "PostHog ingestion host (e.g. https://us.i.posthog.com)"
      }
    ],
    "files": [
      "instrumentation-client.ts",
      ".env.local",
      "app/posthog.js"
    ],
    "notes": "Wizard is the quick path; manual setup initializes posthog-js in instrumentation-client.ts and uses posthog-node server-side. Content-Security-Policy must allow https://*.posthog.com. @posthog/next is a pre-release alternative.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "playwright",
    "docsUrl": "https://playwright.dev/docs/intro",
    "commands": [
      "npm init playwright@latest",
      "npx playwright test",
      "npx playwright show-report"
    ],
    "envVars": [],
    "files": [
      "playwright.config.ts",
      "tests/"
    ],
    "notes": "Node.js latest 22.x, 24.x or 26.x. Init can optionally add a GitHub Actions workflow and install browsers.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "vitest",
    "docsUrl": "https://vitest.dev/guide/",
    "commands": [
      "npm install -D vitest",
      "npm run test"
    ],
    "envVars": [],
    "files": [],
    "notes": "Requires Vite >=v6.4.0 and Node >=v22.12.0. Add \"test\": \"vitest\" to package.json scripts. Test files must contain .test. or .spec. in the name; add .vitest/ to .gitignore. Bun users should run `bun run test`.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "jest",
    "docsUrl": "https://jestjs.io/docs/getting-started",
    "commands": [
      "npm install --save-dev jest",
      "npm init jest@latest",
      "npm test"
    ],
    "envVars": [],
    "files": [],
    "notes": "Jest 30.5 docs. Add \"test\": \"jest\" to package.json scripts. Jest is not supported by Vite; the page suggests Vitest as an alternative. TypeScript via Babel or ts-jest.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "vercel",
    "docsUrl": "https://vercel.com/docs/cli",
    "commands": [
      "npm i -g vercel",
      "vercel login",
      "vercel deploy"
    ],
    "envVars": [
      {
        "name": "VERCEL_TOKEN",
        "purpose": "Auth token for the CLI in CI/CD"
      }
    ],
    "files": [],
    "notes": "npm variant read from the page's Markdown version (cli.md); HTML tab default is pnpm. `vercel deploy --prod` deploys to production; `vercel deploy --temporary` deploys without logging in.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "netlify",
    "docsUrl": "https://docs.netlify.com/api-and-cli-guides/cli-guides/get-started-with-cli/",
    "commands": [
      "npm install -g netlify-cli",
      "netlify login",
      "netlify deploy"
    ],
    "envVars": [
      {
        "name": "NETLIFY_AUTH_TOKEN",
        "purpose": "Personal access token for CLI auth in CI"
      },
      {
        "name": "NETLIFY_SITE_ID",
        "purpose": "Project/site ID to link without `netlify link`"
      }
    ],
    "files": [
      "netlify.toml",
      ".netlify/state.json"
    ],
    "notes": "Requires Node.js 18.14.0 or later. In CI, install locally with `npm install netlify-cli --save-dev`. `netlify deploy --prod` for production; `netlify init` sets up continuous deployment.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "railway",
    "docsUrl": "https://docs.railway.com/guides/cli",
    "commands": [
      "npm i -g @railway/cli",
      "railway login",
      "railway up"
    ],
    "envVars": [
      {
        "name": "RAILWAY_TOKEN",
        "purpose": "Project token for project-level CLI actions in CI"
      },
      {
        "name": "RAILWAY_API_TOKEN",
        "purpose": "Account/workspace token for account-level actions"
      }
    ],
    "files": [],
    "notes": "npm install requires Node.js 16+. Primary install shown is `curl -fsSL agents.railway.com | sh` (or `bash <(curl -fsSL railway.com/install.sh)`); Homebrew and Scoop also listed. Windows users should use WSL for the script install. Content served from /cli.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "fly-io",
    "docsUrl": "https://docs.fly.io/flyctl/install",
    "commands": [
      "curl -L https://fly.io/install.sh | sh",
      "brew install flyctl",
      "pwsh -Command \"iwr https://fly.io/install.ps1 -useb | iex\""
    ],
    "envVars": [],
    "files": [],
    "notes": "https://fly.io/docs/flyctl/install/ redirects (301) to docs.fly.io. curl script for macOS/Linux, Homebrew for macOS, PowerShell script for Windows. After curl install, add the flyctl directory to your shell rc file.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "openai-api",
    "docsUrl": "https://developers.openai.com/api/docs/quickstart",
    "commands": [
      "npm install openai",
      "node --experimental-strip-types example.mts"
    ],
    "envVars": [
      {
        "name": "OPENAI_API_KEY",
        "purpose": "OpenAI API key read automatically by the SDK"
      }
    ],
    "files": [
      "example.mts"
    ],
    "notes": "platform.openai.com/docs/quickstart redirects (301) to developers.openai.com. Running .mts directly needs Node.js 22.6 or later; save as example.mjs to run as plain JavaScript.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "anthropic-api",
    "docsUrl": "https://github.com/anthropics/anthropic-sdk-typescript",
    "commands": [
      "npm install @anthropic-ai/sdk"
    ],
    "envVars": [
      {
        "name": "ANTHROPIC_API_KEY",
        "purpose": "Anthropic API key (default for the SDK client)"
      }
    ],
    "files": [],
    "notes": "docs.anthropic.com/en/docs/get-started redirects to https://platform.claude.com/docs/en/get-started, whose extracted default tab is Python (pip install anthropic) and which recommends CLI sign-in (brew install anthropics/tap/ant; ant auth login). TypeScript install taken from the official SDK README. Requires Node.js 20 LTS or later, TypeScript >= 5.0.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "vercel-ai-sdk",
    "docsUrl": "https://ai-sdk.dev/docs/getting-started/nextjs-app-router",
    "commands": [
      "pnpm create next-app@latest my-ai-app",
      "pnpm add ai @ai-sdk/react zod",
      "pnpm run dev"
    ],
    "envVars": [
      {
        "name": "AI_GATEWAY_API_KEY",
        "purpose": "Vercel AI Gateway API key used by the default provider"
      }
    ],
    "files": [
      ".env.local",
      "app/api/chat/route.ts",
      "app/page.tsx"
    ],
    "notes": "Prerequisites: Node.js 22+ and pnpm. Only pnpm commands are printed (page has npm/yarn/bun tabs but their text was not extractable, including from the Markdown version).",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "langchain",
    "docsUrl": "https://docs.langchain.com/oss/javascript/langchain/install",
    "commands": [
      "npm install langchain @langchain/core",
      "npm install @langchain/openai",
      "npm install @langchain/anthropic"
    ],
    "envVars": [],
    "files": [],
    "notes": "Requires Node.js 22+. Provider integrations are separate packages. No env var names on the install page.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "express",
    "docsUrl": "https://expressjs.com/en/starter/installing.html",
    "commands": [
      "npm init",
      "npm install express",
      "npm install --save-dev typescript @types/express @types/node"
    ],
    "envVars": [],
    "files": [
      "app.js",
      "tsconfig.json",
      "src/app.ts"
    ],
    "notes": "Requires Node.js 18 or higher. Running .ts files directly requires Node.js >= 22.18.0 (or >= 23.6.0) and TypeScript >= 5.8. Express 5.x docs.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "fastify",
    "docsUrl": "https://fastify.dev/docs/latest/Guides/Getting-Started/",
    "commands": [
      "npm i fastify",
      "npm i fastify-cli",
      "npm start"
    ],
    "envVars": [],
    "files": [
      "server.js"
    ],
    "notes": "For ESM, add \"type\": \"module\" to package.json. fastify-cli is optional (add \"start\": \"fastify start server.js\" script). Listens on 127.0.0.1 by default; use 0.0.0.0 in containers.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "hono",
    "docsUrl": "https://hono.dev/docs/getting-started/basic",
    "commands": [
      "npm create hono@latest my-app",
      "npm i",
      "npm run dev"
    ],
    "envVars": [],
    "files": [
      "src/index.ts"
    ],
    "notes": "create-hono prompts for a runtime template (e.g. cloudflare-workers, nodejs, nextjs, vercel). Cloudflare Workers dev server on http://localhost:8787.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "nestjs",
    "docsUrl": "https://docs.nestjs.com/first-steps",
    "commands": [
      "npm i -g @nestjs/cli",
      "nest new project-name",
      "npm run start"
    ],
    "envVars": [
      {
        "name": "PORT",
        "purpose": "HTTP port read in src/main.ts (defaults to 3000)"
      }
    ],
    "files": [
      "src/main.ts",
      "src/app.module.ts",
      "AGENTS.md"
    ],
    "notes": "Running Nest requires Node v20.19+ (or v22.12+ on 22.x); CLI generators require v22.22.3+, v24.15+, or v26+. CLI defaults to ESM with Vitest (--type cjs for Jest). Optional NestJS Observe setup writes keys to .env.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "django",
    "docsUrl": "https://docs.djangoproject.com/en/stable/intro/tutorial01/",
    "commands": [
      "python -m pip install Django",
      "django-admin startproject mysite djangotutorial",
      "python manage.py runserver"
    ],
    "envVars": [],
    "files": [
      "manage.py",
      "mysite/settings.py",
      "mysite/urls.py"
    ],
    "notes": "stable resolves to Django 6.1, which supports Python 3.12 and later. Install command is from https://docs.djangoproject.com/en/6.1/topics/install/ (run inside an activated virtual environment).",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "fastapi",
    "docsUrl": "https://fastapi.tiangolo.com/",
    "commands": [
      "uv add \"fastapi[standard]\""
    ],
    "envVars": [],
    "files": [
      "main.py",
      "pyproject.toml",
      "uv.lock"
    ],
    "notes": "UNCERTAIN/partial: the tutorial page (https://fastapi.tiangolo.com/tutorial/) renders its command blocks dynamically and they were not extractable; the uv command is quoted verbatim from the homepage text. Install uv first; a pip alternative exists but its exact text was not captured. Run the app with `fastapi dev` (via `uv run`).",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "trpc",
    "docsUrl": "https://trpc.io/docs/quickstart",
    "commands": [
      "pnpm add @trpc/server @trpc/client"
    ],
    "envVars": [],
    "files": [
      "server/trpc.ts",
      "server/appRouter.ts",
      "client/index.ts"
    ],
    "notes": "tRPC v11. Requires TypeScript >=5.7.2 and \"strict\": true recommended. Only the pnpm command is printed verbatim (npm tab not extractable). Examples use zod for input validation.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "tanstack-query",
    "docsUrl": "https://tanstack.com/query/latest/docs/framework/react/installation",
    "commands": [
      "npm i @tanstack/react-query",
      "npm i -D @tanstack/eslint-plugin-query"
    ],
    "envVars": [],
    "files": [],
    "notes": "Compatible with React v18+ (ReactDOM and React Native). ESLint plugin is recommended, not required.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "docker",
    "docsUrl": "https://docs.docker.com/reference/cli/docker/init/",
    "commands": [
      "docker init",
      "docker compose up --build"
    ],
    "envVars": [],
    "files": [
      ".dockerignore",
      "Dockerfile",
      "compose.yaml"
    ],
    "notes": "docker init is provided by Docker Desktop; also creates README.Docker.md. Overwriting existing files is irreversible. Templates: ASP.NET Core, Go, Java, Node, PHP with Apache, Python, Rust, Other.",
    "verifiedAt": "2026-12-05"
  },
  {
    "slug": "github-actions",
    "docsUrl": "https://docs.github.com/en/actions/writing-workflows/quickstart",
    "commands": [],
    "envVars": [],
    "files": [
      ".github/workflows/",
      ".github/workflows/github-actions-demo.yml"
    ],
    "notes": "No shell commands; workflows are created via the GitHub UI or committed files. Workflow files must live in .github/workflows and use a .yml or .yaml extension. Page now served at /en/actions/get-started/quickstart.",
    "verifiedAt": "2026-12-05"
  }
];

const BY_SLUG = new Map(SETUP.map((s) => [s.slug, s]));

export function setupFor(slug: string) {
  return BY_SLUG.get(slug);
}
