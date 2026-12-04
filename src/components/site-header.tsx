"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";
import {
  Bookmark,
  ChevronDown,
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
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "../../convex/_generated/api";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "./icons";

export type NavCategory = { slug: string; name: string; icon: string; accent: string; toolCount: number };

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/explore", label: "Explore" },
  { href: "/stack-builder", label: "Stack Builder" },
  { href: "/bookmarks", label: "Bookmarks" },
];

export function SiteHeader({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const catsRef = useRef<HTMLDivElement>(null);

  // Close menus on navigation (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMobileOpen(false);
    setCatsOpen(false);
  }

  useEffect(() => {
    if (!catsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!catsRef.current?.contains(e.target as Node)) setCatsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCatsOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [catsOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const inCategory = pathname.startsWith("/category");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
      <a href="#main" className="label sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-terminal focus:p-2 focus:text-[#0b0b10]">
        Skip to content
      </a>
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 xl:px-12">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Developer AI Stack home">
          <span className="flex h-[34px] w-[34px] items-center justify-center rounded-md bg-terminal font-mono text-sm font-bold text-[#0b0b10]">
            &gt;_
          </span>
          <span className="font-display text-base font-bold tracking-wide sm:text-lg">
            DEVELOPER <span className="hidden sm:inline">AI STACK</span>
            <span className="sm:hidden">AI STACK</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1.5 lg:flex" aria-label="Main">
          {NAV.slice(0, 2).map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} active={isActive(item.href)} />
          ))}
          <div className="relative" ref={catsRef}>
            <button
              type="button"
              onClick={() => setCatsOpen((v) => !v)}
              aria-expanded={catsOpen}
              aria-haspopup="true"
              className={cn(
                "label flex h-9 items-center gap-1.5 rounded border px-3.5",
                inCategory ? "border-terminal bg-terminal text-[#0b0b10]" : "border-line text-text hover:border-muted",
              )}
            >
              Categories <ChevronDown size={13} aria-hidden="true" className={cn("transition", catsOpen && "rotate-180")} />
            </button>
            {catsOpen ? (
              <div className="panel absolute left-1/2 top-12 w-[640px] -translate-x-1/2 p-3 shadow-2xl">
                <ul className="grid grid-cols-2 gap-1">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/category/${c.slug}`}
                        className="flex items-center gap-3 rounded px-3 py-2.5 hover:bg-surface-2"
                      >
                        <CategoryIcon name={c.icon} size={18} className="shrink-0" />
                        <span className="flex-1 text-sm font-medium" style={{ color: undefined }}>
                          {c.name}
                        </span>
                        <span className="label text-[0.625rem]" style={{ color: c.accent }}>
                          {c.toolCount}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          {NAV.slice(2).map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} active={isActive(item.href)} />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <HeaderSearch />
          <UserMenu />
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded border border-line lg:hidden"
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

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "label flex h-9 items-center rounded border px-3.5",
        active ? "border-terminal bg-terminal text-[#0b0b10]" : "border-line text-text hover:border-muted",
      )}
    >
      {label}
    </Link>
  );
}

function HeaderSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
  }

  return (
    <form onSubmit={submit} role="search" className="relative hidden md:block">
      <label htmlFor="header-search" className="sr-only">
        Search tools
      </label>
      <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        ref={inputRef}
        id="header-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search…"
        className="h-9 w-44 rounded border border-line bg-surface pl-8 pr-12 text-sm text-text placeholder:text-muted focus:border-terminal focus:outline-none xl:w-56"
      />
      <kbd className="label pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-line px-1.5 py-0.5 text-[0.625rem] text-muted">
        Ctrl K
      </kbd>
    </form>
  );
}

function UserMenu() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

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
        className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-[#0b0b10]"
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

function MenuItem({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link role="menuitem" href={href} className="flex items-center gap-3 rounded px-3 py-2 text-sm hover:bg-surface-2">
      <span aria-hidden="true" className="text-muted">
        {icon}
      </span>
      {label}
    </Link>
  );
}

function MobileNav({ categories, isActive }: { categories: NavCategory[]; isActive: (href: string) => boolean }) {
  const [catsOpen, setCatsOpen] = useState(false);
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <nav id="mobile-nav" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-line px-4 pb-6 pt-4 lg:hidden" aria-label="Mobile">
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
        {NAV.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn("label block rounded px-3 py-3", isActive(item.href) ? "bg-terminal text-[#0b0b10]" : "text-text hover:bg-surface-2")}
            >
              {item.label}
            </Link>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => setCatsOpen((v) => !v)}
            aria-expanded={catsOpen}
            className="label flex w-full items-center justify-between rounded px-3 py-3 text-text hover:bg-surface-2"
          >
            Categories <ChevronDown size={14} className={cn("transition", catsOpen && "rotate-180")} aria-hidden="true" />
          </button>
          {catsOpen ? (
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
          <Link href="/about" className="label block rounded px-3 py-3 text-text hover:bg-surface-2">
            About
          </Link>
        </li>
      </ul>
    </nav>
  );
}
