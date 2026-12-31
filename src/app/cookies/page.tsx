import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata: Metadata = socialMetadata({
  title: "Cookie Policy",
  description:
    "How Developer Stack uses cookies and local storage: no analytics or advertising cookies, browser-only preferences, and how to control them.",
  alternates: { canonical: "/cookies" },
});

const sections: LegalSection[] = [
  {
    id: "overview",
    title: "Overview",
    content: (
      <>
        <p>
          This Cookie Policy explains how Developer Stack uses cookies, similar technologies and browser storage. It
          should be read alongside our <a href="/privacy">Privacy Policy</a>.
        </p>
        <p>
          In short: the Site does not use advertising or analytics cookies and does not track you across websites.
          Features such as bookmarks and checklist progress are saved in your browser&rsquo;s <code>localStorage</code>.
        </p>
      </>
    ),
  },
  {
    id: "what",
    title: "What cookies and local storage are",
    content: (
      <>
        <p>
          Cookies are small text files that a website can ask your browser to store and send back with future requests.
          They are often used for sessions, preferences or tracking. <code>localStorage</code> is a browser API that
          stores key-value data locally without sending it in HTTP requests. Data in <code>localStorage</code> is
          visible only to scripts running on the same origin and remains until cleared.
        </p>
      </>
    ),
  },
  {
    id: "cookies-used",
    title: "Cookies used on this Site",
    content: (
      <>
        <ul>
          <li>
            <strong>First-party essential or functional cookies:</strong> none. The Site does not implement accounts,
            sign-in sessions, shopping carts or forms that require cookies.
          </li>
          <li>
            <strong>Analytics cookies:</strong> none. There is no Google Analytics, Plausible, PostHog, Meta Pixel or
            similar script loaded by the Site.
          </li>
          <li>
            <strong>Advertising cookies:</strong> none. We do not run ads or sell data.
          </li>
          <li>
            <strong>Infrastructure security cookies:</strong> Cloudflare, which hosts and protects the Site, may set
            strictly necessary security cookies or equivalent signals (for example a bot-management or challenge cookie)
            when its protections are invoked. These are controlled by Cloudflare, not by the Site&rsquo;s application code,
            and are used for security rather than advertising. We do not receive or store your cookie values.
          </li>
        </ul>
        <p>
          Check your browser&rsquo;s site-data panel for the current domain to see any cookies set in your environment; the
          exact Cloudflare security cookies can vary depending on the protections triggered.
        </p>
      </>
    ),
  },
  {
    id: "local-storage",
    title: "Local storage used on this Site",
    content: (
      <>
        <p>Functional preferences are stored in <code>localStorage</code> on your device and are never sent to us:</p>
        <ul>
          <li>
            <code>developer-stack.bookmarks.v1</code> &mdash; slugs of tools you saved with the Bookmark button. A legacy key,{" "}
            <code>developer-ai-stack.bookmarks.v1</code>, is read once to preserve older saves from the previous brand name.
          </li>
          <li>
            <code>das-checklist:*</code> &mdash; ticked items for checklists such as readiness or blueprint steps, keyed by
            checklist.
          </li>
        </ul>
        <p>
          These values contain only tool or checklist identifiers, not your name, email or account. You can remove them
          from the <a href="/bookmarks">Bookmarks page</a> (clear bookmarks) or by clearing site data for this website in
          your browser.
        </p>
      </>
    ),
  },
  {
    id: "third-party",
    title: "Third-party services and requests",
    content: (
      <>
        <p>
          The Site does not embed third-party advertising or tracking scripts. Some features cause your browser to make
          requests to third-party domains:
        </p>
        <ul>
          <li>
            Tool logo images are loaded from Google&rsquo;s favicon service (<code>www.google.com</code> /{" "}
            <code>gstatic.com</code>) with a no-referrer policy.
          </li>
          <li>
            The API playground sends requests only when you press Send, directly from your browser to an allowlisted
            public API, with credentials omitted.
          </li>
          <li>
            Clicking an external link or visiting our GitHub repository takes you to a third-party site governed by its
            own cookie and privacy policies.
          </li>
        </ul>
        <p>
          Any cookies those third parties set when you interact with them are controlled by those parties, not us.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Cookie and storage retention",
    content: (
      <>
        <p>
          <code>localStorage</code> entries remain until you delete them, clear browser site data, use a private window
          that discards data on close, or the browser evicts them. Any Cloudflare security cookies are short-lived and
          expire according to Cloudflare&rsquo;s security settings.
        </p>
      </>
    ),
  },
  {
    id: "managing",
    title: "How to manage or withdraw consent",
    content: (
      <>
        <p>
          Because we do not set optional analytics or advertising cookies, the Site does not display a consent banner.
          You can still control all cookies and local storage through your browser:
        </p>
        <ul>
          <li>Chrome, Edge and Brave: Settings &rarr; Privacy and security &rarr; Third-party cookies / Site data.</li>
          <li>Firefox: Settings &rarr; Privacy &amp; Security &rarr; Cookies and Site Data.</li>
          <li>Safari: Settings &rarr; Privacy &rarr; Manage Website Data.</li>
        </ul>
        <p>
          Clearing local storage resets bookmarks and checklist progress. Blocking cookies may affect Cloudflare&rsquo;s
          security checks on some networks, but normally the Site itself remains usable. If we ever introduce optional
          cookies, we will ask for consent first and explain how to withdraw it.
        </p>
      </>
    ),
  },
  {
    id: "signals",
    title: "Privacy signals",
    content: (
      <>
        <p>
          We do not sell personal information or share it for cross-context behavioural advertising, so there is no
          sale/share to opt out of. Browser signals such as Global Privacy Control or Do Not Track do not change how the
          Site behaves because we do not use tracking.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <>
        <p>
          We may update this Cookie Policy if the Site&rsquo;s features or providers change. The revised version will be
          posted here with a new &ldquo;Last updated&rdquo; date.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    content: (
      <>
        <p>
          Questions about cookies or local storage can be sent through the <a href="/contact">Contact page</a>.
        </p>
      </>
    ),
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Cookie Policy"
      summary="What the Site stores in your browser, why there is no tracking, and how to inspect or clear it."
      updated="December 29, 2026"
      canonicalPath="/cookies"
      highlights={["No analytics or advertising cookies", "Bookmarks and checklists use local storage", "Cloudflare may set security cookies"]}
      sections={sections}
    />
  );
}
