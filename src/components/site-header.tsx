"use client";

import { Bookmark, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { FEATURE_GROUPS, FEATURES, featuresIn } from "@/data/features";
import { categoryPalette } from "@/data/category-palettes";
import { useBookmarkSlugs } from "@/lib/bookmarks";
import { cn } from "@/lib/utils";
import { BrandLockup } from "./brand";
import { FeatureIcon } from "./feature-icon";
import { CategoryIcon } from "./icons";

export type NavCategory = { slug: string; name: string; icon: string; accent: string; toolCount: number };

/** The three concepts that share one top-level menu, plus the grouped tools. */
const BUILD_LINKS = [
  { href: "/stack-builder", title: "Stack Builder", description: "Plan a complete stack for what you're building.", icon: "layers" as const },
  { href: "/workflows", title: "Workflows", description: "Follow a step-by-step build for common products.", icon: "route" as const },
  { href: "/intelligence", title: "Intelligence", description: "Compare, price, check and maintain your choices.", icon: "badge-check" as const },
];

const HIDDEN_FROM_BUILD = new Set(["/open-source", "/stack-builder", "/workflows"]);

type Menu = "categories" | "build" | null;

export function SiteHeader({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const showSpectrum = pathname === "/" || pathname === "/stack-builder" || pathname.startsWith("/category/");
  const bookmarks = useBookmarkSlugs();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  const navRef = useRef<HTMLElement>(null);

  // Close menus on navigation (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMobileOpen(false);
    setMenu(null);
  }

  useDismiss(navRef, menu !== null, () => setMenu(null));

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  const inCategory = pathname.startsWith("/category");
  const inBuild =
    pathname === "/intelligence" ||
    isActive("/stack-builder") ||
    isActive("/workflows") ||
    FEATURES.some((f) => !HIDDEN_FROM_BUILD.has(f.href) && isActive(f.href));
  const toggle = (m: Exclude<Menu, null>) => setMenu((v) => (v === m ? null : m));

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#171410] bg-ink shadow-[0_2px_0_rgb(23_20_16/0.07)]">
      {showSpectrum ? <div className="spectrum-line absolute inset-x-0 bottom-0" aria-hidden="true" /> : null}
      <a href="#main" className="label sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-cta focus:p-2 focus:text-cta-ink">
        Skip to content
      </a>
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 xl:px-12">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="Developer Stack home">
          <BrandLockup size={36} nameClassName="hidden min-[360px]:inline text-[17px]" />
        </Link>

        <nav ref={navRef} className="hidden items-center gap-0.5 rounded-full border-2 border-line bg-surface/80 px-1.5 py-1 shadow-[2px_2px_0_var(--line)] xl:flex" aria-label="Main">
          <NavLink href="/" label="Dashboard" active={isActive("/")} />
          <NavLink href="/explore" label="Explore" active={isActive("/explore")} />
          <MenuButton label="Categories" open={menu === "categories"} active={inCategory} onClick={() => toggle("categories")} />
          <NavLink href="/open-source" label="Open Source" active={isActive("/open-source")} />
          <MenuButton label="Build" open={menu === "build"} active={inBuild} onClick={() => toggle("build")} />
          <NavLink href="/about" label="About" active={isActive("/about")} />

          {menu === "categories" ? (
            <MegaPanel>
              <ul className="grid grid-cols-2 gap-1 xl:grid-cols-3">
                {categories.map((c) => {
                  const { accent2 } = categoryPalette(c.slug, c.accent);
                  return (
                    <li key={c.slug}>
                      <Link href={`/category/${c.slug}`} className="squish flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-surface-2">
                        <span className="accent-tile h-9 w-9" style={{ ["--accent" as string]: c.accent }}>
                          <CategoryIcon name={c.icon} size={16} />
                        </span>
                        <span className="flex-1 text-sm font-medium">{c.name}</span>
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent2 }} aria-hidden="true" />
                        <span className="label text-[0.625rem] text-muted">{c.toolCount}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex justify-end border-t border-line pt-3">
                <Link href="/explore" className="label text-xs text-muted hover:text-text">
                  Browse all tools →
                </Link>
              </div>
            </MegaPanel>
          ) : null}

          {menu === "build" ? (
            <MegaPanel>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {BUILD_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-start gap-3 rounded-md border-2 border-line bg-surface-2 p-3.5 transition hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface hover:shadow-[4px_4px_0_var(--line)]"
                  >
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 border-line bg-surface text-muted transition group-hover:-rotate-6 group-hover:text-terminal">
                      <FeatureIcon name={item.icon} size={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{item.title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">{item.description}</span>
                    </span>
                  </Link>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 border-t border-line pt-5 lg:grid-cols-4">
                {FEATURE_GROUPS.map((g) => (
                  <div key={g.id}>
                    <p className="label px-3 text-[0.625rem] text-muted">{g.title}</p>
                    <ul className="mt-2 space-y-0.5">
                      {featuresIn(g.id)
                        .filter((f) => !HIDDEN_FROM_BUILD.has(f.href))
                        .map((f) => (
                          <li key={f.href}>
                            <Link href={f.href} className="flex items-start gap-3 rounded-md px-3 py-2 transition hover:-translate-y-px hover:bg-surface-2">
                              <FeatureIcon name={f.icon} size={15} className="mt-0.5 shrink-0 text-muted" />
                              <span className="text-sm font-medium leading-snug">{f.title}</span>
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                <p className="px-3 text-xs text-muted">{FEATURES.length} tools for planning, evaluating and running a stack.</p>
                <Link href="/intelligence" className="label text-xs text-muted hover:text-text">
                  How the intelligence tools work →
                </Link>
              </div>
            </MegaPanel>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/bookmarks"
            prefetch={false}
            aria-current={isActive("/bookmarks") ? "page" : undefined}
            aria-label={bookmarks.length ? `Bookmarks, ${bookmarks.length} saved` : "Bookmarks"}
            title={bookmarks.length ? `${bookmarks.length} saved tools` : "Bookmarks"}
            className={cn(
              "squish flex h-10 w-10 items-center justify-center gap-2 rounded-full border-2 bg-surface-2 shadow-[2px_2px_0_var(--line-strong)] hover:border-primary hover:shadow-[3px_3px_0_var(--primary)] min-[440px]:w-auto min-[440px]:px-3.5",
              isActive("/bookmarks") ? "border-primary text-primary" : "border-line-strong text-text",
            )}
          >
            <Bookmark size={16} aria-hidden="true" className={bookmarks.length ? "fill-current" : undefined} />
            <span className="hidden text-xs font-semibold min-[440px]:inline">Bookmarks</span>
            {bookmarks.length ? (
              <span className="label hidden h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.5625rem] text-cta-ink min-[440px]:inline-flex">
                {bookmarks.length}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            className="squish flex h-10 w-10 items-center justify-center rounded-full border-2 border-line-strong bg-surface-2 shadow-[2px_2px_0_var(--line-strong)] hover:border-primary xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen ? <MobileNav categories={categories} isActive={isActive} bookmarkCount={bookmarks.length} /> : null}
    </header>
  );
}

/** Close a menu on outside click or Escape. */
function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, open, close]);
}

function MegaPanel({ children }: { children: ReactNode }) {
  // Positioned against the sticky header so it spans the page width.
  return (
    <div className="pop-in absolute inset-x-0 top-full border-b-2 border-line bg-surface shadow-[0_6px_0_color-mix(in_srgb,var(--primary)_35%,transparent),var(--shadow-md)]">
      <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-8 xl:px-12">{children}</div>
    </div>
  );
}

const pill = (active: boolean) =>
  cn(
    "squish relative flex h-10 items-center gap-1 rounded-full px-4 text-[0.8125rem] font-semibold tracking-[-0.01em]",
    active
      ? "bg-cta text-cta-ink shadow-[inset_0_0_0_2px_var(--primary)]"
      : "text-muted hover:bg-surface-2 hover:text-text",
  );

function MenuButton({ label, open, active, onClick }: { label: string; open: boolean; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} aria-haspopup="true" className={pill(active)}>
      {label} <ChevronDown size={13} aria-hidden="true" className={cn("transition", open && "rotate-180")} />
    </button>
  );
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={pill(active)}>
      {label}
    </Link>
  );
}

function MobileLink({ href, label, isActive }: { href: string; label: string; isActive: (href: string) => boolean }) {
  return (
    <Link
      href={href}
      aria-current={isActive(href) ? "page" : undefined}
      className={cn(
        "label block rounded-full border-2 px-4 py-3 transition",
        isActive(href)
          ? "border-text bg-cta text-cta-ink shadow-[inset_0_0_0_2px_var(--primary)]"
          : "border-transparent text-text hover:border-line hover:bg-surface-2",
      )}
    >
      {label}
    </Link>
  );
}

function MobileNav({
  categories,
  isActive,
  bookmarkCount,
}: {
  categories: NavCategory[];
  isActive: (href: string) => boolean;
  bookmarkCount: number;
}) {
  const [section, setSection] = useState<"categories" | "build" | null>(null);
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <nav id="mobile-nav" className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-line px-4 pb-6 pt-4 xl:hidden" aria-label="Mobile">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
        }}
        className="mb-4"
      >
        <label htmlFor="mobile-search" className="sr-only">
          Search tools
        </label>
        <input id="mobile-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools, agents…" className="field" />
      </form>
      <ul className="space-y-1">
        <li>
          <MobileLink href="/" label="Dashboard" isActive={isActive} />
        </li>
        <li>
          <MobileLink href="/explore" label="Explore" isActive={isActive} />
        </li>
        <li>
          <MobileLink href="/bookmarks" label={bookmarkCount ? `Bookmarks (${bookmarkCount})` : "Bookmarks"} isActive={isActive} />
        </li>
        <li>
          <SectionToggle label="Categories" open={section === "categories"} onClick={() => setSection((s) => (s === "categories" ? null : "categories"))} />
          {section === "categories" ? (
            <ul className="ml-3 border-l border-line pl-3">
              {categories.map((c) => {
                const { accent, accent2 } = categoryPalette(c.slug, c.accent);
                return (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}`} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition hover:-translate-y-px hover:bg-surface-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border" style={{ color: accent, borderColor: `color-mix(in srgb, ${accent} 28%, var(--line))`, background: `color-mix(in srgb, ${accent} 8%, var(--surface))` }}>
                        <CategoryIcon name={c.icon} size={14} />
                      </span>
                      <span className="flex-1">{c.name}</span>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent2 }} aria-hidden="true" />
                      <span className="label text-[0.625rem] text-muted">{c.toolCount}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </li>
        <li>
          <MobileLink href="/open-source" label="Open Source" isActive={isActive} />
        </li>
        <li>
          <SectionToggle label="Build" open={section === "build"} onClick={() => setSection((s) => (s === "build" ? null : "build"))} />
          {section === "build" ? (
            <ul className="ml-3 border-l border-line pl-3">
              {BUILD_LINKS.map((f) => (
                <li key={f.href}>
                  <Link href={f.href} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition hover:-translate-y-px hover:bg-surface-2">
                    <FeatureIcon name={f.icon} size={16} className="text-muted" />
                    {f.title}
                  </Link>
                </li>
              ))}
              {FEATURES.filter((f) => !HIDDEN_FROM_BUILD.has(f.href)).map((f) => (
                <li key={f.href}>
                  <Link href={f.href} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition hover:-translate-y-px hover:bg-surface-2">
                    <FeatureIcon name={f.icon} size={16} className="text-muted" />
                    {f.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
        <li>
          <MobileLink href="/about" label="About" isActive={isActive} />
        </li>
      </ul>
    </nav>
  );
}

function SectionToggle({ label, open, onClick }: { label: string; open: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className="label flex w-full items-center justify-between rounded-full px-4 py-3 text-text transition hover:bg-surface-2"
    >
      {label} <ChevronDown size={14} className={cn("transition", open && "rotate-180")} aria-hidden="true" />
    </button>
  );
}
