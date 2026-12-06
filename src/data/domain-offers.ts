// Curated free-domain offers shown in the Open Source Explorer. These are
// services and repositories, not catalog tools, so the list stays small and
// every claim link goes to the provider's official page.

export type DomainOfferKind = "year" | "free";

export type DomainOffer = {
  id: string;
  name: string;
  /** What the developer gets, in one line. */
  offer: string;
  description: string;
  terms: string;
  tags: string[];
  kind: DomainOfferKind;
  claimUrl: string;
  repoUrl?: string;
  accent: string;
};

export const DOMAIN_KIND_LABEL: Record<DomainOfferKind, string> = {
  year: "1 year free",
  free: "Always free",
};

export const DOMAIN_OFFERS_REVIEWED = "2026-12-06";

export const DOMAIN_OFFERS: DomainOffer[] = [
  {
    id: "name-com",
    name: "Name.com",
    offer: "Free domain for one year",
    description:
      "Choose from more than 25 extensions — including .live, .studio, .software, .app and .dev — and keep the first year free.",
    terms: "Requires GitHub Student Developer Pack verification. Renewal is billed at the standard rate.",
    tags: ["Students", "1 year", "25+ TLDs"],
    kind: "year",
    claimUrl: "https://education.github.com/pack",
    accent: "#3ddbd9",
  },
  {
    id: "namecheap",
    name: "Namecheap",
    offer: "Free .me for one year",
    description: "A one-year .me registration for a personal site, portfolio or side project.",
    terms: "Requires GitHub Student Developer Pack verification. Renewal is billed at the standard rate.",
    tags: ["Students", "1 year", ".me"],
    kind: "year",
    claimUrl: "https://education.github.com/pack",
    accent: "#ff8a4c",
  },
  {
    id: "tech",
    name: ".TECH",
    offer: "Free .TECH for one year",
    description: "A standard .TECH domain for a project, portfolio or early-stage product.",
    terms: "Requires GitHub Student Developer Pack verification. Renewal is billed at the standard rate.",
    tags: ["Students", "1 year", ".tech"],
    kind: "year",
    claimUrl: "https://education.github.com/pack",
    accent: "#ff5a1f",
  },
  {
    id: "digitalplat",
    name: "DigitalPlat FreeDomain",
    offer: "Free domain on five extensions",
    description: "Register on .dpdns.org, .us.kg, .qzz.io, .xx.kg or .qd.je and connect your own DNS provider.",
    terms: "Free registration, subject to DigitalPlat's availability and acceptable-use rules.",
    tags: ["No cost", ".dpdns.org", ".us.kg", "DNS"],
    kind: "free",
    claimUrl: "https://dash.domain.digitalplat.org/",
    repoUrl: "https://github.com/DigitalPlatDev/FreeDomain",
    accent: "#6ea8ff",
  },
  {
    id: "is-a-dev",
    name: "is-a.dev",
    offer: "Free .is-a.dev subdomain",
    description: "A developer-friendly subdomain for a personal site or project, registered through a pull request.",
    terms: "Free while the service runs; DNS records are reviewed through GitHub.",
    tags: ["No cost", "Subdomain", "GitHub PR"],
    kind: "free",
    claimUrl: "https://is-a.dev/",
    repoUrl: "https://github.com/is-a-dev/register",
    accent: "#b18cff",
  },
  {
    id: "is-a-bot",
    name: "is-a.bot",
    offer: "Free .is-a.bot subdomain",
    description: "The same pull-request workflow as is-a.dev, aimed at bots, agents and automated projects.",
    terms: "Free while the service runs; requests are reviewed through GitHub.",
    tags: ["No cost", "Subdomain", "Bots"],
    kind: "free",
    claimUrl: "https://is-a.bot/",
    repoUrl: "https://github.com/free-domains/is-a.bot",
    accent: "#ff5c8a",
  },
  {
    id: "js-org",
    name: "JS.ORG",
    offer: "Free .js.org subdomain",
    description: "A short .js.org URL for a JavaScript project, package or tool hosted on GitHub Pages.",
    terms: "Content must be directly related to the JavaScript ecosystem; requests are reviewed by pull request.",
    tags: ["No cost", "Subdomain", "JavaScript"],
    kind: "free",
    claimUrl: "https://js.org/",
    repoUrl: "https://github.com/js-org/js.org",
    accent: "#d4a900",
  },
];
