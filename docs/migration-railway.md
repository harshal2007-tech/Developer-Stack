# Migration: Convex Cloud → Self-hosted Convex on Railway

> **Superseded on 2026-12-08.** Railway's trial expired and its Hobby plan costs
> $5/month, so the $0 requirement ruled it out. The shipped architecture is the
> backend-free build described in `migration-static.md`; it was later moved from
> Vercel to Cloudflare Workers and the remaining Convex code was removed. This
> document is kept only as the Phase 1 audit of the original Convex surface (old
> project and brand names are historical).

Status: **Phase 1 complete · Phase 2 BLOCKED on Railway billing** — project creation
returned "Your trial has expired. Please select a plan to continue using Railway."
User chose the **Free ($0)** plan on 2026-12-08; the switch itself must be done
by the user in the Railway dashboard (Plans → Free) — the agent cannot select
plans. Free allows 1 project (workspace currently has 2 unrelated ones), so a
project slot may need freeing in the dashboard first. No plan was purchased by
the agent. Railway CLI is already logged in for this workspace, so SSH-based
admin-key generation will work once the plan is active.

## Resume runbook (execute in order once Free plan is active)

1. Create project `developer-ai-stack-backend` (personal workspace
   `c220688e-7237-4c31-8c05-f066c34862c4`).
2. Deploy template `convex-1` (Convex + SQLite) into it; wait for
   `convex-backend` healthcheck (`GET /version`, port 3210) to pass.
3. `railway link` (project/env) → `railway ssh` → service `convex-backend` →
   `./generate_admin_key.sh` → save key to local `.env.local` only
   (`CONVEX_SELF_HOSTED_ADMIN_KEY`), never commit.
4. Set locally: `CONVEX_SELF_HOSTED_URL=https://<backend railway domain>`,
   `NEXT_PUBLIC_CONVEX_URL=<same>`, `NEXT_PUBLIC_CONVEX_SITE_URL=<same>/http`.
   Remove/ignore `CONVEX_DEPLOYMENT` (cloud) for self-hosted commands.
5. `npx convex dev --once` (pushes schema+functions+components) →
   `npx convex run seed:run` → verify counts (18 categories, ~400 tools).
