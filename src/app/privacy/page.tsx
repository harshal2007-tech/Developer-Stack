import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { SITE } from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "Privacy Policy",
  description:
    "What Developer Stack collects, why, how long it is kept and the privacy rights available to visitors under India's DPDP Act and the GDPR.",
  alternates: { canonical: "/privacy" },
});

const REPO = "https://github.com/harshal2007-tech/Developer-Stack";

const sections: LegalSection[] = [
  {
    id: "overview",
    title: "Overview and scope",
    content: (
      <>
        <p>
          This Privacy Policy explains how {SITE.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;, the &ldquo;Site&rdquo;) handles
          information when you visit <a href={SITE.url}>{SITE.url}</a>. We have written it to reflect how the Site actually
          works: it is a static, account-free website with no application database, no sign-in and no analytics or
          advertising scripts.
        </p>
        <p>
          We aim to handle information in line with the Digital Personal Data Protection Act, 2023 and applicable rules
          in India, and &mdash; where it applies to visitors in the European Economic Area, the United Kingdom or
          Switzerland &mdash; the General Data Protection Regulation (GDPR) / UK GDPR. This policy describes our practices;
          it is not a claim of certification or legal compliance. See the end of this page for how to contact us.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What information is collected",
    content: (
      <>
        <p>We do not require you to create an account or submit a form to use the Site. The categories of information involved are:</p>
        <ul>
          <li>
            <strong>Information you choose to provide.</strong> We have no contact form or email address published on the
            Site. If you contact us through the public GitHub issue tracker, GitHub processes that content and it is
            publicly visible. Please do not include sensitive personal information in a public issue.
          </li>
          <li>
            <strong>Information stored in your browser.</strong> Bookmarks, checklist ticks and similar preferences are kept
            in your browser&rsquo;s <code>localStorage</code>. This stays on your device and is not sent to us. See the{" "}
            <a href="/cookies">Cookie Policy</a> for the storage keys used.
          </li>
          <li>
            <strong>Technical information processed by our hosting provider.</strong> Like most websites, requests to the
            Site pass through Cloudflare&rsquo;s global network. Cloudflare processes technical data such as your IP address,
            request URL, request and response headers, browser user agent, timestamps, TLS/security telemetry and
            approximate region derived from your IP address. Cloudflare Workers observability logs are enabled on the
            operator&rsquo;s Cloudflare account for operational and security monitoring; query strings are redacted from
            those Worker logs. Logs are held by Cloudflare under its configuration and retention settings. We do not
            maintain a separate application database or our own log archive.
          </li>
          <li>
            <strong>Information processed by third parties when you use certain features.</strong> Tool logo images are
            requested from Google&rsquo;s favicon service. The API playground sends your chosen request directly from your
            browser to the selected public API. External links take you to third-party sites. Those providers receive
            standard request data (such as your IP address and browser headers) under their own privacy policies.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "Why information is collected and how it is processed",
    content: (
      <>
        <p>Information is used only for the following purposes:</p>
        <ul>
          <li>delivering the Site&rsquo;s pages, assets and downloads to your browser;</li>
          <li>protecting the Site and its visitors from abuse, malicious traffic and security threats;</li>
          <li>diagnosing technical faults and maintaining availability;</li>
          <li>responding to messages, corrections and privacy or security reports you send us; and</li>
          <li>meeting legal obligations and enforcing our Terms of Service.</li>
        </ul>
        <p>
          Where GDPR applies, our legal bases are our legitimate interests in operating and securing the Site, your
          consent where a feature requires it (for example, when you choose to call a third-party API), and compliance
          with legal obligations. Where the DPDP Act applies, we process personal data for the legitimate uses described
          above and on the basis of consent or another lawful ground where required.
        </p>
      </>
    ),
  },
  {
    id: "not-collected",
    title: "What we do not collect",
    content: (
      <>
        <p>We do not knowingly collect or maintain:</p>
        <ul>
          <li>names, postal addresses, phone numbers, passwords or payment-card details;</li>
          <li>user accounts, login credentials or profile histories;</li>
          <li>analytics profiles, advertising identifiers or cross-site tracking data;</li>
          <li>precise location data; or</li>
          <li>any server-side copy of your bookmarks or checklist progress.</li>
        </ul>
        <p>
          The Site has no backend database and no user-upload or submission features. If we add a feature that changes
          this, we will update this policy and, where required, provide notice or obtain consent before collecting
          additional personal data.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    content: (
      <>
        <p>
          The Site does not set first-party advertising, analytics or profiling cookies. Functional preferences such as
          bookmarks and checklist ticks are stored in your browser&rsquo;s <code>localStorage</code> and are never
          transmitted to us. Cloudflare, as our infrastructure provider, may set strictly necessary security cookies or
          process similar signals when its protection features are triggered. The{" "}
          <a href="/cookies">Cookie Policy</a> explains these technologies and how to control them.
        </p>
      </>
    ),
  },
  {
    id: "analytics",
    title: "Analytics and tracking",
    content: (
      <>
        <p>
          We do not use first-party or third-party analytics, session replay, heatmaps, advertising pixels or
          cross-site tracking on the Site. Application logs are not analysed for marketing. If we introduce privacy-
          respecting analytics in future, we will update this page and, where required, ask for consent before any
          optional tracking starts.
        </p>
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Third-party service providers and processing",
    content: (
      <>
        <ul>
          <li>
            <strong>Cloudflare</strong> hosts the Site on Cloudflare Workers, provides its global CDN/network and applies
            security protections. Cloudflare processes request and security data as an independent infrastructure
            provider under its own terms and privacy policy.
          </li>
          <li>
            <strong>Google</strong> provides favicon images for tool logos through the Google favicon service. Those image
            requests are made directly by your browser and do not include us receiving the resulting data.
          </li>
          <li>
            <strong>GitHub</strong> hosts the Site&rsquo;s source code and public issue tracker. If you visit the repository or
            open an issue, GitHub processes your information under GitHub&rsquo;s privacy policy.
          </li>
          <li>
            <strong>Public APIs in the API playground</strong> (for example GitHub, npm, PyPI, OSV, deps.dev,
            JSONPlaceholder and Open-Meteo) receive requests only when you choose to send them. We do not proxy or log
            those requests.
          </li>
          <li>
            <strong>External tool links</strong> lead to third-party websites that operate under their own policies.
          </li>
        </ul>
        <p>
          Fonts are self-hosted at build time from Google Fonts; the Site does not request fonts from Google at runtime.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Data sharing and disclosure",
    content: (
      <>
        <p>
          We do not sell, rent or trade personal information, and we do not share it for cross-context behavioural
          advertising. Information may be processed by the service providers listed above, disclosed where required by
          law or valid legal process, or used to protect the rights, safety and security of the Site, its operator or
          its visitors. If the project is reorganised or transferred, information handled by the Site would be subject
          to this policy and applicable law.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Data retention",
    content: (
      <>
        <p>
          We do not operate a database or a separate user-data archive. <code>localStorage</code> data remains in your
          browser until you clear it or your browser deletes site data. Technical logs and security telemetry held by
          Cloudflare &mdash; including optional Workers observability logs on the operator&rsquo;s Cloudflare account &mdash;
          are retained according to Cloudflare&rsquo;s configuration and retention practices, not in a separate archive
          operated by the Site. Public GitHub issues remain available on GitHub for as long as they are published,
          subject to GitHub&rsquo;s policies and your rights described below.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Data security practices",
    content: (
      <>
        <p>
          We use reasonable technical and organisational measures appropriate to a static site, including HTTPS with
          HTTP Strict Transport Security, a restrictive Content Security Policy and security headers, a static
          architecture with no runtime database or application secrets in the browser, least-privilege deployment
          credentials, and security scanning in the repository. No method of transmission or storage is completely
          secure, so we cannot guarantee absolute security.
        </p>
      </>
    ),
  },
  {
    id: "international",
    title: "International data processing",
    content: (
      <>
        <p>
          The Site is operated by an independent project and delivered through Cloudflare&rsquo;s global network.
          Technical request data may therefore be processed in countries other than your own. Where GDPR applies,
          international transfers require appropriate safeguards. Cloudflare makes available its data-processing terms
          and Standard Contractual Clauses for the infrastructure it provides; the operator does not maintain a
          separate database. You can contact us for information about the safeguards relevant to your situation.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your privacy rights",
    content: (
      <>
        <p>Depending on where you live, you may have the right to:</p>
        <ul>
          <li>request access to personal data we hold about you and receive a summary;</li>
          <li>request correction of inaccurate or incomplete data;</li>
          <li>request erasure of personal data, subject to legal exceptions;</li>
          <li>restrict or object to processing, or withdraw consent where processing is based on consent;</li>
          <li>request data portability where applicable;</li>
          <li>lodge a complaint with your data-protection authority (in India, the Data Protection Board of India); and</li>
          <li>under India&rsquo;s DPDP Act, nominate another person to exercise your rights in the event of death or incapacity.</li>
        </ul>
        <p>
          Because we do not maintain accounts or a server-side database, we often will not hold personal data about you
          beyond transient provider logs or public issue content. We will still respond to requests and explain what
          is held by us or our providers where we can. We do not discriminate against visitors who exercise privacy
          rights.
        </p>
      </>
    ),
  },
  {
    id: "requests",
    title: "Data access and deletion requests",
    content: (
      <>
        <p>
          To make a privacy request, use the{" "}
          <a href="/contact">Contact page</a> or open a GitHub issue in the{" "}
          <a href={REPO} target="_blank" rel="noopener noreferrer">
            public repository
          </a>{" "}
          with the subject &ldquo;Privacy request&rdquo;. Do not include identity documents or sensitive personal information
          in a public issue; we will arrange a private follow-up channel where needed. We may ask for reasonable
          information to confirm that a request relates to you, and we aim to respond within the time required by
          applicable law (generally 30 days for GDPR requests, or as prescribed under Indian law).
        </p>
        <p>
          You can delete local bookmarks and checklist data at any time using your browser&rsquo;s site-data controls; see{" "}
          <a href="/cookies">Cookie Policy</a>.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children's privacy",
    content: (
      <>
        <p>
          The Site is a professional developer resource and is not directed to children. Under India&rsquo;s DPDP Act, a
          child is a person below 18 years of age; under GDPR, children are generally below 16 (or the age set by member
          state law); under US law, children are below 13. We do not knowingly collect personal data from children or
          process it without verifiable parental consent where required. If you believe a child has sent us personal
          data (for example through a public issue), contact us and we will take appropriate steps to delete it.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Policy updates",
    content: (
      <>
        <p>
          We may update this policy when the Site changes, when we introduce a new provider or feature, or when the law
          changes. The updated version will be posted here with a revised &ldquo;Last updated&rdquo; date. Where required by
          law, we will provide additional notice or seek consent before a material change takes effect.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Privacy contact",
    content: (
      <>
        <p>
          Privacy questions and requests can be sent through the <a href="/contact">Contact page</a> or the{" "}
          <a href={REPO} target="_blank" rel="noopener noreferrer">
            GitHub repository
          </a>
          . {SITE.name} is an independent project and currently publishes no dedicated email address or postal address;
          the public issue tracker is the verified contact channel.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      summary="A plain-language explanation of what Developer Stack processes, what stays in your browser, and the rights you can exercise."
      updated="December 29, 2026"
      canonicalPath="/privacy"
      highlights={["No visitor accounts or ad tracking", "Bookmarks stay in your browser", "Cloudflare handles delivery and security logs"]}
      sections={sections}
    />
  );
}
