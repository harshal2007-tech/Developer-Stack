# Migration to a permanently free, backend-free deployment

Status: **complete and deployed**. The public site runs on Vercel Hobby with no
database, auth service, cron server or storage. Monthly cost: **$0**.

This document replaces `migration-railway.md` as the active runbook. The Railway
plan was abandoned because the free trial expired and the Hobby plan costs
$5/month; both violate the hard $0 requirement. The audit in the older document
still describes the original Convex surface accurately.

---

## 1. Why this architecture

Three constraints shaped the decision:

1. **$0/month, permanently, with no card.** Any managed database, auth service or
   container host either requires a card, a paid plan, a trial, or has a free tier
   that can suspend the project (Railway trial expired; Render/Koyeb/Fly require a
   card for usable persistence; Supabase/Neon free projects pause when idle).
2. **The catalog is already versioned content.** All 400 tools and 18 categories
   live in `convex/data/*.ts`. Only the GitHub statistics changed at runtime, and
   those are public data that can be snapshotted.
3. **The public site had no user accounts.** Bookmarks already lived in
   `localStorage`; no public page read user rows.

So the cheapest and most reliable backend is **no backend**. The catalog is
compiled from versioned TypeScript at build time, GitHub statistics come from a
committed JSON snapshot, and every page is prerendered. There is nothing to
quota-limit, suspend, bill, patch or breach.

### Provider decision

| Candidate | Why not chosen |
| --- | --- |
| Convex Cloud | Deployment disabled: free-plan limits exceeded. |
| Railway (official Convex template) | Trial expired; plan selection requires the dashboard; Hobby is $5/mo. |
| Self-hosted Convex on Render/Koyeb/Fly | Free tiers sleep, have no persistent disk on free plans, or require a card. SQLite on ephemeral storage loses data. |
| Supabase / Neon | Genuinely free, but no credentials exist yet, free projects pause when idle, and rewriting 8 tables + auth is far more churn than the site needs. |
| **Vercel Hobby + committed data + GitHub Actions** | **Chosen.** No new account, no card, no runtime service, no database, no server functions. |

---

## 2. Architecture

```
convex/data/*.ts  ──┐
                    ├─► src/lib/catalog.ts ─► Next.js prerender ─► Vercel CDN
src/data/repos.snapshot.json ─┘   (in-memory compile)              (static HTML)

GitHub Actions (weekly) ─► scripts/github-sync.mts ─► commit snapshot ─► next deploy
```

- `convex/data/*.ts` is the source of truth for the catalog (unchanged).
- `src/lib/catalog.ts` exposes the same function names and return shapes as the
  old Convex queries (`getCategories`, `getAllTools`, `getTool`, `getSlugs`,
  `getRepositories`, `getRepoStatus`, `getSlimTools`), but answers from memory.
- `src/data/repos.snapshot.json` contains 318 GitHub snapshots generated through
  the GitHub CLI (`npm run sync:repos`). It is committed.
- `.github/workflows/refresh-repos.yml` regenerates the snapshot every Monday
  with the repository's built-in `GITHUB_TOKEN` and commits only when stars,
  releases or activity changed. The commit is published by the next deploy.
  Automatic deploys on push require the Vercel GitHub App, which is not installed
  on this project; until it is, run `vercel deploy --prod` after a snapshot commit
  (or connect the repo under Project Settings → Git, which needs the user's
  GitHub authorization).
- All 486 pages (400 tool pages, 18 category pages, static features) are
  prerendered. The build makes zero network requests to any backend.

### What changed in the app

| Area | Change |
| --- | --- |
| `src/lib/catalog.ts` | Rewritten from `convex/nextjs` queries to an in-memory compiler over the versioned data and snapshot. |
| `src/app/layout.tsx` | Removed `ConvexAuthNextjsServerProvider` and the auth-driven Suspense shell. |
| `src/components/repo-freshness.tsx` | Now a server component reading the committed snapshot timestamp. |
| `src/components/oss-explorer.tsx` | Removed the live Convex query; renders the snapshot passed by the server component. |
| `src/proxy.ts`, `src/app/auth/*` | Removed. There is no session to refresh and no sign-in endpoint. |
| `src/app/admin/*` | The editor routes are gone; `/admin` explains the repository-based content workflow. The old admin components remain in `src/components/admin/` for reference only. |
| `next.config.ts` | CSP no longer allows a Convex origin; all other security headers unchanged. |
| `package.json` | `dev` is plain `next dev`; `build:vercel` is plain `next build`; added `sync:repos`. |
| Tests | Account/admin-login tests replaced with static-workflow and no-auth assertions; timing waits added where client components hydrate after the static shell. |

The entire `convex/` directory is untouched. Nothing in the running app imports it.

---

## 3. Cost

| Item | Monthly cost |
| --- | --- |
| Vercel Hobby (static hosting + CDN) | $0 |
| GitHub repository + GitHub Actions (public data) | $0 |
| Database | $0 (none) |
| Auth | $0 (none) |
| Cron / background jobs | $0 (GitHub Actions schedule) |
| Storage / bandwidth add-ons | $0 (none provisioned) |
| **Total** | **$0** |

No card is attached to any new service. Vercel Hobby is free but has fair-use
limits; static pages and moderate traffic fit comfortably. If traffic ever
exceeds Hobby limits, Vercel pauses builds rather than charging automatically.

---

## 4. Data migration status

