<p align="center">
  <img src="public/brand/logo.svg" width="72" height="72" alt="Developer AI Stack logo" />
</p>

<h1 align="center">Developer AI Stack</h1>

<p align="center"><strong>Use smarter Build better</strong></p>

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

![Developer AI Stack homepage](docs/screenshots/home.png)

## What it is

Developer AI Stack is a working directory for people choosing a modern stack. It combines a **400-tool catalog** with comparison, compatibility, cost, licence and maintenance tools, so a shortlist can be checked against official sources before it becomes architecture.

The interface is **light-only**: warm paper surfaces, oversized Bricolage Grotesque headlines and a category colour system built from paired Sanzo Wada combinations, deepened for contrast. Every category has a primary colour and a companion tone; tool cards, category headers and navigation markers reuse the same pair, and each card is closed by one solid category rule rather than a split colour. A slow spectrum rule is reserved for the Dashboard, Stack Architect and category pages. There is no dark mode and no public account layer; bookmarks are stored in the browser instead. The six-item navigation is **Dashboard, Explore, Categories, Open Source, Build, About**, with Bookmarks one click away in the header.

## What you can do

| Area | What it gives you |
| --- | --- |
| **Explore** | Search 400 tools across 18 categories. Filter by category, tool type, how you run it and who it is good for; open source, free and paid views stay one click away. Every view has a shareable URL, and every tool card has a native share / copy-link action. |
| **Bookmarks** | Save a tool from its card or detail page, then open **Bookmarks** from the header. The list lives in the browser with no sign-in, survives reloads and stays in sync across tabs. |
| **Compare** | Put up to four tools side by side on pricing, licence, hosting, GitHub activity and trade-offs. Switch to the compatibility tab to check documented integrations and overlapping roles. |
| **Stack Architect** | Pick an app type and optional constraints (open source, self-hosted, beginner friendly, budget). Get a layer-by-layer stack with the reason for each pick, alternatives and compatibility notes. Layers are identified by tool logos, not step numbers. |
| **Workflows** | Eight guided builds with the tools, order of work, security checks, deployment steps and links to official docs. |
| **Open Source Explorer** | Every project with a public GitHub repository: live stars, freshness, releases, licence, health and a clear **Used for** label, with archived code flagged first. A **Domains** view collects verified free-domain offers, including one-year student registrations and community subdomains. |
| **Intelligence** | Cost calculator, migration assistant, stack health monitor, licence awareness, production readiness and the other evaluation tools in one place. |
| **Groundwork** | The learning section: free courses, official documentation, open curricula, roadmaps, practice platforms and student developer benefits, organised into paths. |
| **Admin** | Add, edit, publish and feature tools, verify links, upload logos and manage categories. The editor lives at `/admin` with an inline sign-in; permissions are checked server-side in every Convex function. |

## Design

- **Editorial, not template.** Warm paper surfaces, ink type and oversized Bricolage Grotesque headlines give the product a publication-like voice. The layout is built mobile-first and checked at 320–430px as well as on desktop.
- **Category colour with a job.** Each category owns a deepened primary and companion colour from paired Sanzo Wada combinations. The primary drives the card wash and both card rules; the companion appears only in small markers and logo tiles. The same pair follows every tool in that category, from its card to its detail page.
- **One moving rule, used sparingly.** A slow six-colour spectrum line sits under the header only on the Dashboard, Stack Architect and category pages. Other pages use a single accent rule, so the motion stays special.
- **A real brand mark.** Three stacked planes with an orange top layer, shared by the header, footer and favicon.
- **Saved, not signed in.** Bookmarking is account-free: a `localStorage` list shared by every card, the tool hero and the `/bookmarks` page. Saves survive reloads, sync across tabs and are announced to screen readers.
- **One light theme.** No theme switcher, no saved dark preference and no flash of the wrong palette. `color-scheme: light` is declared at the root.
- **Built for scanning.** Bricolage Grotesque for display, Inter for body copy and JetBrains Mono for labels and technical values.

## Screens

| Explore | Open Source | Stack Architect |
| --- | --- | --- |
| ![Explore filters and tool cards](docs/screenshots/explore.png) | ![Open Source Explorer](docs/screenshots/open-source.png) | ![Stack Architect with tool-logo layers](docs/screenshots/stack-builder.png) |

The AI CLI & Desktop Agents category keeps terminal agents and desktop apps in one place, with a two-part introduction so neither side feels crowded:

![AI CLI and desktop agents](docs/screenshots/ai-cli.png)

<p align="center">
  <img src="docs/screenshots/home-mobile.png" width="340" alt="Developer AI Stack on mobile" />
</p>

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4 |
| Backend / database | Convex (queries, mutations, file storage) |
| Auth | Convex Auth 2 (username + password) for the private admin editor only |
| Design | Custom Tailwind design tokens (`src/app/globals.css`), Bricolage Grotesque / Inter / JetBrains Mono, inline SVG brand system |
| Testing | Playwright (desktop + mobile projects, including a no-horizontal-overflow check) |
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

Open http://localhost:3000. To create the administrator account, run the sign-up mutation once, then add the same username to `ADMIN_USERNAMES`:

```bash
npx convex run auth:signUpWithUsernamePassword '{"username":"your-username","password":"choose-a-strong-password"}'
```

The public site has no sign-up or sign-in pages. The only sign-in form is inside `/admin`.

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
src/data/           features, workflows, stacks, category palettes and licence data
src/lib/            catalog reads, verification helpers and intelligence logic
convex/             schema, queries, mutations, auth and seed data
docs/screenshots/   README images
```

## Content accuracy

Descriptions are original summaries written from official sites and documentation. “Open source” is shown only for OSI-approved licences. Pricing labels describe the model (free, freemium, paid), not prices. Popularity is never invented: “Popular tools” are editor’s picks, ranked from editorial judgement and live GitHub activity. Every tool keeps its official links and last-verified date.
