import type { Metadata, Viewport } from "next";
import { Anton, Bricolage_Grotesque, Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCategories } from "@/lib/catalog";
import { SITE } from "@/lib/utils";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
// Only the italic cut is used (`.serif-accent`), so don't ship the normal file.
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-instrument",
  display: "swap",
});
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "developer tools",
    "open source",
    "AI models",
    "MCP servers",
    "tech stack",
    "stack architect",
    "compare developer tools",
    "AI coding tools",
  ],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.description },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f6efdf",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const categories = await getCategories();
  const navCategories = categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    icon: c.icon,
    accent: c.accent,
    toolCount: c.toolCount,
  }));

  const jsonLd = JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/explore?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/brand/logo.svg`,
      sameAs: ["https://github.com/harshal2007-tech/Developer-Stack"],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        url: `${SITE.url}/contact`,
        availableLanguage: ["English"],
      },
    },
  ]).replace(/</g, "\\u003c");

  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable} ${anton.variable} ${instrument.variable} ${jetbrains.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <SiteHeader categories={navCategories} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      </body>
    </html>
  );
}
