import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeSync, themeBootScript } from "@/components/theme";
import { getCategories } from "@/lib/catalog";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";
import { SITE } from "@/lib/utils";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b10" },
  ],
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
    <html lang="en" data-theme="light" className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        {/* Constant script (no user input) that sets the theme before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        {/* The auth provider reads the session cookie, so with Cache Components
            it renders inside a Suspense boundary. Catalog data stays cached. */}
        <Suspense fallback={<ShellFallback />}>
          <ConvexAuthNextjsServerProvider>
            <ThemeSync />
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
        <span className="flex h-[34px] w-[34px] items-center justify-center rounded-md bg-terminal font-mono text-sm font-bold text-ink">
          &gt;_
        </span>
        <span className="font-display text-lg font-bold tracking-wide">DEVELOPER AI STACK</span>
      </div>
      <div className="flex flex-1 items-center justify-center">
        <p className="label animate-pulse text-muted">Loading…</p>
      </div>
    </div>
  );
}