6. Set Convex deployment env `ADMIN_USERNAMES` (same value as before, from
   the user's records — not stored in repo).
7. Test locally: catalog pages, admin sign-in (create fresh admin account via
   sign-up, then allowlist), bookmark save, GitHub repo cron refresh.
8. Vercel: update production env `NEXT_PUBLIC_CONVEX_URL` to the Railway URL
   (keep `NEXT_PUBLIC_SITE_URL`), redeploy; verify live site + auth + CSP
   (`connect-src` already derives from the env var).
9. Backups: enable Railway volume backups for `convex-backend`; document
   restore (new instance from volume backup + preserved INSTANCE_NAME/SECRET).
10. Rollback: revert Vercel env to the old Cloud URL (project untouched) and
    redeploy previous Vercel deployment.
Frontend stays on Vercel. The old Convex Cloud project/team is **not** touched.

## Phase 1 — Audit findings

### Convex dependencies (complete inventory)

| Area | Files | Notes |
| --- | --- | --- |
| Schema | `convex/schema.ts` | 8 tables: `users`, `categories`, `tools`, `repos`, `bookmarks`, `recentViews`, `collections`, `savedStacks` + Convex Auth component tables |
| Auth | `convex/auth.ts`, `auth.config.ts`, `convex.config.ts`, `users.ts` | `@convex-dev/auth` username+password only; no email/OAuth providers → no external auth secrets to move |
| Queries/mutations/actions | `catalog.ts`, `library.ts`, `collections.ts`, `admin.ts`, `repos.ts`, `users.ts`, `crons.ts`, `lib/access.ts` | `repos.ts` calls GitHub API (actions + cron refresh); `admin.ts` gates writes via `ADMIN_USERNAMES` |
| Components | `@convex-dev/auth`, `…/password`, `…/username` | Component schema lives in the old DB (auth accounts/sessions) |
| Storage | `tools.logoStorageId` (`_storage`) | Admin-uploaded logos live in Convex file storage |
| Frontend client | `src/lib/convexAuth.tsx`, `src/lib/serverAuth.ts`, `src/lib/catalog.ts` | All read `NEXT_PUBLIC_CONVEX_URL`; only those env vars change |
| CSP | `next.config.ts` | Convex origins derived from `NEXT_PUBLIC_CONVEX_URL` automatically |

### Environment variables

- App (.env.local keys): `CONVEX_DEPLOYMENT`, `NEXT_PUBLIC_CONVEX_URL`,
  `NEXT_PUBLIC_CONVEX_SITE_URL`, `VERCEL_OIDC_TOKEN` (local only).
- Vercel production (names): checked separately — see below.
- Convex deployment env: `ADMIN_USERNAMES` (set via `convex env set`).
- Self-hosted equivalents needed: `CONVEX_SELF_HOSTED_URL`,
  `CONVEX_SELF_HOSTED_ADMIN_KEY` (replaces `CONVEX_DEPLOY_KEY` for deploys).

### Data migration reality check

- **Catalog (recoverable 100% from repo):** `convex/data/` holds the full
  curated catalog (~400 tools, 18 categories) and `convex/seed.ts:run`
  inserts missing rows idempotently. The self-hosted DB can be rebuilt from
  this repo even while the Cloud team is disabled.
- **GitHub repo snapshots (`repos` table):** re-fetched from the GitHub API
  by the existing cron/actions after migration — regenerable.
- **Only-in-old-DB data (NOT recoverable while team is disabled):** auth
  accounts/password hashes/sessions (Convex Auth components), `users` rows,
  cloud `bookmarks`/`collections`/`savedStacks`/`recentViews`, admin-edited
  tool overrides (`editedByAdminAt`), uploaded logo files. These stay safe in
  the untouched Cloud project; if the team is ever re-enabled, an export
  (dashboard export / streaming import-export HTTP API) can be done then.
  Nothing is deleted here during migration.
- Browser-local bookmarks (localStorage) are unaffected by backend hosting.

### Railway (existing connection)

- Workspace: personal ("Harshal Karchkhed's Projects"), 2 unrelated projects
  (`allcode`, `programming-logic-trainer`). No existing Convex backend.
- Official path (Convex docs → self-hosted/advanced/railway): Railway
  templates `convex-1` (SQLite + volume + dashboard), `convex-and-postgres-official`,
  `convex-mysql`. Backend image `ghcr.io/convex/convex-backend`, data volume
  at `/convex/data`, health endpoint `GET /version` on port 3210, HTTP
  actions on 3211 (template routes them under `/http` on the public domain).
- Self-hosted client requirements: `NEXT_PUBLIC_CONVEX_URL` = public backend
  URL (Railway domain, HTTPS); `skipConvexDeploymentUrlCheck` may be needed
  in `ConvexReactClient` options for non-`*.convex.cloud` hosts — verify at
  wiring time, only if the client rejects the URL.
- Auth caveat from Convex docs: "The CLI does not support self-hosted
  deployments yet" for Convex Auth *setup*; runtime auth works, but initial
  function/schema deploy uses `CONVEX_SELF_HOSTED_URL` +
  `CONVEX_SELF_HOSTED_ADMIN_KEY` with the CLI.

### Vercel (existing deployment)

- Project `developer-ai-stack` (team `hask5`), production alias
  `developer-ai-stack.vercel.app` serving the last good deploy.
- Build runs `npm run build` (not `build:vercel`) — so deploys never needed
  `CONVEX_DEPLOY_KEY` at build time; functions were deployed separately.
  For self-hosted, function deploys move to a local step with the admin key.
- Rollback = previous Vercel deployment stays live until the new build is
  promoted; env var change is the only cutover.

## Phase 2 plan (pending approval)

1. Create Railway project `developer-ai-stack-backend` in the personal workspace.
2. Deploy official **Convex + SQLite** template (`convex-1`): `convex-backend`
   (image, volume `/convex/data`, ports 3210/3211) + `convex-dashboard`.
3. Secrets generated fresh (never committed): `INSTANCE_SECRET`, admin key via
   backend `generate_admin_key.sh` over Railway SSH; set `CONVEX_SELF_HOSTED_URL`
   to the generated Railway domain.
4. Health check `/version`; dashboard domain restricted by admin-key login.
5. Backups: Railway volume snapshots/backups for the backend service.
6. Cost guardrail: Hobby/usage-based — set expectations with user first;
   minimum viable sizing = template defaults (0.5 vCPU / 512MB–1GB) until load
   proves otherwise. No paid plan purchase without explicit approval.

## Phase 6 — Cost evaluation (Railway official pricing, fetched 2026-12-08)

Rates: RAM $10/GB-mo · CPU $20/vCPU-mo (actual use) · volume $0.15/GB-mo · egress $0.05/GB.

| Plan | Fee | Relevant limits | Est. bill for this workload |
| --- | --- | --- | --- |
| Free | $0, $5/mo credit, no card | 1 project (workspace already has 2), 0.5 GB RAM/service, 500 MB max volume, services sleep when idle | $0 within credits, but cold starts + paused crons while asleep; fragile |
| **Hobby** | $5/mo incl. $5 usage (bill = max($5, usage)) | 50 projects, 5 GB volumes, always-on, 6 replicas | **≈ $5–8/mo** at template sizing; dashboard stopped after setup → likely $5 floor. Card required |
| Pro | $20/mo incl. $20 usage | 100 GB volumes | $20/mo — unnecessary now |

Recommendation: **Hobby**, backend-only always-on, dashboard run locally via
Docker on demand (official Convex method) after initial setup. Revisit Pro
only if traffic/memory grows (watch `get-service-metrics`).

## Risks / open questions

- New public URL is baked into Convex Auth tokens/sessions — old sessions
  won't carry over (users sign in again). Expected and acceptable.
- Uploaded logos + admin overrides in the old DB are stranded until/unless
  the Cloud team is restored — catalog re-seed restores everything else.
- Railway single-instance SQLite on a volume = single writer; fine at this
  catalog scale (~400 tools, read-heavy).
