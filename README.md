<p align="center">
  <img src="public/brand/logo.svg" width="72" height="72" alt="Developer AI Stack logo" />
</p>

<h1 align="center">Developer AI Stack</h1>

<p align="center"><strong>Build on verified ground.</strong></p>

<p align="center">
  A verified index of developer tools, open-source projects, AI models and MCP servers — with the evidence to choose between them.
</p>

<p align="center">
  <a href="https://developer-ai-stack.vercel.app"><strong>Live site →</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/harshal2007-tech/DeveloperAI-Stack">GitHub</a>
  &nbsp;·&nbsp;
  <a href="https://developer-ai-stack.vercel.app/explore">Explore the catalog</a>
</p>

![Developer AI Stack homepage](docs/screenshots/home-dark.png)

## What it is

Developer AI Stack is a working directory for people choosing a modern stack. It combines a **400-tool catalog** with comparison, compatibility, cost, licence and maintenance tools, so a shortlist can be checked against official sources before it becomes architecture.

The default theme is a warm graphite dark interface. The light theme is a first-class alternative. Both share the same six-item navigation: **Dashboard, Explore, Categories, Open Source, Build, Bookmarks**.

## What you can do

| Area | What it gives you |
| --- | --- |
| **Explore** | Search 400 tools across 18 categories. Filter by category, tool type, how you run it and who it is good for; open source, free and paid views stay one click away. Every view has a shareable URL. |
| **Compare** | Put up to four tools side by side on pricing, licence, hosting, GitHub activity and trade-offs. Switch to the compatibility tab to check documented integrations and overlapping roles. |
| **Stack Architect** | Pick an app type and optional constraints (open source, self-hosted, beginner friendly, budget). Get a layer-by-layer stack with the reason for each pick, alternatives and compatibility notes. |
| **Workflows** | Eight guided builds with the tools, order of work, security checks, deployment steps and links to official docs. |
| **Open Source Explorer** | Every project with a public GitHub repository: live stars, freshness, releases, licence, health and a clear **Used for** label, with archived code flagged first. |
| **Intelligence** | Cost calculator, migration assistant, stack health monitor, licence awareness, production readiness and the other evaluation tools in one place. |
| **Accounts** | Username/password sign-in, bookmarks, recently viewed history (optional), profile, theme and privacy settings. |
| **Admin** | Add, edit, publish and feature tools, verify links, upload logos and manage categories. Permissions are checked server-side in every Convex function. |

## Design

- **One accent, used sparingly.** Signal green marks actions, selected states and verification. In dark mode, category colour is limited to a thin stripe or icon tint; the light theme keeps its full-colour card headers.
- **Graphite, not neon.** Dark surfaces use near-black warm graphite, quiet borders and restrained shadows. No gradient blobs or glow effects.
- **A real brand mark.** Three stacked planes with a signal-green top layer, shared by the header, footer, favicon and Open Graph metadata.
- **Readable in both themes.** Light mode keeps full-contrast text and dark-green accents; the theme switcher stays available in Settings and the command palette.
- **Built for scanning.** Space Grotesk for display, Inter for body copy and JetBrains Mono for labels and technical values.

## Screens

| Explore | Open Source | Stack Architect |
| --- | --- | --- |
| ![Explore filters and tool cards](docs/screenshots/explore-dark.png) | ![Open Source Explorer](docs/screenshots/open-source-dark.png) | ![Stack Architect app types](docs/screenshots/stack-builder-dark.png) |

<p align="center">
  <img src="docs/screenshots/home-mobile.png" width="340" alt="Developer AI Stack on mobile" />
</p>

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4 |
| Backend / database | Convex (queries, mutations, file storage) |
| Auth | Convex Auth 2 (username + password) |
| Design | Custom Tailwind design tokens (`src/app/globals.css`), Space Grotesk / Inter / JetBrains Mono, inline SVG brand system |
| Testing | Playwright (desktop + mobile projects) |
| Hosting | Vercel (frontend) + Convex Cloud (backend) |

Catalog content lives in `convex/data/*.ts` and is loaded with `npm run seed`. Public pages read it through cached server functions in `src/lib/catalog.ts`; admin edits invalidate that cache through `src/app/admin/actions.ts`.

## Local development

```bash
npm install
npx convex dev            # first run: log in or choose a local deployment; writes .env.local
npm run seed              # loads categories and tools
npx convex env set ADMIN_USERNAMES "your-username"
npm run dev               # Convex + Next.js together
```

Open http://localhost:3000 and create an account with the username you set as admin to reach `/admin`.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run verify:catalog    # schema checks + live check of every official/docs/GitHub link
npm run test:e2e          # Playwright; set E2E_ADMIN_PASSWORD to include the admin flow
npm run build
```

## Deploying

Production runs on **Vercel** (`developer-ai-stack`, team Hask) with the **Convex** production deployment `fearless-curlew-82`.

- **Backend changes** (anything in `convex/`): `npx convex deploy`.
- **Frontend**: Vercel builds with the default `npm run build`. `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_SITE_URL` are set in the Vercel project. Deploy with `vercel deploy --prod`, or push to `main` once the GitHub repository is connected to the Vercel project.
- **One-time production setup** (already done):
  ```bash
  npx convex run seed:run --prod
  npx convex env set ADMIN_USERNAMES "your-username" --prod
  ```
  No auth key setup is needed: Convex Auth 2 signs tokens with the deployment's built-in key.

To have Vercel deploy Convex too, add a Convex production deploy key as `CONVEX_DEPLOY_KEY` and set the build command to `npm run build:vercel`.

On networks with broken IPv6, Node-based CLIs can time out. Run `set NODE_OPTIONS=--dns-result-order=ipv4first` first.

## Project structure

```
src/app/            routes, metadata, redirects and global styles
src/components/     header, brand mark, explorer, cards and feature UI
src/data/           features, workflows, stacks and licence data
src/lib/            catalog reads, verification helpers and intelligence logic
convex/             schema, queries, mutations, auth and seed data
docs/screenshots/   README images
```

## Content accuracy

Descriptions are original summaries written from official sites and documentation. “Open source” is shown only for OSI-approved licences. Pricing labels describe the model (free, freemium, paid), not prices. Popularity is never invented: “Popular tools” are editor’s picks, and community rankings use real bookmark counts. Every tool keeps its official links and last-verified date.
