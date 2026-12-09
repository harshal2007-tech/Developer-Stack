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

The interface is **light-only**: warm paper surfaces, oversized Bricolage Grotesque headlines and a category colour system built from fresh, saturated paired category colours (light fills for card blocks and category tiles, deep companion tones for numerals and small markers). Every category has a primary colour and a companion tone; tool cards, category headers and navigation markers reuse the same pair, and each card is closed by one solid category rule rather than a split colour. A slow spectrum rule is reserved for the Dashboard, Stack Architect and category pages. There is no dark mode and no public account layer; bookmarks are stored in the browser instead. The navigation is **circular pill** style: Dashboard, Explore, Categories, Open Source, Build, About, with Bookmarks one click away in the header and the Categories / Build clusters opening circular mega panels.

The **hero headline** now uses a condensed poster face with a safely-set leading (`USE SMARTER` over `BUILD BETTER`) and one italic serif accent word, so it reads as a loud poster headline without letters colliding.

## What you can do

| Area | What it gives you |
| --- | --- |
| **Explore** | Search 400 tools across 18 categories. Filter by category, tool type, how you run it and who it is good for; open source, free and paid views stay one click away. Every view has a shareable URL, and every tool card has a native share / copy-link action. |
| **Bookmarks** | Save a tool from its card or detail page, then open **Bookmarks** from the header. The list lives in the browser with no sign-in, survives reloads and stays in sync across tabs. |
| **Compare** | Put up to four tools side by side on pricing, licence, hosting, GitHub activity and trade-offs. Switch to the compatibility tab to check documented integrations and overlapping roles. |
| **Stack Architect** | Pick an app type and optional constraints (open source, self-hosted, beginner friendly, budget). Get a layer-by-layer stack with the reason for each pick, alternatives and compatibility notes. Layers are identified by tool logos, not step numbers. |
| **Workflows** | Eight guided builds with the tools, order of work, security checks, deployment steps and links to official docs. |
| **Open Source Explorer** | Every project with a public GitHub repository: stars, freshness, releases, licence, health and a clear **Used for** label, with archived code flagged first. Statistics come from a committed snapshot that a free GitHub Actions workflow refreshes weekly. A **Domains** view collects verified free-domain offers, including one-year student registrations and community subdomains. |
| **Intelligence** | Cost calculator, migration assistant, stack health monitor, licence awareness, production readiness and the other evaluation tools in one place. The cost calculator adds a lazy-drawn Apache ECharts “where the money goes” split of a stack's paid lines, with an accessible HTML legend beside it. |
| **Groundwork** | The learning section: free courses, official documentation, open curricula, roadmaps, practice platforms and student developer benefits, organised into paths. |
| **Editing** | The catalog is versioned content: add, edit or feature tools in `convex/data/*.ts`, refresh GitHub statistics with `npm run sync:repos`, then commit. There is no runtime admin database, so the site has no server to breach, bill or suspend. |

## Design

- **Editorial, not template.** Warm paper surfaces, ink type, condensed Anton poster headlines and colour-band cards give the product a printed-event-poster voice. The layout is built mobile-first and checked at 320–430px as well as on desktop.
- **Category colour with a job.** Each category owns a fresh primary and companion colour — light, saturated fills for card blocks and category tiles, deep companion tones for numerals and small markers. The primary drives the card block and both card rules; the companion appears only in small markers and logo tiles. The same pair follows every tool in that category, from its card to its detail page.
- **Real tool marks.** Card headers show the tool's official logo (fetched from the tool's own domain at render time) with a monogram tile behind while it loads and as a fallback. Layers and stack rows use the same component, so a layer is identified by its actual mark.
- **Circular navigation.** The header nav is one circular pill with six destinations; active states use an ink pill with an inset category accent ring. Mega panels for Categories and Build open from the same pill language.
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
| Backend / database | None at runtime. The catalog is compiled from versioned data; GitHub statistics are a committed JSON snapshot. |
| Auth | None. The public site has no accounts; bookmarks stay in the browser. |
| Design | Custom Tailwind design tokens (`src/app/globals.css`), Anton / Bricolage Grotesque / Instrument Serif / Inter / JetBrains Mono, inline SVG brand system |
| Testing | Playwright (desktop + mobile projects, including a no-horizontal-overflow check) |
| Hosting | Vercel Hobby (static pages, no server functions) |

Catalog content lives in `convex/data/*.ts`; `src/lib/catalog.ts` compiles it in memory and every page is prerendered. A free GitHub Actions workflow (`.github/workflows/refresh-repos.yml`) refreshes `src/data/repos.snapshot.json` weekly. There is no database, auth service, cron server or storage to pay for, and no runtime query that can hit a quota. See `docs/migration-static.md` for the full architecture and trade-offs.

## Local development

```bash
npm install
npm run dev               # Next.js only; no backend or Docker required
```

Open http://localhost:3000. No environment variables are needed for the public site. To refresh GitHub stars and releases locally, use the GitHub CLI (the token stays in its keyring):

```bash
npm run sync:repos
```

The public site has no sign-up or sign-in pages. `/admin` explains the repository-based content workflow.

The Open Source Explorer also reads an optional, separate GitHub REST overlay. It is generated category by category, keyed by numeric GitHub repository id, and merged only into the explorer data; the original 318-repo snapshot and every other page stay untouched:

```bash
GITHUB_TOKEN=... npm run sync:github-api   # optional token; anonymous works too
```

The token is read from the process environment only, is used only for `api.github.com`, and is never stored in the overlay. `src/data/github-api.snapshot.json` is committed so the explorer remains static and fast; if it is missing or invalid, the explorer falls back to the original snapshot. `--enrich-existing` refreshes REST fields for all 318 existing repositories, and `GITHUB_API_SNAPSHOT=off` disables the overlay for fallback testing.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run verify:catalog    # schema checks + live check of every official/docs/GitHub link
npm run test:e2e          # Playwright against a local server
npm run build
```

## Deploying

Production runs on **Vercel Hobby** (`developer-ai-stack`, team Hask) and is entirely static.

- Vercel builds with the default `npm run build`; no Convex deploy step, deploy key or backend env var is involved.
- Only `NEXT_PUBLIC_SITE_URL` is used (canonical links, sitemap, Open Graph). It is optional locally because the default is the production URL.
- Deploy with `vercel deploy --prod`. The weekly snapshot workflow commits fresh data to `main`; publish it with the next deploy. Automatic deploys on push need the Vercel GitHub App (Project Settings → Git), which is not installed yet.
- To refresh GitHub statistics without waiting for the schedule, run `npm run sync:repos` locally and commit `src/data/repos.snapshot.json`.

On networks with broken IPv6, Node-based CLIs can time out. Run `set NODE_OPTIONS=--dns-result-order=ipv4first` first.

The old Convex backend code remains in `convex/` for reference and possible future reactivation, but nothing in the running site imports or calls it.

## Project structure

```
src/app/            routes, metadata, redirects and global styles
src/components/     header, brand mark, explorer, cards and feature UI
src/data/           features, workflows, stacks, GitHub snapshot and category palettes
src/lib/            catalog compiler, verification helpers and intelligence logic
convex/             versioned catalog source + the retired Convex backend (not used at runtime)
docs/screenshots/   README images
```

## Content accuracy

Descriptions are original summaries written from official sites and documentation. “Open source” is shown only for OSI-approved licences. Pricing labels describe the model (free, freemium, paid), not prices. Popularity is never invented: “Popular tools” are editor’s picks, ranked from editorial judgement and live GitHub activity. Every tool keeps its official links and last-verified date.
