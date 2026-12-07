import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { BrandLockup } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCategories } from "@/lib/catalog";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";
import { SITE } from "@/lib/utils";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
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
};

export const viewport: Viewport = {
  themeColor: "#f7f4ec",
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

  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable} ${jetbrains.variable}`}>
      <body className="flex min-h-dvh flex-col">
        {/* The auth provider reads the session cookie, so with Cache Components
            it renders inside a Suspense boundary. Catalog data stays cached. */}
        <Suspense fallback={<ShellFallback />}>
          <ConvexAuthNextjsServerProvider>
            <SiteHeader categories={navCategories} />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
          </ConvexAuthNextjsServerProvider>
        </Suspense>
      </body>
    </html>
  );
}

function ShellFallback() {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="flex h-[72px] items-center gap-2.5 border-b border-line px-4 sm:px-8 xl:px-12">
        <BrandLockup />
      </div>
      <div className="flex flex-1 items-center justify-center">
        <p className="label animate-pulse text-muted">Loading…</p>
      </div>
    </div>
  );
}
