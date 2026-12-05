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
import { CommandPalette, openCommandPalette } from "./command-palette";
import { FeatureIcon } from "./feature-icon";
import { CategoryIcon } from "./icons";

export type NavCategory = { slug: string; name: string; icon: string; accent: string; toolCount: number };

const FEATURE_PATHS = FEATURES.map((f) => f.href).filter((h) => !["/open-source", "/collections", "/stack-builder", "/workflows"].includes(h));

type Menu = "categories" | "intelligence" | null;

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
  const inIntelligence = pathname === "/intelligence" || FEATURE_PATHS.some((h) => isActive(h));
  const toggle = (m: Exclude<Menu, null>) => setMenu((v) => (v === m ? null : m));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
      <a href="#main" className="label sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-cta focus:p-2 focus:text-cta-ink">
        Skip to content
      </a>
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 xl:px-12">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Developer AI Stack home">
          <span className="flex h-[34px] w-[34px] items-center justify-center rounded-md bg-terminal font-mono text-sm font-bold text-ink">
            &gt;_
          </span>
          <span className="font-display text-base font-bold tracking-wide sm:text-lg">DEVELOPER AI STACK</span>
        </Link>

        <nav ref={navRef} className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          <NavLink href="/" label="Dashboard" active={isActive("/")} />
          <NavLink href="/explore" label="Explore" active={isActive("/explore")} />
          <MenuButton label="Categories" open={menu === "categories"} active={inCategory} onClick={() => toggle("categories")} />
          <NavLink href="/stack-builder" label="Stack Builder" active={isActive("/stack-builder")} />
          <NavLink href="/open-source" label="Open Source" active={isActive("/open-source")} />
          <NavLink href="/workflows" label="Workflows" active={isActive("/workflows")} />
          <MenuButton label="Intelligence" open={menu === "intelligence"} active={inIntelligence} onClick={() => toggle("intelligence")} />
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

          {menu === "intelligence" ? (
            <MegaPanel>
              <div className="grid gap-6 lg:grid-cols-4">
                {FEATURE_GROUPS.map((g) => (
                  <div key={g.id}>
                    <p className="label px-3 text-[0.625rem] text-muted">{g.title}</p>
                    <ul className="mt-2 space-y-0.5">
                      {featuresIn(g.id).map((f) => (
                        <li key={f.href}>
                          <Link href={f.href} className="flex items-start gap-3 rounded-md px-3 py-2 hover:bg-surface-2">
                            <FeatureIcon name={f.icon} size={16} className="mt-0.5 shrink-0 text-muted" />
                            <span className="text-sm font-medium leading-snug">{f.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-end border-t border-line pt-3">
                <Link href="/intelligence" className="label text-xs text-muted hover:text-text">
                  What each tool does →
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
            className="flex h-10 w-10 items-center justify-center rounded border border-line 2xl:hidden"
            aria-label="Search"
          >
            <Search size={17} aria-hidden="true" />
          </button>
          <UserMenu />
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded border border-line xl:hidden"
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
    </div>
  );
}

const pill = (active: boolean) =>
  cn(
    "flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium transition",
    active ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-2 hover:text-text",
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
      <Link href="/signin" className="btn btn-ghost h-9 px-3.5 text-[0.6875rem]">
        Sign in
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

const MOBILE_LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/explore", label: "Explore" },
  { href: "/stack-builder", label: "Stack Builder" },
  { href: "/open-source", label: "Open Source" },
  { href: "/workflows", label: "Workflows" },
  { href: "/bookmarks", label: "Bookmarks" },
];

function MobileNav({ categories, isActive }: { categories: NavCategory[]; isActive: (href: string) => boolean }) {
  const [section, setSection] = useState<"categories" | "intelligence" | null>(null);
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <nav id="mobile-nav" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-line px-4 pb-6 pt-4 xl:hidden" aria-label="Mobile">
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
        {MOBILE_LINKS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn("label block rounded px-3 py-3", isActive(item.href) ? "bg-cta text-cta-ink" : "text-text hover:bg-surface-2")}
            >
              {item.label}
            </Link>
          </li>
        ))}
        <li>
          <SectionToggle label="Categories" open={section === "categories"} onClick={() => setSection((s) => (s === "categories" ? null : "categories"))} />
          {section === "categories" ? (
            <ul className="ml-3 border-l border-line pl-3">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="flex items-center gap-3 rounded px-2 py-2.5 text-sm hover:bg-surface-2">
                    <CategoryIcon name={c.icon} size={16} />
                    <span className="flex-1">{c.name}</span>
                    <span className="label text-[0.625rem]" style={{ color: c.accent }}>
                      {c.toolCount}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
        <li>
          <SectionToggle
            label="Intelligence"
            open={section === "intelligence"}
            onClick={() => setSection((s) => (s === "intelligence" ? null : "intelligence"))}
          />
          {section === "intelligence" ? (
            <ul className="ml-3 border-l border-line pl-3">
              {FEATURES.map((f) => (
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
          <Link href="/about" className="label block rounded px-3 py-3 text-text hover:bg-surface-2">
            About
          </Link>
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
