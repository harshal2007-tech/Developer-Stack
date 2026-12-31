import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { SITE } from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "Terms of Service",
  description:
    "The terms that govern use of Developer Stack: acceptable use, intellectual property, third-party links, disclaimers and liability.",
  alternates: { canonical: "/terms" },
});

const REPO = "https://github.com/harshal2007-tech/Developer-Stack";

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of these Terms",
    content: (
      <>
        <p>
          These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of {SITE.name} at{" "}
          <a href={SITE.url}>{SITE.url}</a> (the &ldquo;Site&rdquo;). By browsing the Site, using its interactive tools or
          clicking its links, you agree to these Terms. If you do not agree, please do not use the Site.
        </p>
        <p>
          If you use the Site on behalf of an organisation, you confirm that you are authorised to accept these Terms for
          that organisation.
        </p>
      </>
    ),
  },
  {
    id: "about",
    title: "About Developer Stack",
    content: (
      <>
        <p>
          {SITE.name} is a free, account-free, independently curated directory of developer tools, open-source projects,
          AI models and infrastructure services. It provides editorial descriptions, comparison and planning tools, and
          links to official vendor websites.
        </p>
        <p>
          The Site is intended for software professionals and is provided for general information. It is not affiliated
          with, endorsed by or sponsored by the vendors listed unless expressly stated. Listings are not paid placements.
        </p>
      </>
    ),
  },
  {
    id: "user-responsibilities",
    title: "User responsibilities",
    content: (
      <>
        <p>You are responsible for:</p>
        <ul>
          <li>using the Site only for lawful purposes and in accordance with these Terms;</li>
          <li>checking a tool&rsquo;s official pricing, licence, security and documentation before relying on it; and</li>
          <li>maintaining the security of the device and browser you use to access the Site.</li>
        </ul>
        <p>
          The Site does not offer accounts, so we do not collect or store passwords or payment details. Features such as
          bookmarks and checklist progress are stored only in your own browser.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use policy",
    content: (
      <>
        <p>
          You may browse the Site, use its tools and share links to its public pages. You may not use the Site in a way
          that interferes with its availability or could damage the Site, its visitors or any third party.
        </p>
        <p>
          Automated access should respect our <a href="/robots.txt">robots.txt</a> and be limited in volume. We reserve
          the right to block requests that place an unreasonable load on the Site or use it for abuse.
        </p>
      </>
    ),
  },
  {
    id: "prohibited-activities",
    title: "Prohibited activities",
    content: (
      <>
        <p>You must not:</p>
        <ul>
          <li>attempt to gain unauthorised access to the Site, its infrastructure, our accounts or any connected system;</li>
          <li>probe, scan, bypass, disable or overload security controls, rate limits or hosting protections;</li>
          <li>introduce malware, malicious scripts, destructive payloads or denial-of-service traffic;</li>
          <li>use automated tools to scrape or resell the Site&rsquo;s content in a way that materially copies the service;</li>
          <li>impersonate {SITE.name}, our maintainers or any vendor, or misrepresent an affiliation;</li>
          <li>use the Site to violate applicable law, infringe intellectual-property rights or harass any person; or</li>
          <li>submit deliberately false, defamatory or misleading reports through our contact channels.</li>
        </ul>
        <p>
          We may investigate suspected violations and report unlawful activity to the appropriate authorities.
        </p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    content: (
      <>
        <p>
          The Site&rsquo;s design, layout, editorial writing, compilation, code and brand assets (including the {SITE.name}{" "}
          name and logo) are owned by or licensed to the Site&rsquo;s operator and are protected by applicable law. We grant
          you a limited, revocable, non-exclusive licence to access and use the Site for personal or internal business
          research.
        </p>
        <p>
          Tool names, logos, trademarks and other third-party marks shown on the Site belong to their respective owners
          and are used for identification only. Their appearance does not imply endorsement or partnership. Logos may be
          loaded from third-party favicon services as described in our <a href="/privacy">Privacy Policy</a>.
        </p>
        <p>
          If you believe content on the Site infringes your rights, contact us through the{" "}
          <a href="/contact">Contact page</a> with enough detail for us to review it.
        </p>
      </>
    ),
  },
  {
    id: "third-party-tools",
    title: "Third-party tools and content",
    content: (
      <>
        <p>
          Information about third-party tools &mdash; including pricing, licences, repository activity, health scores and
          compatibility notes &mdash; is provided for general information. It is compiled from public sources and can
          change without notice. We aim to verify it but do not warrant that it is complete, current or accurate.
        </p>
        <p>
          Listing a tool is not a recommendation, security audit or endorsement. Your use of any third-party product is
          governed by that provider&rsquo;s own terms, licence and privacy policy.
        </p>
      </>
    ),
  },
  {
    id: "external-links",
    title: "External links and services",
    content: (
      <>
        <p>
          The Site links to third-party websites and lets you optionally send requests to public APIs from your browser.
          Those destinations are outside our control. We are not responsible for their content, availability, security
          or data practices, and we do not guarantee that any external link will remain valid.
        </p>
        <p>
          You access third-party services at your own risk and should review their terms before sharing information with
          them. The API playground only targets a fixed allowlist of public APIs and sends requests directly from your
          browser; it does not route them through our servers.
        </p>
      </>
    ),
  },
  {
    id: "no-professional-advice",
    title: "No professional advice",
    content: (
      <>
        <p>
          Content on the Site &mdash; including licence summaries, cost estimates, health indicators and stack
          recommendations &mdash; is general technical information, not legal, financial, security, tax or other
          professional advice. You are responsible for obtaining professional advice where appropriate.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    title: "Service availability and changes",
    content: (
      <>
        <p>
          We aim to keep the Site available and accurate, but it is provided on an &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo; basis. We may add, change, remove or suspend features or content at any time without notice.
          We do not guarantee uninterrupted, error-free or secure access, and we do not offer a service-level agreement.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer",
    title: "Disclaimer of warranties",
    content: (
      <>
        <p>
          To the maximum extent permitted by applicable law, we disclaim all warranties, whether express, implied or
          statutory, including implied warranties of merchantability, satisfactory quality, fitness for a particular
          purpose and non-infringement. Nothing in these Terms excludes warranties or rights that cannot lawfully be
          excluded under applicable law.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    content: (
      <>
        <p>
          To the maximum extent permitted by applicable law, we will not be liable for any indirect, incidental,
          special, consequential or punitive loss, or for loss of profits, revenue, data, goodwill or business
          opportunity, arising out of or in connection with your use of or inability to use the Site, any third-party
          tool or any external link.
        </p>
        <p>
          Where liability cannot be excluded, our aggregate liability will be limited to the greater of the amount you
          paid us to use the Site (currently zero) or the minimum amount required by applicable law. Nothing in these
          Terms limits liability that cannot be limited by law.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    title: "Suspension and termination",
    content: (
      <>
        <p>
          The Site is offered without accounts. We may restrict, suspend or block access to the Site (or to our contact
          channels) if we reasonably believe these Terms have been breached or that access creates a security,
          operational or legal risk. You may stop using the Site at any time.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these Terms",
    content: (
      <>
        <p>
          We may update these Terms to reflect changes to the Site, its features or applicable law. The revised version
          will be posted on this page with a new &ldquo;Last updated&rdquo; date. Continued use of the Site after changes
          take effect means you accept the revised Terms. If any change is material, we will aim to make it prominent on
          this page.
        </p>
      </>
    ),
  },
  {
    id: "governing-law",
    title: "Governing law",
    content: (
      <>
        <p>
          These Terms are governed by the laws of India, without regard to conflict-of-law principles. Subject to
          applicable law, the courts of India will have jurisdiction over disputes arising from these Terms or the Site.
          If you are a consumer, you may also benefit from mandatory consumer protections in your country of residence.
        </p>
        <p>
          If any provision of these Terms is found unenforceable, the remaining provisions remain in full force. Our
          failure to enforce a provision is not a waiver.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact information",
    content: (
      <>
        <p>
          For questions about these Terms, content corrections or security reports, use the{" "}
          <a href="/contact">Contact page</a> or open an issue in the{" "}
          <a href={REPO} target="_blank" rel="noopener noreferrer">
            public GitHub repository
          </a>
          . Do not include sensitive personal information in a public issue.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      summary="The ground rules for using Developer Stack, including acceptable use, third-party content, disclaimers and liability."
      updated="December 29, 2026"
      canonicalPath="/terms"
      sections={sections}
    />
  );
}
