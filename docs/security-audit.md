# Security, privacy and quality audit — Developer Stack

**Audit date:** 29 December 2026
**Scope:** production site at <https://developer-stack.harshal2007.workers.dev>, source repository, build pipeline, GitHub Actions, Cloudflare Worker configuration and public legal/privacy posture.
**Baseline:** `main` at `c03fc3f` (pre-hardening snapshot preserved on branch `backup/pre-security-hardening`).
**Method:** manual architecture and code review of every route, component library and workflow; static analysis; dependency audit; secret scan of working tree and full Git history; local and live HTTP header checks; Playwright E2E; Lighthouse; Cloudflare API inspection. No load, stress or destructive testing was run against production.

This report describes what was found and fixed, what was tested, what was skipped, and what residual risk remains. It does not claim complete security or legal compliance.

---

## 1. Executive summary

Developer Stack is an account-free, backend-free Next.js site deployed as a fully prerendered static bundle on Cloudflare Workers through `@opennextjs/cloudflare`. There is no runtime database, sign-in, server-side write endpoint, user-upload feature or application secret in the deployed bundle. That removes most of the classic web attack surface; the remaining risk sits in browser policies, supply chain, deployment configuration, third-party requests and legal/privacy documentation.

**Result of this hardening pass**

| Area | Before | After |
| --- | --- | --- |
| Legal and privacy pages | None | `/terms`, `/privacy`, `/cookies`, `/contact` with footer, command-palette, sitemap and JSON-LD links |
| Disclosure process | No policy file | `SECURITY.md`, private GitHub advisory flow, `/.well-known/security.txt` |
| CSP | Missing `frame-src`, `worker-src`, `manifest-src`, `script-src-attr` | Hardened CSP in both `next.config.ts` and `public/_headers` |
| Query strings in Worker logs | Not redacted | `redact_query_string: true` enforced by `security:scan` |
| CI | Build/deploy only | Security gate, typecheck, lint, dependency audit, build, full Playwright suite, headers check, action SHA pinning |
| Dependencies | 4 moderate dev-only advisories via `terser` | `terser` override to `5.51.4`; `npm audit` and OSV report 0 issues |
| Dead auth test helpers | `tests/e2e/helpers.ts` with obsolete dummy passphrase | Deleted; history reviewed and left untouched |
| Worker preview URLs | Already disabled | Kept `preview_urls: false` and checked by scanner |

**Open items requiring owner action:** attach a custom domain/zone if zone-level Cloudflare WAF, rate-limiting and bot-fight rules are wanted (the current account has no zone, so those products are not configurable for the `workers.dev` hostname); confirm a real private contact channel/legal entity and have the legal pages reviewed by a qualified lawyer; decide whether to tighten CSP beyond `'unsafe-inline'` with a nonce/hash-based build if the framework supports it; accept or mitigate the mobile Lighthouse simulated LCP gap (section 9).

**Highest residual severity:** Low/Medium, all documented in section 5. No Critical or High severity vulnerability was found in the current deployment.

---

## 2. Architecture and data flows

```
src/data/catalog/*.ts ─┐
src/data/repos.snapshot.json ─┴─► build-time helpers ─► Next.js prerender (SSG)
                                                       └─► OpenNext bundle ─► Cloudflare Worker + static assets
```

