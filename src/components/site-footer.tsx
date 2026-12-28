import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FEATURES } from "@/data/features";
import { categoryPalette } from "@/data/category-palettes";
import { BrandLockup } from "./brand";
import { Starburst } from "./decor";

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
    <footer className="relative overflow-hidden border-t-2 border-[#171410] bg-[#171410] text-[#ece5d3]">
      <div className="spectrum-line absolute inset-x-0 top-0" aria-hidden="true" />
      <Starburst size={140} className="pointer-events-none absolute -right-10 top-10 rotate-12 text-[var(--lime)] opacity-[0.12]" />
      <div className="relative mx-auto max-w-[1440px] px-4 pt-16 sm:px-8 xl:px-12">
        <div className="flex flex-col gap-8 border-b border-[#faf6ee]/15 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="display-title max-w-4xl text-[2.6rem] leading-[0.9] text-[#faf6ee] sm:text-6xl lg:text-[5.2rem]">
            Use smarter
            <br />
            Build <span className="text-[var(--lime)]">better</span>
          </p>
          <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
            <p className="max-w-xs text-sm leading-relaxed text-[#b3ab97] lg:text-right">
              A verified index of {categories.length} categories, every tool checked against its official source.
            </p>
            <Link href="/explore" className="btn btn-lime">
              Start exploring <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link href="/" aria-label="Developer Stack home">
              <BrandLockup size={40} nameClassName="text-xl" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#b3ab97]">
              A verified index of developer tools, open-source projects, AI models and MCP servers — with the evidence to choose between them.
            </p>
            <p className="label mt-6 text-[0.625rem] text-[#8f8774]">Discover → Compare → Build → Ship → Maintain</p>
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
            <p className="label text-[#8f8774]">Categories</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {categories.map((c) => {
                const { accent } = categoryPalette(c.slug, "#94a3b8");
                return (
                  <li key={c.slug}>
                    <Link
                      href={`/category/${c.slug}`}
                      className="group flex items-center gap-2 text-sm text-[#b3ab97] transition hover:-translate-y-0.5 hover:text-[#faf6ee]"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full transition group-hover:scale-150"
                        style={{ background: accent }}
                        aria-hidden="true"
                      />
                      {c.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
      {/* Riso ticker: the whole product in five verbs. */}
      <div className="marquee relative border-t border-[#faf6ee]/15 py-4" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {["Verify", "Compare", "Build", "Ship", "Maintain"].map((word, i) => (
                <span key={`${copy}-${word}`} className="flex items-center gap-5 px-5">
                  <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#faf6ee] sm:text-3xl">{word}</span>
                  <span className="h-3 w-3 rotate-45" style={{ background: ["#d9ff43", "#ff7a9c", "#ffd23f", "#59c9f5", "#00a58c"][i] }} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-[#faf6ee]/15">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-6 text-xs text-[#8f8774] sm:flex-row sm:items-center sm:justify-between sm:px-8 xl:px-12">
          <p>
            &copy; {new Date().getFullYear()} Developer Stack. Product names and trademarks belong to their respective
            owners.
          </p>
          <nav aria-label="Legal and company" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {[
              { href: "/about", label: "About" },
              { href: "/trust", label: "Trust" },
              { href: "/terms", label: "Terms" },
              { href: "/privacy", label: "Privacy" },
              { href: "/cookies", label: "Cookies" },
              { href: "/contact", label: "Contact" },
            ].map((link) => (
              <Link key={link.href} href={link.href} className="label text-[0.625rem] transition hover:text-[#faf6ee]">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="h-1.5 bg-primary" aria-hidden="true" />
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="label text-[#8f8774]">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="inline-block text-sm text-[#b3ab97] underline-offset-4 transition decoration-wavy decoration-primary hover:-translate-y-0.5 hover:text-[#faf6ee] hover:underline"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