| Data | Status |
| --- | --- |
| Catalog: 400 tools, 18 categories | **Migrated.** Generated from `convex/data/*.ts`; verified by build and tests. |
| GitHub repository statistics (318 repos) | **Migrated.** Fresh snapshot fetched 2026-12-08 (17.86M combined stars, 4 archived, 283 releases). |
| Public bookmarks | **Preserved by design.** They were always `localStorage`; nothing server-side was needed. |
| Tool logos uploaded through the old admin | **Unrecoverable.** Files lived in Convex storage, which is disabled; seed tools use monogram fallbacks. |
| Admin-edited tool overrides (`editedByAdminAt`) | **Unrecoverable.** They existed only in the disabled deployment. |
| Auth accounts, password hashes, sessions | **Unrecoverable.** Stranded in Convex Auth components on the disabled deployment. |
| `users`, `bookmarks`, `collections`, `savedStacks`, `recentViews` rows | **Unrecoverable.** No public page consumed them; they were already inaccessible. |
| Original Convex project and data | **Not deleted.** Left exactly as-is for a possible future export or reactivation. |

The catalog was never at risk: it is reproducible from the repository, which is
why the migration can be complete without access to the disabled deployment.

---

## 5. Security

- **No runtime backend, no database, no auth secrets.** There is no server-side
  data to authorize and no credential in the deployed app.
- **No secrets in the repository.** The snapshot is public GitHub metadata. The
  refresh workflow uses the ephemeral `GITHUB_TOKEN`; local refreshes use the
  GitHub CLI keyring. `.env.example` contains placeholders only.
- **CSP and headers** (verified in production and by Playwright): `default-src
  'self'`, no Convex origins, `frame-ancestors 'none'`, `object-src 'none'`,
  `nosniff`, `DENY` framing, strict referrer policy, HSTS, restrictive
  `Permissions-Policy`.
- **Output escaping.** React escapes all catalog content; JSON-LD escapes `<`.
- **Input handling.** The only browser-side inputs are search/filter state and
  the API playground, which calls a fixed allow-listed set of public origins.
  Search text is never sent to a server.
- **Supply chain.** Dependencies unchanged; `npm ci` used in CI. The retired
  Convex packages remain because the `convex/` typecheck still covers them.

Residual risk: a compromised GitHub account could change catalog content or the
workflow. Protect `main` and require review if the repository becomes shared.

---

## 6. Deployment

- Production URL: <https://developer-ai-stack.vercel.app>
- Vercel project: `developer-ai-stack` (team `hask5`)
- Build command: `npm run build` (static; no `convex deploy`)
- Runtime env: `NEXT_PUBLIC_SITE_URL` only. `NEXT_PUBLIC_CONVEX_URL` is unused.
- No server functions, no cron jobs, no Vercel storage.

Deploy manually with `vercel deploy --prod`. The weekly workflow updates the
repository but does not deploy by itself: the Vercel project is not connected to
GitHub yet (connecting it installs the Vercel GitHub App, which needs the user's
authorization).

### Recovery / backup

- **Source of truth:** Git history. Every catalog edit and snapshot is a commit.
- **Restore a bad deploy:** `vercel rollback`, or revert the offending commit.
- **Restore the catalog:** `git checkout -- convex/data src/data/repos.snapshot.json`
  and redeploy.
- **Refresh statistics early:** `npm run sync:repos` then commit; or run the
  workflow manually from the Actions tab.
- **Old backend:** the Convex project still exists. If it is ever re-enabled,
  export its data before deleting anything, and keep the current static site as
  the fallback.

---

## 7. Verification performed

- `npm run typecheck` — pass (app + legacy Convex project).
- `npm run lint` — pass.
- `npm run build` — pass; 486 prerendered routes, zero backend calls.
- `npx playwright test` — **29/29 pass** (desktop + mobile), covering:
  - homepage, hero search, category pages, filters, segments, sorting, empty state
  - tool detail links, repository panel, trust panel, share/bookmark actions
  - bookmarks persistence, stack builder, stack architect, header/category menu
  - Open Source Explorer and the Domains view
  - sitemap, robots, RSS feed (50 release items), security headers
  - no account controls, no theme toggle, `/admin` explains the new workflow
  - no horizontal overflow at 390px and 320px
- Snapshot integrity: 318/318 repositories found; 400 tool pages generated.

---

## 8. Limitations (honest list)

1. **No runtime admin editor.** Content changes are commits. This is deliberate:
   it is what removes the bill, the auth surface and the outage risk. The trade-off
   is that non-technical editing requires a Git workflow.
2. **GitHub data is weekly, not live.** Stars and releases can be up to seven days
   old (or older if GitHub Actions is disabled). The UI labels it as a snapshot.
3. **No accounts or server-side collections.** These were already absent from the
   public product; bookmarks remain per-browser. Old account data is unrecoverable.
4. **No community bookmark ranking.** The old `mostBookmarked` query had no UI
   consumer and required a database; it is not reproduced.
5. **Uploaded logos are gone.** Seed tools use the designed monogram fallback.
6. **The retired Convex code is still present** for reference and increases
   repository size; it is not imported at runtime.
7. **Free-tier terms can change.** Vercel Hobby and GitHub Actions are free today
   but not contractually permanent. Because the artifact is static, moving to any
   static host (Netlify, Cloudflare Pages, GitHub Pages) is a configuration change,
   not a rewrite.