- **Hosting:** Cloudflare Worker `developer-stack` (workers.dev subdomain `harshal2007`), free plan. `open-next.config.ts` uses `staticAssetsIncrementalCache` with `enableCacheInterception`, so prerendered HTML is served from Worker static assets without a runtime Next.js render and with no R2/KV/D1 bindings.
- **Routes:** public catalog, category, tool, comparison, planner, workflow, explorer, API index, `/releases/rss.xml`, `/sitemap.xml`, `/robots.txt`, legal/contact pages, plus redirects defined in `next.config.ts`. Unknown routes return the static 404 page.
- **Runtime requests:** every route is prerendered. There is no API mutation route, no login, no form handler and no server-side fetch. `/api/search-index` is a static JSON file generated at build time.
- **Browser storage:** bookmarks use `localStorage` keys `developer-stack.bookmarks.v1` (legacy `developer-ai-stack.bookmarks.v1` read once and removed on clear) and checklists use `das-checklist:*`. Values are tool/checklist identifiers, never sent to a server.
- **Third-party browser requests:** tool logos load from `https://www.google.com/s2/favicons` (`www.gstatic.com` for the image response) with `referrerPolicy="no-referrer"`; the API playground sends user-initiated requests directly from the browser to an allowlist of public HTTPS APIs with `credentials: "omit"`; external links open third-party sites with `rel="noopener noreferrer"` where `target="_blank"` is used. Fonts are self-hosted by `next/font`.
- **Build/deploy pipeline:** GitHub Actions builds and deploys on push to `main` using `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; `NEXT_PUBLIC_SITE_URL` is inlined at build time. The weekly refresh workflow commits snapshot updates with the ephemeral `GITHUB_TOKEN`.
- **Logging:** Cloudflare Workers observability is enabled with log persistence and invocation logs; `redact_query_string: true` is set in `wrangler.jsonc`. No separate application log archive exists.
- **Legacy services:** the disabled Convex deployment and old Vercel project are untouched. The Vercel fallback remains available until the Cloudflare deployment is verified healthy; it must then be retired deliberately.

### Data protection assessment (DPDP Act 2023 and GDPR/UK GDPR)

Actual personal-data touchpoints are narrow:

| Data / processing | Where | Purpose | Notes |
| --- | --- | --- | --- |
| IP address, headers, URL, user agent, TLS/security telemetry, approximate region | Cloudflare edge/Worker | Delivery, security, troubleshooting | Cloudflare is the infrastructure provider; Worker observability logs are retained under Cloudflare settings and query strings are redacted |
| Public GitHub issue content | GitHub | Corrections, privacy/security contact | Public by design; users are told not to post sensitive data |
| Bookmarks/checklist identifiers | User's browser `localStorage` | Functional preferences | Not transmitted to the site |
| Favicon requests (IP, headers, domain parameter) | Google favicon service | Tool logos | Direct browser request with no referrer |
| API playground requests | Allowlisted public APIs | User-initiated API testing | Direct browser request, credentials omitted |
| External link clicks | Third-party sites | Navigation | Governed by destination policies |

- **Roles:** for GDPR purposes the site operator is the controller for any data it actually determines (e.g. issue handling); Cloudflare and GitHub act as infrastructure/processor providers for their respective services. Whether a data-processing agreement is needed or in place with Cloudflare/GitHub, and the exact controller identity, must be confirmed by the owner during legal review.
- **Legal bases stated in the policy:** legitimate interests (operating/securing the site), consent where a feature requires it, legal obligations; DPDP consent or another lawful ground where required.
- **Rights:** access, correction, erasure, restriction/objection, portability, complaint to the Data Protection Board of India or a supervisory authority, and DPDP nomination. Because there is no account database, the site usually holds no personal data beyond provider logs or public issues.
- **Transfers:** Cloudflare's global network may process technical data outside the visitor's country. The policy refers to Cloudflare's data-processing terms and Standard Contractual Clauses without claiming a signed bespoke agreement.
- **Cookies:** no first-party analytics/advertising cookies; no consent banner. Cloudflare may set strictly necessary security cookies when protections trigger.

**Provisions explicitly flagged for professional legal review** (also noted in the footer of every legal page):

1. Controller/operator identity, postal/email contact details and whether a Grievance Officer/DPO must be published under Indian law or GDPR Article 27 representation is required.
2. Governing law, jurisdiction, liability caps and consumer-law carve-outs in `/terms`.
3. Intellectual-property ownership and takedown procedure.
4. International-transfer mechanism and data-processing agreements with Cloudflare, GitHub and Google.
5. Retention wording for Cloudflare logs (Cloudflare's configured retention should be confirmed in the account).
6. Age thresholds and children's-data language.

The pages deliberately do **not** invent a company name, address, email or registration number; the verified contact channel is the public GitHub issue tracker at <https://github.com/harshal2007-tech/Developer-Stack/issues>, and security reports use GitHub private advisories.

---

## 3. Findings and fixes

### Fixed in this pass

| Severity | Finding | Fix |
| --- | --- | --- |
| Medium | No published legal, privacy, cookie or contact pages, and no cookie/storage disclosure for a public-facing site | Added responsive `/terms`, `/privacy`, `/cookies`, `/contact`; linked from footer, command palette, sitemap and Organization JSON-LD; documented actual storage keys and third-party requests |
| Medium | No vulnerability disclosure policy or security contact file | Added `SECURITY.md`, private GitHub advisory guidance in contact/legal pages, and `public/.well-known/security.txt` with verified contact and expiry |
| Medium | CSP lacked `frame-src`, `worker-src`, `manifest-src` and `script-src-attr` restrictions | Added them to `next.config.ts` and `public/_headers`; dev-only `unsafe-eval`/ws exceptions remain excluded from production |
| Low | Worker observability logs could persist search query strings in request URLs | Set `redact_query_string: true` in `wrangler.jsonc`; updated Privacy Policy; added scanner enforcement |
| Low | `X-Permitted-Cross-Domain-Policies` missing | Added `none` to both header sources |
| Low | Dev-only dependency `terser@5.46.0` under `@opennextjs/aws` had GHSA-6jpm-p5cq-9q44 | Added npm override `terser: ^5.51.3` (resolved 5.51.4); audit and OSV now clean |
| Low | GitHub Actions referenced by mutable tags and deploy lacked security gate | Pinned `actions/checkout`, `setup-node` and `upload-artifact` to full SHAs; added `persist-credentials: false`; added CI workflow and deploy pre-checks (security scan, typecheck, lint, dependency audit) |
| Low | Unused auth-era E2E helper containing an obsolete dummy passphrase remained in tree and Git history | Deleted `tests/e2e/helpers.ts`; history finding reviewed as an obsolete test fixture with no live credential and no auth system; history not rewritten |
| Low | No automated secret/header/source-map gate | Added `scripts/security-scan.mjs` (`npm run security:scan`) and wired it into CI and deploy |
| Low | No Dependabot configuration or issue templates | Added `.github/dependabot.yml` (npm + Actions, 7-day cooldown, grouped updates) and bug/tool-correction/config templates |

### Accepted / residual risks

| Severity | Risk | Status and rationale |
| --- | --- | --- |
| Medium | CSP allows `'unsafe-inline'` for scripts and styles | Required because Next.js inlines hydration/bootstrap scripts and styles in static output. Mitigated by `script-src-attr 'none'`, no user-controlled HTML injection, React escaping, JSON-LD `<` escaping and no runtime backend. Tightening to hashes/nonces needs framework support and is deferred. |
| Medium | No zone-level Cloudflare WAF, rate limiting, bot fight or cache rules | The Cloudflare account has zero zones and the site uses `*.workers.dev`. Free-plan Workers includes platform DDoS protection, but configurable zone WAF/rate-limit rules require a custom domain added to Cloudflare. Documented; not a code defect. |
| Low | Only public GitHub Issues is offered as contact channel | No verified private email/legal entity exists. Public issues are visible; privacy/security pages instruct users not to post sensitive data and offer private advisories for security. Owner should add a private channel if available. |
| Low | Observability logs still store request metadata (URL path, IP, headers) | Enabled for operations; query strings redacted. Retention is Cloudflare-controlled. |
| Low | Third-party favicon and API playground requests disclose visitor IP/headers to Google/selected APIs | Direct browser requests with no referrer / credentials omitted; disclosed in Privacy and Cookie policies; API calls only occur on explicit user action. |
| Low | Compromised GitHub account or maintainer machine could alter content/workflow | Repository security features enabled (secret scanning, push protection, Dependabot alerts/security updates, private advisories). Branch protection/review requirements are recommended if collaborators are added. |
| Low | `workers.dev` hostname and `NEXT_PUBLIC_SITE_URL` must stay aligned with canonical/security.txt | Build workflow injects the variable; `security.txt` canonical is documented and checked by tests; update both if a custom domain is added. |
| Low | Legal documents are plain-language drafts informed by HackLoop structure, not lawyer-drafted | Flagged visibly on every legal page and in this report; legal review required. |
| Informational | Semgrep flagged `dangerouslySetInnerHTML` in JSON-LD | Reviewed: JSON-LD is built from local catalog data with `<` escaped to `\u003c`; no user input. Accepted with note. |
| Informational | Old Vercel deployment still serves the previous build | Intentional rollback fallback until Cloudflare live verification completes; retire after sign-off. |

**No findings** for: SQL/NoSQL injection, command injection, SSRF, stored/reflected XSS from catalog data, broken access control, authentication/session flaws, CSRF, open redirects, path traversal, source-map exposure, `X-Powered-By`, secret leakage in client bundles or repository, missing HSTS/frame protection, or mixed content. These classes are largely absent because the site has no server runtime, database or accounts; they were still checked against the actual code and built output.

---

## 4. OWASP Top 10:2025 review

| Category | Assessment |
| --- | --- |
| A01 Broken Access Control | Not applicable to user data: no accounts, admin actions, uploads or server-side data access. `/admin` is static informational page; `/signin` 404. Public routes are intentionally public. |
| A02 Security Misconfiguration | Hardened: CSP and headers in two layers, `poweredByHeader: false`, HSTS 2 years, frame denial, COOP/CORP, permissions policy, `X-Permitted-Cross-Domain-Policies: none`, `preview_urls: false`. Residual CSP inline allowance documented. |
| A03 Software Supply Chain Failures | `npm ci`, lockfile committed, Dependabot, full SHA action pinning, `npm audit` + OSV + Semgrep + gitleaks review, minimal dependencies. |
| A04 Cryptographic Failures | HTTPS enforced by Cloudflare with HSTS preload; no custom crypto, secrets or card data. |
| A05 Injection | React escaping, JSON-LD `<` escaping, no server-side query construction, no HTML injection sinks except reviewed JSON-LD. |
| A06 Insecure Design | Static backend-free architecture minimises attack surface; no auth or write path to abuse. |
| A07 Authentication Failures | No authentication exists in the deployment; removed admin/auth code from the earlier Convex era. |
| A08 Software or Data Integrity Failures | Build/deploy only from reviewed Git commits; GitHub Actions secrets scoped to repo; no runtime deserialisation or third-party script tags; CSP `script-src` restricts execution to self/inline framework output. |
| A09 Security Logging and Alerting Failures | Cloudflare observability logs enabled with query redaction; secret scanning and Dependabot alerts enabled; GitHub Actions failures visible. No custom alerting/SIEM (not warranted for this site size). |
| A10 Mishandling of Exceptional Conditions | Static 404 handling, no server exceptions or stack traces exposed, `poweredByHeader` off; OpenNext cache interception avoids on-demand render failures seen earlier. |

### ASVS 5.0 mapping (applicable controls only)

ASVS 5.0 is application-centric and assumes authentication/session/API surfaces that this static site does not have. Relevant sections reviewed:

- **Web frontend security / output encoding:** React escaping, JSON-LD escaping, CSP, `script-src-attr 'none'`, external link `rel`, no unsanitised HTML beyond JSON-LD.
- **Validation and business logic:** limited to browser-side search/filter and API playground URL allowlist; no server logic.
- **Communication security:** HSTS, HTTPS-only canonical URLs, `upgrade-insecure-requests` in production CSP.
- **Configuration:** headers verified locally and live, preview URLs off, no source maps, no debug endpoints.
- **Data protection:** localStorage-only preferences, no PII database, log query redaction, privacy/cookie policies.
- **Secure coding and supply chain:** dependency audits, secret scan, SHA-pinned Actions, least-privilege workflow permissions.
- **Authentication, sessions, OAuth/OIDC, access control, file upload:** not applicable — no such features exist.

This is a targeted mapping, not a formal ASVS certification.

---

## 5. Cloudflare and edge configuration

Verified through the Cloudflare API for account `8f1932fd8f87be8f3cbbb92c404a2a46` (free plan, `zones` count: 0) and Worker `developer-stack`:

- Runtime compatibility date `2026-12-17`; flags `nodejs_compat`, `global_fetch_strictly_public`.
- `workers_dev: true`, `preview_urls: false`.
- Observability enabled; logs persisted; invocation logs enabled; logpush disabled; `redact_query_string: true`.
- Cache interception serves prerendered responses from static assets (`x-opennext-cache: HIT` on live GET); HTML is cached with the OpenNext static cache policy, immutable hashed `/_next/static/*` assets.
- No KV, R2, D1, Durable Objects, cron triggers or server-side secrets are bound to the Worker.
- Zone-level WAF managed rules, custom rate-limiting rules, bot fight mode and cache rules are **not available** without adding a zone/custom domain. Cloudflare's platform-level DDoS protection applies automatically. This is an account/domain limitation, not a configuration gap in the repo.
- Recommended next step if traffic or abuse warrants it: attach a custom domain to Cloudflare, then enable a rate-limiting rule for document/Worker routes and managed WAF rules, and review cache rules; until then, keep the Worker stateless and static-only.

---

## 6. Verification performed

### Local checks (final working tree)

| Check | Result |
| --- | --- |
| `npm run security:scan` | Passed; tracked text files scanned for secret patterns, required headers present in `next.config.ts` and `public/_headers`, `preview_urls: false`, `redact_query_string: true`, no source maps/env files in built output, valid `security.txt` |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed; all routes including `/terms`, `/privacy`, `/cookies`, `/contact` prerendered |
| `npm run test:e2e` against local production server (`E2E_BASE_URL=http://localhost:3100`) | **41 passed** (desktop + mobile), including legal pages, refresh/direct load, footer links, sitemap/robots, security.txt, headers, 404, six-item header nav, mobile overflow at 390px/320px |
| `npm audit --audit-level=high` | 0 vulnerabilities (production and dev) |
| OSV-Scanner v2.8.1 source scan of `package-lock.json` (734 packages) | 0 issues after `terser` override |
| Semgrep 1.190.0 (`p/default`, `p/secrets`) | 1 finding: reviewed `dangerouslySetInnerHTML` JSON-LD; no secrets |
| Gitleaks 8.30.1 history scan (113 commits) | 1 historical finding: removed dummy test passphrase in `tests/e2e/helpers.ts` (commit `b88a57d`, later removed); no active credential, reviewed, history not rewritten |
| Local HTTP smoke checks | `/`, `/terms`, `/privacy`, `/cookies`, `/contact`, `/admin`, `/api/search-index`, `/robots.txt`, `/sitemap.xml`, `/.well-known/security.txt` return 200 with new headers; `/signin` returns 404 |
| Lighthouse mobile (`next start`, `localhost:3100`) | Performance **93**, Accessibility **100**, Best Practices **100**, SEO **100**; FCP ~0.91s, LCP simulated ~3.26s (TTFB 454ms + render delay 2.8s), TBT 22–43ms, CLS 0, SI ~0.91s |
| Lighthouse desktop (`localhost:3100`) | Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100**; FCP ~0.26s, LCP ~0.69s, TBT 0ms, CLS 0 |
| `npm run cf:build` (OpenNext Worker build) | Passed; `.open-next/worker.js` and static/cache assets generated |

### Live verification (after Cloudflare deploy)

Verified against <https://developer-stack.harshal2007.workers.dev> after the final code deployment (`c80b641`):

| Check | Result |
| --- | --- |
| Route status codes | `/`, `/terms`, `/privacy`, `/cookies`, `/contact`, `/admin`, `/api/search-index`, `/robots.txt`, `/sitemap.xml`, `/releases/rss.xml`, `/.well-known/security.txt` → 200; `/signin` and unknown paths → 404 |
| Redirects | `/compatibility` → 308 `/compare?mode=compatibility`; `/start` → 308 `/learn`; `/build-vs-buy` → 308 `/compare`; `/releases` → 308 `/open-source` |
| Headers | New CSP (includes `script-src-attr 'none'`, `frame-src 'none'`, `worker-src 'self'`, `manifest-src 'self'`), `X-Permitted-Cross-Domain-Policies: none`, HSTS preload present on HTML/assets; `x-opennext-cache: HIT` |
| Canonical/metadata | `/terms` canonical points to `https://developer-stack.harshal2007.workers.dev/terms`; legal routes present in sitemap; footer links to `/terms`, `/privacy`, `/cookies`, `/contact` |
| `security.txt` | Served at `/.well-known/security.txt` with private advisory Contact, Policy and 2027-12-28 Expires |
| Cloudflare API | `redact_query_string: true`, observability enabled, logs persisted, logpush false |
| Playwright live suite | **41 passed** (desktop + mobile), including legal/contact pages, refresh/direct load, footer links, sitemap/robots, security.txt, headers, redirects/404 and mobile overflow checks |
| Lighthouse live mobile (sequential run) | Performance **94**, Accessibility **100**, Best Practices **100**, SEO **100**; FCP 1.46s, LCP simulated 3.08s (TTFB 860ms + render delay 2.22s), TBT 16ms, CLS 0 |
| Lighthouse live desktop (sequential run) | Performance **97**, Accessibility **100**, Best Practices **100**, SEO **100**; FCP 0.65s, LCP 0.93s, TBT 0ms, CLS 0 (TTFB 689ms) |

Note: concurrent Lighthouse runs against the live Worker produced noisy results (mobile 77–94, desktop 78–97) because they competed for local bandwidth/CPU, and one early mobile trace failed with a Lighthouse `NO_NAVSTART` trace-recording error (rerun cleanly). The sequential numbers above are the reported ones. Live desktop CLS was initially 0.122 because web-font swapping changed the hero column height under `items-center`; commit `c80b641` anchored the right hero card (`lg:items-start` + `lg:mt-20`), bringing live CLS to 0 without changing the settled layout at desktop width.

### Tests explicitly not run / skipped

- **No DAST/ZAP/burp scan:** ZAP/Docker not installed in the environment; against a static backend-free Worker there is no runtime input surface beyond static assets/headers. Header/CSP/route checks and E2E were used instead. A baseline ZAP pass against a staging/custom-domain deployment is recommended if one is ever added.
- **No load/stress/DoS testing:** deliberately excluded against production and unnecessary for a static Worker; would not be safe/appropriate without owner approval.
- **No external penetration test or bug bounty:** out of scope for this pass.
- **No formal ASVS/DPDP/GDPR audit/certification:** self-assessment only; legal review flagged.
- **No test of the disabled Convex deployment or old Vercel project:** intentionally untouched; no destructive actions taken.
- **Cloudflare zone WAF/rate-limit tests:** unavailable without a zone/custom domain (see section 5).
- **No tests against third-party APIs beyond normal browsing:** API playground allowlist verified by code review; no abusive or high-volume requests sent.

---

## 7. Dependency and supply-chain audit

- Runtime dependencies are limited to the Next.js app stack (`next`, `react`, `react-dom`, `lucide-react`, `echarts`, utility libs) plus Cloudflare/OpenNext build tooling and Playwright dev tooling.
- `npm audit` (including dev) now reports **0 vulnerabilities** after adding `"terser": "^5.51.3"` override; previously 4 moderate advisories via `@node-minify/terser` under `@opennextjs/aws`/`@opennextjs/cloudflare` (fixing the parent package would have forced a breaking downgrade, so a narrow override was used and verified by build/E2E).
- OSV-Scanner confirmed 0 issues for all 734 packages in `package-lock.json`.
- GitHub Actions pinned to commit SHAs (`checkout` v4 `11d5960…`, `setup-node` v4 `49933ea…`, `upload-artifact` v4 `ea165f8…`). Dependabot configured for weekly npm and Actions updates with a 7-day cooldown and grouped minor/patch updates.
- No secrets in tracked files or built assets. `.env.local` is ignored and only holds the local site URL; `.env.example` contains placeholders only. The Cloudflare API token remains outside the repo in the local secret store and GitHub Actions secrets.
- `npm ci` used in every workflow; `workerd` postinstall approval is explicitly declared in `package.json`.

---

## 8. Legal pages and footer/SEO impact

- `/terms`, `/privacy`, `/cookies`, `/contact` are statically prerendered, responsive, keyboard accessible, include table-of-contents anchors, "Last updated / Effective" dates, cross-links, and a visible note that the document is not legal advice and key provisions need lawyer review.
- Footer now exposes About, Trust, Terms, Privacy, Cookies and Contact; header main navigation was intentionally kept at six items (the E2E contract tests exact six-item header nav).
- Sitemap includes the four legal/contact routes; robots allows them; Organization JSON-LD adds `sameAs` GitHub and a `contactPoint` pointing to `/contact`.
- Contact page links only to verified GitHub destinations (repo, issues, security policy, private advisories); no invented email/address/legal entity.
- `public/.well-known/security.txt` uses the private advisory URL as `Contact`, canonical workers.dev URL, policy link and an expiry date one year out (2027-12-28).

---

## 9. Performance and quality notes

- Fonts are self-hosted and preloaded by `next/font`; preloading only Anton was tested and made mobile Lighthouse worse (90 vs 93, LCP ~3.39s vs ~3.26s), so all five latin font files are preloaded again. Hero RSC prefetch for `/explore` and `/stack-builder` was disabled because those payloads embed the full catalog; header `/bookmarks` prefetch disabled. Mobile transfer ~426KB across 33 requests.
- Desktop Lighthouse is 100 across performance/accessibility/best-practices/SEO locally and 97 live (CLS 0, LCP ~0.93s). Mobile is 93 performance locally and 94 live in the clean sequential run, with 100 in accessibility, best-practices and SEO, CLS 0, TBT 10–43ms and FCP ~0.9–1.5s.
- **Remaining gap:** Lighthouse mobile *simulated* LCP is ~3.1–3.3s, above the 2.5s "good" target, driven by ~2.2–2.8s simulated render delay on the H1 (large JS hydration/main-thread cost under 4x CPU throttling; TTFB is ~0.45–0.86s simulated). Getting simulated LCP under 2.5s would require reducing client JS/hydration work on the home page (or moving to RSC-light islands), which is a larger refactor deferred to avoid design/functional regressions. This is reported honestly rather than claimed as met.
- Lighthouse accessibility, best-practices and SEO are 100 desktop and mobile; Playwright checks one `h1` per route, mobile overflow at 320px/390px, header nav contract, and no account/theme controls.

---

## 10. Rollback and recovery

- **Pre-hardening checkpoint:** branch `backup/pre-security-hardening` points at `c03fc3f` (the last live `main` commit before this work).
- **Source rollback:** revert the hardening merge/commit on `main` and push; the deploy workflow rebuilds and deploys the previous state. Or reset `main` to `c03fc3f` and force-push only with owner confirmation (not required for normal rollback).
- **Worker version rollback:** `npx wrangler deployments list` then `npx wrangler rollback` to return to the previous Cloudflare Worker deployment immediately, independent of Git.
- **Fallback host:** the old Vercel deployment remains available as a read-only fallback until the Cloudflare deployment is confirmed healthy; do not delete either the Vercel project or Convex resources during rollback.
- **Data:** no database migration or data deletion was performed; catalog and snapshots remain in Git. LocalStorage schema is unchanged.
- **Verification after rollback:** re-run `npm run test:e2e` against the live URL and confirm the six-item header nav, legal routes (if rolling forward again) and security headers.

---

## 11. Deployment record

- Hardening commit: `088ae9c` on `main` (merged from `security/production-hardening`; backup branch `backup/pre-security-hardening` remains at `c03fc3f`).
- Follow-up CLS fix: `c80b641` on `main` (anchors the hero right column so font swaps cannot shift it).
- CI run `52367003279` on `security/production-hardening`: **success** — security scan, typecheck, lint, full dependency audit, production build, Playwright suite (41 passed) and post-build security scan.
- Deploy runs `52367450023` (for `088ae9c`) and `52368441225` (for `c80b641`): **success** — security scan, typecheck, lint, dependency audit, OpenNext build and Cloudflare deployment.
- Live URL: <https://developer-stack.harshal2007.workers.dev>.
- Live verification after `c80b641`: all routes/redirects/headers/sitemap/security.txt as in section 6; 41/41 Playwright tests passed against the live Worker; Lighthouse live sequential results mobile 94/100/100/100 (CLS 0) and desktop 97/100/100/100 (CLS 0).
- GitHub state after hardening: open Dependabot alerts = 0; Dependabot opened update PRs (including major-version action/TypeScript bumps) which are intentionally left for owner review rather than auto-merged. Old Vercel deployment and disabled Convex resources were left untouched as rollback fallback.

---

## 12. Recommended next steps for the owner

1. Attach a custom domain/zone to Cloudflare if you want managed WAF, rate-limiting and bot protections; update `NEXT_PUBLIC_SITE_URL` and `public/.well-known/security.txt` canonical at the same time.
2. Have a qualified lawyer review the terms/privacy/cookie/contact pages and replace the visible draft notice once approved; add a private contact channel and legal entity details if you have them.
3. Consider a nonce/hash-based CSP build if Next.js/OpenNext supports it cleanly in this static setup; re-test rendering and E2E if changed.
4. Optionally profile and reduce home-page client hydration to bring simulated mobile LCP under 2.5s (defer/lazy-load below-fold client components or trim providers).
5. Retire the old Vercel project and decide the final status of the disabled Convex deployment once Cloudflare has been stable for a reasonable period.
6. Enable GitHub branch protection requiring the CI workflow and review before merging to `main`.
