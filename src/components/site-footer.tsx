import Link from "next/link";
import { SITE } from "@/lib/utils";

type FooterCategory = { slug: string; name: string };

export function SiteFooter({ categories }: { categories: FooterCategory[] }) {
  const build = categories.slice(0, 7);
  const ship = categories.slice(7);
  return (
    <footer className="border-t border-line bg-[color-mix(in_srgb,var(--ink)_80%,black)]">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-5 xl:px-12">
        <div className="lg:col-span-2">
          <Link href="/" className="font-display text-xl font-bold">
            DEVELOPER AI STACK
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{SITE.tagline} A curated, verified index of the tools, platforms and AI agents behind every layer of a modern app.</p>
          <p className="label mt-6 text-[0.625rem] text-muted">Discover → Choose → Build → Test → Secure → Deploy → Monitor → Maintain</p>
        </div>
        <FooterCol
          title="Discover"
          links={[
            { href: "/explore", label: "All tools" },
            { href: "/stack-builder", label: "Build my tech stack" },
            { href: "/explore?filters=open-source", label: "Open source" },
            { href: "/explore?filters=free", label: "Free tools" },
            { href: "/explore?filters=beginner", label: "For beginners" },
          ]}
        />
        <FooterCol title="Build" links={build.map((c) => ({ href: `/category/${c.slug}`, label: c.name }))} />
        <FooterCol
          title="Ship & platform"
          links={[
            ...ship.map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
            { href: "/about", label: "About" },
            { href: "/bookmarks", label: "Bookmarks" },
            { href: "/settings", label: "Settings" },
          ]}
        />
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:justify-between sm:px-8 xl:px-12">
          <p>© Developer AI Stack. Product names and trademarks belong to their respective owners.</p>
          <p className="label text-[0.625rem]">Links verified against official sources</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="label text-terminal">{title}</p>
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
