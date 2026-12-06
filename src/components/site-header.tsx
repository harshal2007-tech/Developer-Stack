"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";
import {
  Bookmark,
  ChevronDown,
  FolderHeart,
  History,
  LogOut,
  Menu,
  Search,
  Settings,
  Shield,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { api } from "../../convex/_generated/api";
import { FEATURE_GROUPS, FEATURES, featuresIn } from "@/data/features";
import { cn } from "@/lib/utils";
import { BrandLockup } from "./brand";
import { CommandPalette, openCommandPalette } from "./command-palette";
import { FeatureIcon } from "./feature-icon";
import { CategoryIcon } from "./icons";

export type NavCategory = { slug: string; name: string; icon: string; accent: string; toolCount: number };

/** The three concepts that share one top-level menu, plus the grouped tools. */
const BUILD_LINKS = [
  { href: "/stack-builder", title: "Stack Builder", description: "Plan a complete stack for what you're building.", icon: "layers" as const },
  { href: "/workflows", title: "Workflows", description: "Follow a step-by-step build for common products.", icon: "route" as const },
  { href: "/intelligence", title: "Intelligence", description: "Compare, price, check and maintain your choices.", icon: "badge-check" as const },
];

const HIDDEN_FROM_BUILD = new Set(["/open-source", "/collections", "/stack-builder", "/workflows"]);

type Menu = "categories" | "build" | null;

export function SiteHeader({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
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
    <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-xl">
      <div className="rainbow-line absolute inset-x-0 bottom-0 opacity-90" aria-hidden="true" />
      <a href="#main" className="label sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-cta focus:p-2 focus:text-cta-ink">
        Skip to content
      </a>
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 xl:px-12">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="Developer AI Stack home">
          <BrandLockup size={36} nameClassName="hidden min-[360px]:inline text-[17px]" />
        </Link>

        <nav ref={navRef} className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          <NavLink href="/" label="Dashboard" active={isActive("/")} />
          <NavLink href="/explore" label="Explore" active={isActive("/explore")} />
          <MenuButton label="Categories" open={menu === "categories"} active={inCategory} onClick={() => toggle("categories")} />
          <NavLink href="/open-source" label="Open Source" active={isActive("/open-source")} />
          <MenuButton label="Build" open={menu === "build"} active={inBuild} onClick={() => toggle("build")} />
          <NavLink href="/bookmarks" label="Bookmarks" active={isActive("/bookmarks")} />

          {menu === "categories" ? (
            <MegaPanel>
              <ul className="grid grid-cols-2 gap-1 xl:grid-cols-3">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}`} className="flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-surface-2">
                      <span className="accent-tile h-8 w-8 rounded-md" style={{ ["--accent" as string]: c.accent }}>
                        <CategoryIcon name={c.icon} size={16} />
                      </span>
                      <span className="flex-1 text-sm font-medium">{c.name}</span>
                      <span className="label text-[0.625rem] text-muted">{c.toolCount}</span>
                    </Link>
                  </li>
                ))}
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
              <div className="grid gap-2 sm:grid-cols-3">
                {BUILD_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-start gap-3 rounded-lg border border-line bg-surface-2 p-3.5 transition hover:border-line-strong hover:bg-surface"
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-muted transition group-hover:text-terminal">
                      <FeatureIcon name={item.icon} size={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{item.title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">{item.description}</span>
                    </span>
                  </Link>
                ))}
              </div>

              <div className="mt-5 grid gap-6 border-t border-line pt-5 lg:grid-cols-4">
                {FEATURE_GROUPS.map((g) => (
                  <div key={g.id}>
                    <p className="label px-3 text-[0.625rem] text-muted">{g.title}</p>
                    <ul className="mt-2 space-y-0.5">
                      {featuresIn(g.id)
                        .filter((f) => !HIDDEN_FROM_BUILD.has(f.href))
                        .map((f) => (
                          <li key={f.href}>
                            <Link href={f.href} className="flex items-start gap-3 rounded-md px-3 py-2 hover:bg-surface-2">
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
          <CommandPalette />
          <button
            type="button"
            onClick={openCommandPalette}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface-2 transition hover:border-primary hover:text-primary 2xl:hidden"
            aria-label="Search"
          >
            <Search size={17} aria-hidden="true" />
          </button>
          <UserMenu />
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface-2 transition hover:border-primary xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen ? <MobileNav categories={categories} isActive={isActive} /> : null}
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
    <div className="absolute inset-x-0 top-full border-b border-line bg-surface shadow-[var(--shadow-md)]">
      <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-8 xl:px-12">{children}</div>
      <div className="rainbow-line absolute inset-x-0 bottom-0 opacity-90" aria-hidden="true" />
    </div>
  );
}

const pill = (active: boolean) =>
  cn(
    "relative flex h-10 items-center gap-1 px-3 text-[0.8125rem] font-semibold tracking-[-0.01em] transition",
    active ? "text-text" : "text-muted hover:text-text",
  );

function MenuButton({ label, open, active, onClick }: { label: string; open: boolean; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} aria-haspopup="true" className={pill(active)}>
      {label} <ChevronDown size={13} aria-hidden="true" className={cn("transition", open && "rotate-180")} />
      {active ? <span className="absolute inset-x-3 bottom-0 h-0.5 bg-primary" aria-hidden="true" /> : null}
    </button>
  );
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={pill(active)}>
      {label}
      {active ? <span className="absolute inset-x-3 bottom-0 h-0.5 bg-primary" aria-hidden="true" /> : null}
    </Link>
  );
}

function UserMenu() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));

  if (isLoading) return <div className="h-9 w-9 animate-pulse rounded-full bg-surface-2" aria-hidden="true" />;

  if (!isAuthenticated) {
    return (
      <Link href="/signin" className="btn btn-primary h-9 px-3.5 text-[0.625rem]" aria-label="Sign in">
        <User size={15} aria-hidden="true" />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
    );
  }

  const initial = (me?.displayName ?? "?").charAt(0).toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-ink"
        data-testid="user-menu"
      >
        {initial}
      </button>
      {open ? (
        <div role="menu" className="panel absolute right-0 top-11 w-60 p-2 shadow-2xl">
          <div className="border-b border-line px-3 pb-3 pt-1">
            <p className="truncate text-sm font-semibold">{me?.displayName}</p>
            <p className="label truncate text-[0.625rem] text-muted">@{me?.username}</p>
          </div>
          <MenuItem href="/profile" icon={<User size={15} />} label="Profile" />
          <MenuItem href="/bookmarks" icon={<Bookmark size={15} />} label="My bookmarks" />
          <MenuItem href="/collections" icon={<FolderHeart size={15} />} label="Collections & stacks" />
          <MenuItem href="/history" icon={<History size={15} />} label="Recently viewed" />
          <MenuItem href="/settings" icon={<Settings size={15} />} label="Settings" />
          {me?.isAdmin ? <MenuItem href="/admin" icon={<Shield size={15} />} label="Admin dashboard" /> : null}
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              await signOut();
              setOpen(false);
              router.push("/");
              router.refresh();
            }}
            className="mt-1 flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm text-coral hover:bg-surface-2"
          >
            <LogOut size={15} aria-hidden="true" /> Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

function MenuItem({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <Link role="menuitem" href={href} className="flex items-center gap-3 rounded px-3 py-2 text-sm hover:bg-surface-2">
      <span aria-hidden="true" className="text-muted">
        {icon}
      </span>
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
        "label block rounded-md border px-3 py-3 transition",
        isActive(href) ? "border-line bg-surface-2 text-primary" : "border-transparent text-text hover:bg-surface-2",
      )}
    >
      {label}
    </Link>
  );
}

function MobileNav({ categories, isActive }: { categories: NavCategory[]; isActive: (href: string) => boolean }) {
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
          <SectionToggle label="Categories" open={section === "categories"} onClick={() => setSection((s) => (s === "categories" ? null : "categories"))} />
          {section === "categories" ? (
            <ul className="ml-3 border-l border-line pl-3">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="flex items-center gap-3 rounded px-2 py-2.5 text-sm hover:bg-surface-2">
                    <CategoryIcon name={c.icon} size={16} className="text-muted" />
                    <span className="flex-1">{c.name}</span>
                    <span className="label text-[0.625rem] text-muted">{c.toolCount}</span>
                  </Link>
                </li>
              ))}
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
                  <Link href={f.href} className="flex items-center gap-3 rounded px-2 py-2.5 text-sm hover:bg-surface-2">
                    <FeatureIcon name={f.icon} size={16} className="text-muted" />
                    {f.title}
                  </Link>
                </li>
              ))}
              {FEATURES.filter((f) => !HIDDEN_FROM_BUILD.has(f.href)).map((f) => (
                <li key={f.href}>
                  <Link href={f.href} className="flex items-center gap-3 rounded px-2 py-2.5 text-sm hover:bg-surface-2">
                    <FeatureIcon name={f.icon} size={16} className="text-muted" />
                    {f.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
        <li>
          <MobileLink href="/bookmarks" label="Bookmarks" isActive={isActive} />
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
      className="label flex w-full items-center justify-between rounded px-3 py-3 text-text hover:bg-surface-2"
    >
      {label} <ChevronDown size={14} className={cn("transition", open && "rotate-180")} aria-hidden="true" />
    </button>
  );
}
