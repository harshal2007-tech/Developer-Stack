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
    <footer className="relative border-t border-line bg-surface-2">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-primary" aria-hidden="true" />
      <div className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-8 xl:px-12">
        <div className="flex flex-col gap-8 border-b border-line pb-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="display-title max-w-4xl text-[2.6rem] leading-[0.9] sm:text-6xl lg:text-[5.2rem]">
            Use smarter
            <br />
            <span className="text-outline">Build better</span>
          </p>
          <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
            <p className="max-w-xs text-sm leading-relaxed text-muted lg:text-right">
              A verified index of {categories.length} categories, every tool checked against its official source.
            </p>
            <Link href="/explore" className="btn btn-primary">
              Start exploring <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link href="/" aria-label="Developer AI Stack home">
              <BrandLockup size={40} nameClassName="text-xl" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              A verified index of developer tools, open-source projects, AI models and MCP servers — with the evidence to choose between them.
            </p>
            <p className="label mt-6 text-[0.625rem] text-muted">Discover → Compare → Build → Ship → Maintain</p>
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
            <p className="label text-muted">Categories</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {categories.map((c) => {
                const { accent } = categoryPalette(c.slug, "#94a3b8");
                return (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}`} className="flex items-center gap-2 text-sm text-muted hover:text-text">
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
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 xl:px-12">
          <p>© Developer AI Stack. Product names and trademarks belong to their respective owners.</p>
          <Link href="/trust" className="label text-[0.625rem] hover:text-text">
            Links verified against official sources
          </Link>
        </div>
        <div className="h-1.5 bg-primary" aria-hidden="true" />
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="label text-muted">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-muted hover:text-text">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
