import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FEATURES } from "@/data/features";
import { categoryPalette } from "@/data/category-palettes";
import { BrandLockup } from "./brand";

type FooterCategory = { slug: string; name: string };

const DISCOVER = [
  { href: "/explore", label: "All tools" },
  { href: "/explore?view=free", label: "Free tools" },
  { href: "/explore?view=paid", label: "Paid tools" },
  { href: "/open-source", label: "Open source" },
  { href: "/explore?traits=beginner", label: "For beginners" },
  { href: "/bookmarks", label: "Bookmarks" },
  { href: "/intelligence", label: "Intelligence tools" },
  { href: "/about", label: "About" },
  { href: "/trust", label: "Trust & verification" },
];

const FEATURED = ["/stack-builder", "/workflows", "/compare", "/cost", "/migrate", "/health", "/licenses", "/readiness"];

export function SiteFooter({ categories }: { categories: FooterCategory[] }) {
  const features = FEATURED.map((href) => FEATURES.find((f) => f.href === href)).filter((f) => f !== undefined);
  return (
    <footer className="relative overflow-hidden bg-[#0d2233] text-[#e7edf3]">
      <div className="spectrum-line absolute inset-x-0 top-0 opacity-80" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1440px] px-4 pt-16 sm:px-8 xl:px-12">
        <div className="flex flex-col gap-8 border-b border-white/10 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="display-title max-w-4xl text-[2.6rem] leading-[0.9] text-white sm:text-6xl lg:text-[5rem]">
            Use smarter
            <br />
            Build <span className="text-[#e4f38a]">better</span>.
          </p>
          <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
            <p className="max-w-xs text-sm leading-relaxed text-[#a9b7c4] lg:text-right">
              A verified index of {categories.length} categories. Every tool is checked against its official source.
            </p>
            <Link href="/explore" className="btn btn-lime">
              Start exploring <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link href="/" aria-label="Developer AI Stack home">
              <BrandLockup size={38} nameClassName="text-xl text-white" className="[&_.brand-ai]:text-[#f6a07a]" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#a9b7c4]">
              A verified index of developer tools, open-source projects, AI models and MCP servers — with the evidence to choose between them.
            </p>
            <p className="label mt-6 text-[0.625rem] text-[#7d8fa0]">Discover → Compare → Build → Ship → Maintain</p>
          </div>
          <FooterCol title="Discover" links={DISCOVER} />
          <FooterCol
            title="Build & evaluate"
            links={[
              ...features.map((f) => ({ href: f.href, label: f.title })),
              { href: "/intelligence", label: "All intelligence tools" },
            ]}
          />
          <div className="lg:col-span-2">
            <p className="label text-[#7d8fa0]">Categories</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {categories.map((c) => {
                const { accent } = categoryPalette(c.slug, "#94a3b8");
                return (
                  <li key={c.slug}>
                    <Link
                      href={`/category/${c.slug}`}
                      className="group flex items-center gap-2 text-sm text-[#a9b7c4] transition hover:text-white"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: accent }} aria-hidden="true" />
                      {c.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* The product in five verbs. */}
      <div className="marquee relative border-t border-white/10 py-4" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {["Verify", "Compare", "Build", "Ship", "Maintain"].map((word) => (
                <span key={`${copy}-${word}`} className="flex items-center gap-5 px-5">
                  <span className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">{word}</span>
                  <span className="h-1 w-1 rounded-full bg-white/30" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-6 text-xs text-[#7d8fa0] sm:flex-row sm:items-center sm:justify-between sm:px-8 xl:px-12">
          <p>© Developer AI Stack. Product names and trademarks belong to their respective owners.</p>
          <Link href="/trust" className="label text-[0.625rem] transition hover:text-white">
            Links verified against official sources
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="label text-[#7d8fa0]">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="inline-block text-sm text-[#a9b7c4] underline-offset-4 transition hover:text-white hover:underline"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
