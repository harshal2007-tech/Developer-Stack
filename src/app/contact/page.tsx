import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { SITE } from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "Contact",
  description: "How to contact Developer Stack for corrections, privacy requests, security reports and general feedback.",
  alternates: { canonical: "/contact" },
});

const REPO = "https://github.com/harshal2007-tech/Developer-Stack";
const ISSUES = `${REPO}/issues`;
const SECURITY = `${REPO}/security/policy`;
const ADVISORY = `${REPO}/security/advisories/new`;

const sections: LegalSection[] = [
  {
    id: "channels",
    title: "How to reach us",
    content: (
      <>
        <p>
          {SITE.name} is an independent, open-source project. The verified contact channel is the public GitHub issue
          tracker for the repository. We do not currently publish a dedicated email address or postal address; please
          use one of the channels below so requests are visible and trackable.
        </p>
        <ul>
          <li>
            <strong>Content corrections and broken links:</strong>{" "}
            <a href={ISSUES} target="_blank" rel="noopener noreferrer">
              open an issue
            </a>{" "}
            with the tool name, page URL and what needs fixing.
          </li>
          <li>
            <strong>General feedback and feature suggestions:</strong> use the same issue tracker; search existing
            issues first.
          </li>
          <li>
            <strong>Security vulnerabilities:</strong> report them privately &mdash; see the next section.
          </li>
          <li>
            <strong>Privacy requests:</strong> see the Privacy requests section below.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "security",
    title: "Reporting a security vulnerability",
    content: (
      <>
        <p>
          Please do not disclose suspected vulnerabilities in a public issue before we have had a chance to assess and
          fix them. Use GitHub&rsquo;s private vulnerability reporting flow on the{" "}
          <a href={ADVISORY} target="_blank" rel="noopener noreferrer">
            security advisory page
          </a>{" "}
          once a report is ready, or open a minimal public issue asking for a private channel without technical details.
          Our security policy is documented in{" "}
          <a href={SECURITY} target="_blank" rel="noopener noreferrer">
            SECURITY.md
          </a>
          .
        </p>
        <p>
          Include the affected URL or component, steps to reproduce, impact and any suggested remediation. This is a
          static, account-free site, so please do not run denial-of-service, destructive or high-volume automated tests
          against the live deployment. We do not currently operate a paid bug-bounty programme.
        </p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "Privacy and data requests",
    content: (
      <>
        <p>
          To request access, correction, deletion or another privacy right described in our{" "}
          <a href="/privacy">Privacy Policy</a>, open an issue titled &ldquo;Privacy request&rdquo; in the public repository{" "}
          <a href={ISSUES} target="_blank" rel="noopener noreferrer">
            issue tracker
          </a>
          . Do not include personal identity documents or sensitive details in the public issue; simply say what type
          of request you are making and we will arrange a private follow-up channel if needed.
        </p>
        <p>
          Remember that bookmarks and checklist ticks are stored only in your browser; you can remove them yourself from
          the <a href="/bookmarks">Bookmarks page</a> or browser settings. See the <a href="/cookies">Cookie Policy</a>.
        </p>
      </>
    ),
  },
  {
    id: "legal",
    title: "Legal and copyright matters",
    content: (
      <>
        <p>
          For intellectual-property notices or questions about our <a href="/terms">Terms of Service</a>, contact us
          through the repository&rsquo;s issue tracker with the subject &ldquo;Legal notice&rdquo; and enough information to identify the
          material and your concern. We will respond as appropriate and may need additional verification.
        </p>
      </>
    ),
  },
  {
    id: "response",
    title: "Response expectations",
    content: (
      <>
        <p>
          The Site is maintained on a best-effort basis, so we cannot promise a fixed response time. Security reports
          and privacy requests are prioritised. We appreciate clear, reproducible reports and will keep you updated
          through the relevant GitHub thread or advisory.
        </p>
      </>
    ),
  },
];

export default function ContactPage() {
  return (
    <LegalPage
      eyebrow="Contact"
      title="Contact Developer Stack"
      summary="A single, honest place to reach the project for corrections, security reports, privacy requests and feedback."
      updated="December 29, 2026"
      canonicalPath="/contact"
      sections={sections}
    />
  );
}
