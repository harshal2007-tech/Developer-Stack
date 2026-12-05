// Migration paths for the Migration Assistant. Steps, commands and caveats are
// summarized from each official guide (`guideUrl`, fetched on `verifiedAt`);
// commands are copied exactly as the guide prints them. When no official guide
// exists, `official` is false and the page says so rather than inventing steps.

export type Migration = {
  from: string;
  to: string;
  title: string;
  official: boolean;
  guideUrl: string;
  extraUrls: string[];
  steps: string[];
  commands: string[];
  caveats: string[];
  /** Editorial estimate, not from the guide. */
  effort: "small" | "medium" | "large";
  notes?: string;
  verifiedAt: string;
};

export const MIGRATIONS: Migration[] = [
  {
    "from": "jest",
    "to": "vitest",
    "title": "Jest to Vitest",
    "official": true,
    "guideUrl": "https://vitest.dev/guide/migration/jest",
    "extraUrls": [
      "https://vitest.dev/guide/migration"
    ],
    "steps": [
      "Enable the globals config option, or import test APIs from 'vitest' instead of relying on Jest globals",
      "Rewrite jest.mock factories to return an object with every export (e.g. default) defined explicitly",
      "Replace jest.requireActual with await vi.importActual and import types such as Mock from 'vitest' instead of the jest namespace",
      "Convert done-callback tests to async/await or Promise-based tests",
      "Replace jest.setTimeout with vi.setConfig({ testTimeout }) and rename JEST_WORKER_ID usage to VITEST_POOL_ID",
      "Set sequence.hooks to 'list' if you depend on Jest's sequential hook order"
    ],
    "commands": [],
    "caveats": [
      "Vitest's mockReset restores the original implementation instead of an empty function returning undefined",
      "Mocks in <root>/__mocks__ are not loaded unless vi.mock() is called",
      "Jest's legacy timers are not supported",
      "Test names are joined with ' > ', so -t patterns spanning suite and test must be updated"
    ],
    "effort": "medium",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "cra",
    "to": "vite",
    "title": "Create React App to Vite",
    "official": false,
    "guideUrl": "https://react.dev/blog/2025/02/14/sunsetting-create-react-app",
    "extraUrls": [
      "https://vite.dev/guide/"
    ],
    "steps": [],
    "commands": [],
    "caveats": [
      "React states Create React App is deprecated for new apps and continues only in maintenance mode"
    ],
    "effort": "medium",
    "notes": "vite.dev's guide navigation has no Create React App migration page. React's official deprecation post recommends migrating to a framework or a build tool such as Vite, but the Vite CRA guide it links (robinwieruch.de) is third-party, not maintained by Vite or React.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "eslint",
    "to": "biome",
    "title": "ESLint + Prettier to Biome",
    "official": true,
    "guideUrl": "https://biomejs.dev/guides/migrate-eslint-prettier/",
    "extraUrls": [
      "https://biomejs.dev/installation/migrate-from-other-tools/"
    ],
    "steps": [
      "Run biome migrate eslint to port rules, globals, overrides and ignore patterns into biome.json",
      "Optionally add --include-inspired to also migrate rules that are only inspired by ESLint rules",
      "Run biome migrate prettier to port formatter options and .prettierignore patterns",
      "Review the generated biome.json before relying on it",
      "Enable Biome's VCS integration if you want .gitignore'd files skipped as Prettier did",
      "Remove ESLint, Prettier and their plugins and switch to Biome's editor extension"
    ],
    "commands": [
      "npx biome migrate eslint --write",
      "npx biome migrate eslint --write --include-inspired",
      "npx biome migrate prettier --write"
    ],
    "caveats": [
      "The ESLint migration sets the rule preset to none, so only explicitly migrated rules run",
      "Even with inspired rules, results do not behave exactly like ESLint",
      "Plugins or shared configs with cyclic references cannot be loaded; comment them out, migrate, then configure those rules by hand",
      "Biome's formatter defaults differ from Prettier's, so the command writes every option explicitly"
    ],
    "effort": "small",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "npm",
    "to": "pnpm",
    "title": "npm to pnpm",
    "official": true,
    "guideUrl": "https://pnpm.io/cli/import",
    "extraUrls": [
      "https://pnpm.io/installation"
    ],
    "steps": [
      "Install pnpm using the installer for your OS",
      "Verify the install with pnpm --version in a new terminal",
      "If using workspaces, declare them in pnpm-workspace.yaml first",
      "Run pnpm import to generate pnpm-lock.yaml from package-lock.json or npm-shrinkwrap.json"
    ],
    "commands": [
      "npx get-pnpm",
      "pnpm --version",
      "pnpm import"
    ],
    "caveats": [
      "pnpm import is not a one-to-one conversion; versions can differ where the source lockfile does not satisfy the manifests",
      "An existing pnpm-lock.yaml is replaced (restored if the import fails)",
      "Without a supported lockfile the command fails with ERR_PNPM_LOCKFILE_NOT_FOUND",
      "The installer requires Node.js 22.13+"
    ],
    "effort": "small",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "firebase",
    "to": "supabase",
    "title": "Firebase to Supabase",
    "official": true,
    "guideUrl": "https://supabase.com/docs/guides/platform/migrating-to-supabase/firestore-data",
    "extraUrls": [
      "https://supabase.com/docs/guides/platform/migrating-to-supabase/firebase-auth",
      "https://supabase.com/kb/guides/migrate-from-firestore-data",
      "https://supabase.com/kb/guides/migrate-from-firebase-auth"
    ],
    "steps": [
      "Clone the supabase-community/firebase-to-supabase repository",
      "Create supabase-service.json with your project's Session pooler host, user and database password",
      "Generate a Firebase Admin SDK private key and save it as firebase-service.json",
      "Dump each Firestore collection to JSON (optionally reshaping it with a custom hook) and import it into Postgres",
      "For Auth, save Firebase's password hash parameters, export users to JSON, then import them into auth.users"
    ],
    "commands": [
      "git clone https://github.com/supabase-community/firebase-to-supabase.git",
      "node firestore2json.js <collectionName> [<batchSize>] [<limit>]",
      "node json2supabase.js <path_to_json_file> [<primary_key_strategy>] [<primary_key_name>]",
      "node import_users.js <path_to_json_file> [<batch_size>]"
    ],
    "caveats": [
      "Each Firestore collection is flattened into a single table with text, numeric, boolean or jsonb columns",
      "Complex nested data must be split into related tables with custom hooks before import",
      "Verifying existing Firebase passwords on first login requires the more advanced middleware approach in the repo"
    ],
    "effort": "large",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "heroku",
    "to": "render",
    "title": "Heroku to Render",
    "official": true,
    "guideUrl": "https://render.com/docs/migrate-from-heroku",
    "extraUrls": [],
    "steps": [
      "Catalog each Heroku app's Procfile processes, config vars, and Postgres/Key-Value add-ons",
      "Create Render Postgres and Key Value instances first and copy their internal URLs",
      "Create a web service for the web process (release command as pre-deploy) and background workers for other processes",
      "Set environment variables, using internal datastore URLs for DATABASE_URL and REDIS_URL",
      "Scale up Render datastores, put Heroku in maintenance mode, then back up and restore Postgres data",
      "Point custom-domain DNS records to Render"
    ],
    "commands": [
      "heroku maintenance:on --app <YOUR HEROKU APP NAME>",
      "heroku pg:backups:capture --app <YOUR HEROKU APP NAME>",
      "heroku pg:backups:download --app <YOUR HEROKU APP NAME>",
      "pg_restore --verbose  --no-acl --no-owner -d <YOUR RENDER DB EXTERNAL CONNECTION STRING> latest.dump"
    ],
    "caveats": [
      "Moving data and DNS requires some downtime; schedule it off-hours",
      "Services do not share environment variables by default; use an environment group or set them on each service",
      "Render provides no free plan for background workers",
      "For databases over 20 GB or under heavy load, use Heroku's large-database backup instructions"
    ],
    "effort": "large",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "heroku",
    "to": "railway",
    "title": "Heroku to Railway",
    "official": true,
    "guideUrl": "https://docs.railway.com/platform/migrate-from-heroku",
    "extraUrls": [],
    "steps": [
      "Run the Railway CLI from the directory that contains your service code",
      "Log in and create a new Railway project",
      "Push the code into a service and assign it a domain",
      "Export Heroku config vars in .env format and paste them into the service's Variables Raw Editor",
      "Deploy the staged variable changes"
    ],
    "commands": [
      "railway login",
      "railway init",
      "railway up -d",
      "heroku config --shell --app <your-heroku-app>"
    ],
    "caveats": [
      "Procfiles are supported but only a single process for now",
      "The guide covers a simple web service only; database migration is more involved and not covered step-by-step"
    ],
    "effort": "small",
    "notes": "The suggested URL docs.railway.com/guides/migrate-from-heroku returned 404; the current guide lives under /platform/.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "heroku",
    "to": "fly-io",
    "title": "Heroku to Fly.io",
    "official": true,
    "guideUrl": "https://docs.fly.io/getting-started/migrate-from-heroku",
    "extraUrls": [
      "https://fly.io/docs/getting-started/migrate-from-heroku/"
    ],
    "steps": [
      "Export Heroku config vars (excluding Heroku-managed DATABASE_URL, REDIS_URL, HEROKU_*) and note add-ons and process types",
      "Run fly launch to detect the app, generate a Dockerfile and fly.toml, without deploying yet",
      "Create Managed Postgres, dump Heroku data with pg_dump, restore with fly mpg connect, then attach it",
      "Create Redis if needed and import secrets",
      "Map Procfile processes and release command in fly.toml, then deploy and verify",
      "Add certificates for custom domains, update DNS, then scale down and remove the Heroku app"
    ],
    "commands": [
      "fly launch --no-deploy",
      "fly mpg create --name your-app-db --region iad",
      "cat heroku-env.txt | fly secrets import -a your-app-name",
      "fly deploy"
    ],
    "caveats": [
      "The exported secrets file contains secrets and must not be committed to git",
      "Restore errors about pg_stat_statements and Heroku event triggers are safe to ignore; other errors mean a statement did not run",
      "If a restore is interrupted, do not rerun it on the same database; restore into a new empty database",
      "Fly Redis does not support importing existing data"
    ],
    "effort": "large",
    "notes": "The fly.io/docs URL 301-redirects to docs.fly.io.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "express",
    "to": "fastify",
    "title": "Express to Fastify",
    "official": true,
    "guideUrl": "https://github.com/fastify/fastify-express",
    "extraUrls": [],
    "steps": [
      "Install @fastify/express",
      "Register the plugin, then mount Express middleware or a whole Express app with fastify.use()",
      "Register the same body parsers Express needs (e.g. express.json()) since the plugin is Express underneath",
      "Replace common middleware with Fastify equivalents such as @fastify/helmet, @fastify/cors and @fastify/static",
      "Migrate Express-specific code to native Fastify over time"
    ],
    "commands": [
      "npm i @fastify/express"
    ],
    "caveats": [
      "Not intended as a long-term solution",
      "HTTP/2 is not supported because Express does not support Node's HTTP/2 module",
      "Middleware runs in the onRequest hook phase, so registration order matters",
      "body-parser with Fastify routes can hang POST requests; use @fastify/formbody with expressHook: 'preHandler'"
    ],
    "effort": "medium",
    "notes": "Official Fastify-org plugin README (@fastify/express), an Express compatibility layer intended for incremental transition; not a full step-by-step migration guide.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "nextjs-pages",
    "to": "nextjs",
    "title": "Next.js Pages Router to App Router",
    "official": true,
    "guideUrl": "https://nextjs.org/docs/app/guides/migrating/app-router-migration",
    "extraUrls": [],
    "steps": [
      "Update to the latest Next.js and create an app directory alongside pages",
      "Create a root app/layout.tsx with html and body tags, moving _app/_document content into it",
      "Replace next/head with the Metadata API",
      "Migrate pages incrementally: move the page component into a 'use client' component and import it from a new page.tsx",
      "Switch to next/navigation hooks (useRouter, usePathname, useSearchParams)",
      "Replace getServerSideProps/getStaticProps/getStaticPaths with fetch caching options and generateStaticParams",
      "Move API routes to Route Handlers and update styling config such as Tailwind content paths"
    ],
    "commands": [
      "pnpm add next@latest react@latest react-dom@latest",
      "pnpm add -D eslint-config-next@latest",
      "pnpm add next@latest"
    ],
    "caveats": [
      "Pages in app are Server Components by default",
      "Keep _app/_document while migrating; styles in app/layout do not apply to pages/*",
      "Navigating between routes served by different routers causes a hard navigation and next/link does not prefetch across routers",
      "The new useRouter has no pathname, query, locale, asPath or isFallback"
    ],
    "effort": "medium",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "auth0",
    "to": "clerk",
    "title": "Auth0 to Clerk",
    "official": true,
    "guideUrl": "https://clerk.com/docs/guides/development/migrating/auth0",
    "extraUrls": [
      "https://clerk.com/docs/guides/development/migrating/overview"
    ],
    "steps": [
      "Install the Clerk CLI, sign in, and link the project to your Clerk application",
      "Authorize an Auth0 machine-to-machine app with the read:users scope and note its tenant domain, client ID and secret",
      "Export users with clerk migrate export auth0",
      "Optionally request password hashes from Auth0 support and add them as passwordHash to export.json",
      "Run the import with --dry-run, then rerun with --yes",
      "Verify with clerk migrate runs and clerk users list; undo with clerk migrate undo if needed"
    ],
    "commands": [
      "npm install -g clerk",
      "clerk migrate export auth0 --domain <auth0_tenant_domain> --client-id <client_id>",
      "clerk migrate import <export_run_id> --dry-run",
      "clerk migrate undo <import_run_id> --dry-run"
    ],
    "caveats": [
      "Auth0's Management API does not return password hashes; without a support request users must reset passwords",
      "The users endpoint stops at 1,000 users; larger tenants need Auth0's bulk user export job",
      "New development instances are limited to 100 users",
      "Social accounts and MFA enrollments do not migrate"
    ],
    "effort": "large",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "authjs",
    "to": "better-auth",
    "title": "Auth.js (NextAuth) to Better Auth",
    "official": true,
    "guideUrl": "https://www.better-auth.com/docs/guides/next-auth-migration-guide",
    "extraUrls": [],
    "steps": [
      "Install and set up a Better Auth server instance following its installation guide",
      "Create a client instance with createAuthClient",
      "Rename app/api/auth/[...nextauth] to [...all] and update the route handler",
      "Replace Auth.js sign-in, sign-out and session calls on client and server",
      "Protect resources with per-page or per-route auth checks rather than Proxy (Middleware)",
      "If using database sessions, migrate tables to Better Auth's core schema"
    ],
    "commands": [],
    "caveats": [
      "The two projects have different design philosophies, so migration requires careful planning",
      "Passwords must live in the account table: create a record with providerId 'credential' per user or password sign-ins fail",
      "Schema differences include required name/email/emailVerified, boolean emailVerified, and camelCase account fields"
    ],
    "effort": "large",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "mysql",
    "to": "postgresql",
    "title": "MySQL to PostgreSQL",
    "official": false,
    "guideUrl": "https://wiki.postgresql.org/wiki/Converting_from_other_Databases_to_PostgreSQL#MySQL",
    "extraUrls": [],
    "steps": [],
    "commands": [],
    "caveats": [],
    "effort": "large",
    "notes": "The official PostgreSQL wiki's MySQL section is a directory of third-party conversion tools (e.g. pgloader, pg_chameleon, PostgreSQL Migrator), not a step-by-step migration guide. For a step-by-step pgloader walkthrough see the Neon entry (mysql -> neon).",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "mongodb",
    "to": "postgresql",
    "title": "MongoDB to PostgreSQL",
    "official": false,
    "guideUrl": "https://wiki.postgresql.org/wiki/Converting_from_other_Databases_to_PostgreSQL#MongoDB",
    "extraUrls": [],
    "steps": [],
    "commands": [],
    "caveats": [],
    "effort": "large",
    "notes": "The PostgreSQL wiki's MongoDB section only links third-party articles and tools; no official PostgreSQL or MongoDB migration guide was found.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "terraform",
    "to": "opentofu",
    "title": "Terraform to OpenTofu",
    "official": true,
    "guideUrl": "https://opentofu.org/docs/intro/migration/migration-guide/",
    "extraUrls": [
      "https://opentofu.org/docs/intro/migration/"
    ],
    "steps": [
      "Back up state files (local or remote) and commit configuration, ideally on a migration branch",
      "Install OpenTofu and verify the version",
      "Run tofu init in the project directory",
      "Run tofu plan and confirm it shows no unexpected changes",
      "Run tofu apply to update the state format if needed",
      "Test with a small, non-critical change"
    ],
    "commands": [
      "tofu --version",
      "tofu init",
      "tofu plan",
      "tofu apply"
    ],
    "caveats": [
      "If the plan shows unexpected changes, do not apply them; investigate or roll back",
      "Rolling back means restoring state backups and re-running terraform init and terraform plan",
      "Configurations linked via terraform_remote_state need extra care (separate interdependent-configurations guide)"
    ],
    "effort": "small",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "docker",
    "to": "podman",
    "title": "Docker to Podman",
    "official": true,
    "guideUrl": "https://podman-desktop.io/docs/migrating-from-docker",
    "extraUrls": [
      "https://podman-desktop.io/docs/migrating-from-docker/aliasing-the-docker-cli",
      "https://podman.io/docs/installation"
    ],
    "steps": [
      "Install Podman and create and start a Podman machine (Mac/Windows)",
      "Import your saved containers into Podman Desktop using the CLI",
      "Enable Podman Desktop's Docker Compatibility feature",
      "Alias the Docker CLI (or create a persistent docker wrapper) so docker runs Podman",
      "Configure the Docker-compatible environment in the Docker Compatibility settings"
    ],
    "commands": [
      "podman machine init",
      "podman machine start",
      "Set-Alias -Name docker -Value podman",
      "docker run docker.io/hello-world"
    ],
    "caveats": [
      "Aliasing the CLI does not affect tools that use the Docker socket directly (e.g. Testcontainers); enable Docker compatibility or set DOCKER_HOST",
      "A shell alias is only visible inside that shell; use a persistent command on PATH to keep scripts working",
      "Podman supports most Docker commands but not all behave identically"
    ],
    "effort": "small",
    "notes": "Guide is from Podman Desktop, an official Podman Container Tools project linked from podman.io. podman.io/docs itself has no dedicated Docker migration page.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "redis",
    "to": "valkey",
    "title": "Redis to Valkey",
    "official": true,
    "guideUrl": "https://valkey.io/topics/migration/",
    "extraUrls": [],
    "steps": [
      "Confirm your Redis version is OSS 2.x-7.2.x, which Valkey supports",
      "Choose a method: physical migration (copy RDB snapshot), replication, or migrating specific keys",
      "For physical migration, disconnect clients, record INFO KEYSPACE, SAVE, copy the RDB file, stop Redis and start Valkey",
      "For replication, make Valkey a replica with REPLICAOF, wait for master_link_status:up, switch apps, then REPLICAOF NO ONE",
      "For clusters, add Valkey nodes as replicas, fail over to promote them, then remove Redis nodes",
      "Verify key counts match on Valkey"
    ],
    "commands": [
      "redis-cli -h 127.0.0.1 -p 6379",
      "docker cp redis-container-name:/dir-name/dbfilename <path/on/host>/dbfilename",
      "docker exec -it myvalkey valkey-cli",
      "redis-cli --cluster del-node 127.0.0.1:6379 node-id"
    ],
    "caveats": [
      "Redis CE 7.4 and later produce data files that are not compatible with Valkey",
      "Physical migration requires downtime and risks data loss under heavy writes unless connections are closed",
      "If AOF is enabled in Valkey, disable it on first start or the copied RDB file is not imported",
      "Valkey reports redis_version:7.2.4 in INFO; use server_name and valkey_version to detect it"
    ],
    "effort": "medium",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "vault",
    "to": "openbao",
    "title": "HashiCorp Vault to OpenBao",
    "official": false,
    "guideUrl": "https://openbao.org/community/policies/migration/",
    "extraUrls": [
      "https://openbao.org/docs/",
      "https://openbao.org/docs/upgrading/"
    ],
    "steps": [],
    "commands": [],
    "caveats": [],
    "effort": "large",
    "notes": "No step-by-step Vault-to-OpenBao migration guide was found in openbao.org/docs. The official migration policy says OpenBao targets API compatibility (with limited seal compatibility); operators on a supported subset can drop-in replace like an upgrade, while others need a one-time migration.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "selenium",
    "to": "playwright",
    "title": "Selenium to Playwright",
    "official": false,
    "guideUrl": "https://playwright.dev/docs/protractor",
    "extraUrls": [],
    "steps": [],
    "commands": [],
    "caveats": [],
    "effort": "medium",
    "notes": "https://playwright.dev/docs/selenium returns 404. Playwright's official migration pages found cover Protractor (and link to Puppeteer), not Selenium.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "cypress",
    "to": "playwright",
    "title": "Cypress to Playwright",
    "official": false,
    "guideUrl": "https://playwright.dev/docs/protractor",
    "extraUrls": [],
    "steps": [],
    "commands": [],
    "caveats": [],
    "effort": "medium",
    "notes": "https://playwright.dev/docs/cypress returns 404; no official Cypress migration guide found on playwright.dev.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "prisma",
    "to": "drizzle",
    "title": "Prisma to Drizzle",
    "official": false,
    "guideUrl": "https://orm.drizzle.team/docs/guides",
    "extraUrls": [
      "https://orm.drizzle.team/docs/overview"
    ],
    "steps": [],
    "commands": [],
    "caveats": [],
    "effort": "medium",
    "notes": "https://orm.drizzle.team/docs/migrate/migrate-from-prisma, /docs/migrate-from-prisma and /docs/prisma all return 404, and the docs navigation and guides index list no Prisma migration guide.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "heroku",
    "to": "neon",
    "title": "Heroku Postgres to Neon",
    "official": true,
    "guideUrl": "https://neon.com/docs/import/migrate-from-heroku",
    "extraUrls": [],
    "steps": [
      "Install the Heroku CLI",
      "Create a Neon project and copy its unpooled connection string",
      "Retrieve your Heroku app name and Heroku Postgres database name",
      "Run heroku pg:pull into the Neon connection string",
      "Verify the tables appear in the Neon Console"
    ],
    "commands": [
      "heroku pg:links --app <app>",
      "heroku pg:pull --app [app] [heroku-pg-database] [neon-connection-string]"
    ],
    "caveats": [
      "heroku pg:pull uses pg_dump, so use an unpooled connection string rather than a pooled one"
    ],
    "effort": "medium",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "mysql",
    "to": "neon",
    "title": "MySQL (incl. PlanetScale MySQL) to Neon Postgres",
    "official": true,
    "guideUrl": "https://neon.com/docs/import/migrate-mysql",
    "extraUrls": [],
    "steps": [
      "Create a Neon project and a matching target database",
      "Collect your MySQL host, database name, username and password",
      "Copy Neon's direct (non-pooled) connection string and add the endpoint ID to the password",
      "Install pgloader and write a config.load file with the MySQL source and Neon destination",
      "Run pgloader with the config file and review its summary"
    ],
    "commands": [
      "brew install pgloader",
      "pgloader config.load"
    ],
    "caveats": [
      "Passing the endpoint ID with the password is a required workaround for pgloader's Postgres driver",
      "Use sslmode=require in connection strings; other formats may not work",
      "Neon's Free plan supports 1 GB of data",
      "pgloader in Docker may hit an SSL verify error; the guide suggests sslmode=allow with --no-ssl-cert-verification"
    ],
    "effort": "large",
    "notes": "Neon also lists a separate PlanetScale page in the same section; it was not fetched for this record.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "github-copilot",
    "to": "cursor",
    "title": "VS Code (with Copilot) to Grok Build (formerly Cursor)",
    "official": true,
    "guideUrl": "https://docs.grok.com/build/agents-window/configuration/migrations/vscode",
    "extraUrls": [
      "https://grok.com/news/cursor-is-now-grok-build"
    ],
    "steps": [
      "Open Grok Build Settings and go to General > Account",
      "Under \"VS Code Import\", click Import to bring over extensions, themes, settings and keybindings",
      "Or export a VS Code profile (Preferences: Open Profiles (UI) > Export Profile) and import it in Grok Build",
      "Activate the imported profile from the Profiles sidebar"
    ],
    "commands": [],
    "caveats": [
      "The guide covers VS Code settings and extensions; it does not mention GitHub Copilot, so plan to replace Copilot's features with Grok Build's own",
      "Grok Build often uses a slightly older VS Code version than the latest release",
      "The activity bar is horizontal by default; set workbench.activityBar.orientation to vertical if you prefer"
    ],
    "effort": "small",
    "notes": "Cursor became Grok Build on 30 Nov 2026 after SpaceX completed its acquisition of Cursor; cursor.com docs now redirect to docs.grok.com.",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "cra",
    "to": "nextjs",
    "title": "Create React App to Next.js",
    "official": true,
    "guideUrl": "https://nextjs.org/docs/app/guides/migrating/from-create-react-app",
    "extraUrls": [],
    "steps": [
      "Install next and create next.config.ts (output: 'export', distDir: 'build' for an SPA)",
      "Convert public/index.html into app/layout.tsx and move head tags to the Metadata API",
      "Import global CSS in the root layout",
      "Add an optional catch-all app/[[...slug]]/page.tsx that renders your App via a client-only dynamic import",
      "Update static image imports and rename REACT_APP_ env vars to NEXT_PUBLIC_",
      "Switch package.json scripts to next dev/build, then remove CRA artifacts and react-scripts"
    ],
    "commands": [
      "pnpm add next@latest",
      "pnpm dev",
      "next dev --webpack"
    ],
    "caveats": [
      "output: 'export' is a static export with no SSR or server features; remove it to use them",
      "Static image imports return an object, so use .src with existing img tags",
      "Next.js defaults to Turbopack; custom webpack config requires --webpack",
      "Static export does not support the useParams hook"
    ],
    "effort": "medium",
    "verifiedAt": "2026-12-05"
  },
  {
    "from": "vite",
    "to": "nextjs",
    "title": "Vite (React SPA) to Next.js",
    "official": true,
    "guideUrl": "https://nextjs.org/docs/app/guides/migrating/from-vite",
    "extraUrls": [],
    "steps": [
      "Install next and create next.config.mjs (output: 'export', distDir: './dist')",
      "Update tsconfig.json for Next.js if using TypeScript",
      "Convert index.html into app/layout.tsx and move head tags to the Metadata API",
      "Add app/[[...slug]]/page.tsx rendering your App through a client-only dynamic import",
      "Update static image imports and rename VITE_ env vars to NEXT_PUBLIC_",
      "Switch scripts to next dev/build/start, then delete Vite files and dependencies"
    ],
    "commands": [
      "pnpm add next@latest",
      "npm run dev"
    ],
    "caveats": [
      "Turbopack has no built-in handling for Vite's ?raw and ?url queries; add a matching turbopack rule",
      "Set basePath if the Vite app used a custom base URL",
      "Static image imports return an object rather than a URL string"
    ],
    "effort": "medium",
    "verifiedAt": "2026-12-05"
  }
];

/** Names for migration sources that are not catalog tools. */
export const SOURCE_LABEL: Record<string, string> = {
  cra: "Create React App",
  npm: "npm",
  heroku: "Heroku",
  "nextjs-pages": "Next.js Pages Router",
};

export const EFFORT_LABEL: Record<Migration["effort"], string> = {
  small: "Small — tooling or config swap",
  medium: "Medium — code changes across the project",
  large: "Large — data or auth migration, plan carefully",
};
