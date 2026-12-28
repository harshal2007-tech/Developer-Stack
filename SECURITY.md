# Security Policy

Developer Stack is a static, account-free Next.js site deployed on Cloudflare Workers.
There is no runtime application database, no sign-in and no user-submitted content, but we
still welcome responsible disclosure of security issues in the site, its build pipeline or
its repository configuration.

## Supported versions

Only the current deployment on `main` receives security fixes. Older deployments and
forks are not supported.

## Report a vulnerability privately

**Do not open a public issue for a suspected vulnerability.**

Use GitHub's private vulnerability reporting:

<https://github.com/harshal2007-tech/Developer-Stack/security/advisories/new>

If that form is unavailable, open a minimal public issue asking for a private channel
without technical details or exploit steps.

Please include:

- a description of the issue and the affected URL, route or file;
- steps to reproduce, including browser/version if relevant;
- the potential impact and any proof-of-concept you safely created;
- a suggested fix or mitigation, if you have one.

## Safe-harbour and testing rules

Test only against your own local copy or a deployment you own. Do **not**:

- run denial-of-service, load or stress tests against the live site;
- send destructive requests, upload malware or attempt to delete or alter data;
- test third-party services, vendor sites or GitHub accounts you do not own;
- publicly disclose the issue before it has been assessed and fixed.

We will acknowledge reports on a best-effort basis, keep you updated through the advisory,
and credit responsible reporters unless they prefer to stay anonymous. There is no paid
bug-bounty programme.

## What is in scope

- the live site at <https://developer-stack.harshal2007.workers.dev>;
- the source repository, build configuration, GitHub Actions workflows and deployment
  configuration in this repository.

Out of scope: vulnerabilities in third-party tools listed in the catalog, Cloudflare's own
infrastructure, and issues requiring a compromised browser, device or GitHub account.

## Security controls already in place

- strict security headers and a restrictive Content Security Policy on every response;
- HTTPS with HSTS preload, no `X-Powered-By`, no source maps and no secrets in client bundles;
- fully static architecture with no runtime database, authentication or write endpoints;
- least-privilege GitHub Actions permissions and secret scanning/push protection;
- safe URL handling: outbound links are HTTPS-only and open with `noopener noreferrer`;
- the API playground only calls an allowlist of public HTTPS APIs directly from the browser;
- automated tests cover security headers, legal pages, desktop, mobile and overflow checks.

See [docs/security-audit.md](docs/security-audit.md) for the full security assessment,
remaining risks and deployment/rollback guidance.
