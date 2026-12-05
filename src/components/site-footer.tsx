import Link from "next/link";
import { FEATURES } from "@/data/features";
import { SITE } from "@/lib/utils";

type FooterCategory = { slug: string; name: string };

const DISCOVER = [
  { href: "/explore", label: "All tools" },
  { href: "/explore?view=free", label: "Free tools" },
  { href: "/explore?view=paid", label: "Paid tools" },
  { href: "/open-source", label: "Open source" },
  { href: "/explore?traits=beginner", label: "For beginners" },
  { href: "/intelligence", label: "Intelligence tools" },
  { href: "/about", label: "About" },
  { href: "/trust", label: "Trust & verification" },
];

const FEATURED = ["/stack-builder", "/compare", "/cost", "/compatibility", "/migrate", "/health", "/licenses", "/readiness"];

export function SiteFooter({ categories }: { categories: FooterCategory[] }) {
  const features = FEATURED.map((href) => FEATURES.find((f) => f.href === href)).filter((f) => f !== undefined);
  return (
    <footer className="border-t border-line bg-surface-2">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-6 xl:px-12">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-terminal font-mono text-xs font-bold text-ink" aria-hidden="true">
              &gt;_
            </span>
            DEVELOPER AI STACK
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            {SITE.tagline} A verified index of developer tools, open-source projects, AI models and MCP servers — with the intelligence to choose
            between them.
          </p>
          <p className="label mt-6 text-[0.625rem] text-muted">Discover → Choose → Build → Test → Secure → Deploy → Monitor → Maintain</p>
        </div>
        <FooterCol title="Discover" links={DISCOVER} />
        <FooterCol title="Intelligence" links={features.map((f) => ({ href: f.href, label: f.title }))} />
        <div className="lg:col-span-2">
          <p className="label text-muted">Categories</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="text-sm text-muted hover:text-text">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:justify-between sm:px-8 xl:px-12">
          <p>© Developer AI Stack. Product names and trademarks belong to their respective owners.</p>
          <Link href="/trust" className="label text-[0.625rem] hover:text-text">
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
