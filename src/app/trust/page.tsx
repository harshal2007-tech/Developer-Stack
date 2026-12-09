import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import type { ReactNode } from "react";
import { FeaturePage } from "@/components/feature-page";
import { RepoFreshness } from "@/components/repo-freshness";
import { INTEGRATIONS } from "@/data/integrations";
import { LICENSES } from "@/data/licenses";
import { MIGRATIONS } from "@/data/migrations";
import { PRICING, PRICING_UNVERIFIED } from "@/data/pricing";
import { SETUP } from "@/data/setup";
import { getAllTools } from "@/lib/catalog";
import { LICENSE_TYPE_HELP, LICENSE_TYPE_LABEL, PRICING_MODEL_HELP, PRICING_MODEL_LABEL, type LicenseType, type PricingModel } from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "Trust & Verification",
  description:
    "How every listing is sourced and verified: official links, pricing and license classification, GitHub data freshness, health scoring and attribution.",
  alternates: { canonical: "/trust" },
});

const CATALOG_CHECKED = "December 5, 2026";

export default async function TrustPage() {
  const tools = await getAllTools();
  const count = <K extends string>(key: (t: (typeof tools)[number]) => K) => {
    const m = new Map<K, number>();
    for (const t of tools) m.set(key(t), (m.get(key(t)) ?? 0) + 1);
    return m;
  };
  const byPricing = count((t) => t.pricingModel);
  const byLicense = count((t) => t.licenseType);
  const withRepo = tools.filter((t) => t.repo).length;

  return (
    <FeaturePage href="/trust" wide={false}>
      <div className="space-y-14">
        <Section id="principles" title="Principles">
          <ul className="list-disc space-y-2 pl-5 text-muted">
            <li>Every listing links to the tool&apos;s official website. We never link to mirrors, resellers or affiliate pages.</li>
            <li>No paid placements and no invented numbers: stars, prices and dates come from the source named next to them.</li>
            <li>When something can&apos;t be verified, the site says so — &ldquo;not verified&rdquo;, &ldquo;no documented integration&rdquo; or &ldquo;no official guide&rdquo; — instead of guessing.</li>
            <li>This is general information, not legal or financial advice. Always confirm pricing and license terms with the vendor.</li>
          </ul>
        </Section>

        <Section id="catalog" title="The catalog">
          <p className="text-muted">
            {tools.length} published tools, last verified against official sources on {CATALOG_CHECKED}. Every official, documentation and pricing URL is
            checked by an automated link checker (<code className="font-mono text-sm">npm run verify:catalog</code>) that requires HTTPS and a successful
            response, and flags any redirect to a different domain for manual review. Repositories are confirmed through the GitHub API.
          </p>
        </Section>

        <Section id="pricing" title="Pricing models">
          <p className="text-muted">Pricing and license are classified separately — a free tool can be closed source, and an open-source project can sell a hosted plan.</p>
          <Definitions
            rows={(Object.keys(PRICING_MODEL_LABEL) as PricingModel[]).map((p) => ({
              term: PRICING_MODEL_LABEL[p],
              detail: PRICING_MODEL_HELP[p],
              count: byPricing.get(p) ?? 0,
            }))}
          />
          <p className="mt-4 text-sm text-muted">
            &ldquo;Free Tools&rdquo; means free forever; &ldquo;Paid Tools&rdquo; covers everything that sells a plan, including free tiers and trials. The{" "}
            <Link href="/cost" className="underline underline-offset-2">Cost Calculator</Link> uses plan prices for {PRICING.length} services, each read from the
            vendor&apos;s own pricing page and dated.{" "}
            {PRICING_UNVERIFIED.length ? `${PRICING_UNVERIFIED.map((p) => p.slug).join(", ")} could not be verified and is excluded.` : null}
          </p>
        </Section>

        <Section id="licenses" title="Licenses">
          <Definitions
            rows={(Object.keys(LICENSE_TYPE_LABEL) as LicenseType[]).map((l) => ({
              term: LICENSE_TYPE_LABEL[l],
              detail: LICENSE_TYPE_HELP[l],
              count: byLicense.get(l) ?? 0,
            }))}
          />
          <p className="mt-4 text-sm text-muted">
            &ldquo;Open source&rdquo; means an OSI-approved license. Licenses come from each project&apos;s LICENSE file and GitHub&apos;s license detection; AI
            models with custom terms are labelled &ldquo;open weights&rdquo;, not open source. The{" "}
            <Link href="/licenses" className="underline underline-offset-2">License Awareness</Link> guide summarizes {LICENSES.length} licenses from their
            official texts.
          </p>
        </Section>

        <Section id="github" title="GitHub data">
          <p className="mb-4 text-muted">
            {withRepo} tools have a public GitHub repository. Stars, forks, issues, commits in the last 30 days, the latest release, license and archive status
            come from the GitHub API. A scheduled job refreshes the stalest repositories every hour.
          </p>
          <RepoFreshness />
        </Section>

        <Section id="health" title="How maintenance health is scored">
          <p className="text-muted">
            Health is a transparent heuristic about maintenance activity, not a measure of quality. It is computed from the latest snapshot, out of 100:
          </p>
          <table className="mt-4 w-full text-left text-sm">
            <caption className="sr-only">Health score points</caption>
            <thead className="label border-b border-line text-[0.625rem] text-muted">
              <tr>
                <th scope="col" className="py-2 font-normal">Signal</th>
                <th scope="col" className="py-2 font-normal">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr><td className="py-2">Last push: ≤14 days 40 · ≤30 35 · ≤90 28 · ≤180 18 · ≤365 8 · older 0</td><td className="py-2">up to 40</td></tr>
              <tr><td className="py-2">Commits on the default branch in 30 days: ≥30 30 · ≥10 24 · ≥3 15 · ≥1 8 · none 0 (unknown counts 12)</td><td className="py-2">up to 30</td></tr>
              <tr><td className="py-2">Latest GitHub release: ≤60 days 20 · ≤180 15 · ≤365 8 · older 3 · no releases 6</td><td className="py-2">up to 20</td></tr>
              <tr><td className="py-2">Repository not archived</td><td className="py-2">10</td></tr>
            </tbody>
          </table>
          <p className="mt-4 text-sm text-muted">
            75+ is <em>very active</em>, 50–74 <em>maintained</em>, 30–49 <em>slowing down</em>, below 30 <em>inactive</em>. Archived repositories are always
            flagged as archived. Projects that develop outside GitHub or don&apos;t publish GitHub releases can score lower than their real activity — each tool
            page shows the individual signals.
          </p>
        </Section>

        <Section id="evidence" title="Evidence behind the intelligence tools">
          <ul className="space-y-2 text-muted">
            <Evidence href="/compare?mode=compatibility" label="Compare & Compatibility">
              {INTEGRATIONS.length} integrations, each confirmed on the vendor&apos;s own documentation. Pairs without a guide are &ldquo;no documented
              integration&rdquo;, never &ldquo;incompatible&rdquo;.
            </Evidence>
            <Evidence href="/migrate" label="Migration Assistant">
              {MIGRATIONS.filter((m) => m.official).length} paths built from official migration guides; {MIGRATIONS.filter((m) => !m.official).length} more listed
              as having no official guide.
            </Evidence>
            <Evidence href="/blueprint" label="Blueprint Generator">
              Setup commands and environment variable names for {SETUP.length} tools, copied exactly from official quickstarts.
            </Evidence>
            <Evidence href="/cost" label="Cost Calculator">
              Plan prices for {PRICING.length} services; usage-based charges are flagged rather than estimated.
            </Evidence>
          </ul>
          <p className="mt-4 text-sm text-muted">Knowledge bases were last checked on {CATALOG_CHECKED}. Every entry shows its source link and date.</p>
        </Section>

        <Section id="attribution" title="Sources and attribution">
          <ul className="list-disc space-y-2 pl-5 text-muted">
            <li>
              Some tools were first discovered through{" "}
              <a href="https://freestack.ai.studio/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                FreeStack
              </a>
              . Each one was then verified independently against its official site; descriptions are written by us. Those listings say &ldquo;Discovered via
              FreeStack&rdquo; in their trust panel.
            </li>
            <li>Repository statistics: the GitHub API.</li>
            <li>Pricing, licenses, integrations, migrations and setup: each vendor&apos;s or project&apos;s official pages, linked from where they are used.</li>
            <li>Product names, logos and trademarks belong to their owners.</li>
          </ul>
        </Section>
      </div>
    </FeaturePage>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <h2 id={`${id}-title`} className="font-display text-2xl font-bold">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Definitions({ rows }: { rows: { term: string; detail: string; count: number }[] }) {
  return (
    <dl className="mt-4 divide-y divide-line rounded-lg border border-line">
      {rows.map((r) => (
        <div key={r.term} className="grid gap-1 px-4 py-3 sm:grid-cols-[180px_1fr_auto] sm:items-center sm:gap-4">
          <dt className="font-semibold">{r.term}</dt>
          <dd className="text-sm text-muted">{r.detail}</dd>
          <dd className="label text-[0.625rem] text-muted">{r.count} tools</dd>
        </div>
      ))}
    </dl>
  );
}

function Evidence({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} className="font-semibold text-text underline underline-offset-2">
        {label}
      </Link>
      : {children}
    </li>
  );
}
