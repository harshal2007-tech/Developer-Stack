# Developer AI Stack

**Everything You Need to Build Smarter.** A curated, verified discovery platform for the tools, platforms and AI agents behind every layer of a modern app:

Discover → Choose → Build → Test → Secure → Deploy → Monitor → Maintain.

**Live:** [developer-ai-stack.vercel.app](https://developer-ai-stack.vercel.app)

## Features

- **18 categories, 400 verified tools.** Every category has at least 11 tools, and each tool can be listed in several relevant categories.
- **Build workflows.** Step-by-step stacks for real products, with the tools, security checks and deployment steps for each stage.
- **Compare & Compatibility.** Put up to four tools side by side on pricing, licensing, hosting, GitHub activity and trade-offs, then switch to the compatibility view to check officially documented integrations and overlapping roles.
- **Category pages and tool detail pages.** Detail pages include overview, features, use cases, advantages, limitations, alternatives, related tools and official links.
- **Search and filters.** Full-text search across names, descriptions, tags, features and use cases. Open Source / Free / Paid segments sit above the results; the sidebar keeps the two decisions that matter most — category and license — while quick chips cover beginner friendly, commercial use, self-hosting and free tiers. Every view has shareable URL state.
- **Build My Tech Stack.** Recommended stacks for 7 app types, with the reason for each pick, alternatives and compatibility notes.
- **Light and dark themes.** Dark is the default; the light theme keeps the same layout with contrast-aware text and accents, and the theme switch stays available in Settings and the command palette.
- **Accounts.** Username/password sign-in (Convex Auth, refresh token in an httpOnly cookie), bookmarks, recently viewed history (can be turned off), profile, and theme and privacy settings.
- **Admin dashboard.** Add, edit, delete, publish and feature tools, verify links, upload logos and manage categories. Admin rights are checked on the server in every Convex function.
- **SEO.** Per-page metadata, Open Graph, JSON-LD, sitemap and robots.
- **Security.** CSP, HSTS, frame and referrer policies, https-only outbound links, and server-side input validation.

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4 |
| Backend / database | Convex (queries, mutations, file storage) |
| Auth | Convex Auth 2 (username + password) |
| Design | OpenPencil (`design/developer-ai-stack.op`, exports in `design/exports/`); dark-first UI, light theme, contrast-aware category accents |
| Testing | Playwright (desktop + mobile projects) |
| Hosting | Vercel (frontend) + Convex Cloud (backend) |

Catalog content lives in `convex/data/*.ts` and is loaded with `npm run seed`. Public pages read it through cached server functions (`src/lib/catalog.ts`). Admin edits invalidate that cache through `src/app/admin/actions.ts`.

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

## Content accuracy

Descriptions are original summaries written from official sites and documentation. "Open source" is shown only for OSI-approved licenses. Pricing labels describe the model (Free, Freemium, Paid), not prices. Popularity is never invented: "Popular tools" are editor's picks and community rankings use real bookmark counts.
