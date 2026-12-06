"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Bookmark, History } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "../../convex/_generated/api";
import { formatDate } from "@/lib/utils";
import { applyTheme, type ThemePref } from "./theme";
import { ToolCard, type CategoryMeta } from "./tool-card";

function Loading() {
  return <p className="label animate-pulse text-muted">Loading…</p>;
}

function SignInPrompt({ what }: { what: string }) {
  return (
    <div className="panel p-10 text-center">
      <p className="font-display text-2xl font-bold">Sign in to see your {what}</p>
      <p className="mx-auto mt-2 max-w-md text-muted">Save tools and build a personal shortlist while you explore the catalog.</p>
      <Link href="/signin" className="btn btn-primary mt-6">
        Sign in
      </Link>
    </div>
  );
}

function Empty({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="panel px-6 py-16 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-line bg-surface-2 text-muted" aria-hidden="true">
        {icon}
      </span>
      <p className="mt-4 font-display text-2xl font-bold">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-muted">{body}</p>
      <Link href="/explore" className="btn btn-outline mt-5">
        Explore tools
      </Link>
    </div>
  );
}

export function BookmarksView({ categories }: { categories: CategoryMeta }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const tools = useQuery(api.library.listBookmarks, isAuthenticated ? {} : "skip");
  if (isLoading || (isAuthenticated && tools === undefined)) return <Loading />;
  if (!isAuthenticated) return <SignInPrompt what="bookmarks" />;
  if (!tools?.length)
    return <Empty icon={<Bookmark size={28} />} title="No bookmarks yet" body="Tap the bookmark icon on any tool to save it here." />;
  return (
    <>
      <p className="label mb-6 flex items-center gap-2 text-muted" data-testid="bookmark-count">
        <span className="h-1.5 w-1.5 rounded-full bg-[#fb7185]" aria-hidden="true" />
        {tools.length} saved {tools.length === 1 ? "tool" : "tools"}
      </p>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((tool) => (
          <li key={tool.id}>
            <ToolCard tool={tool} categories={categories} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function HistoryView({ categories }: { categories: CategoryMeta }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const tools = useQuery(api.library.listRecentlyViewed, isAuthenticated ? {} : "skip");
  const clear = useMutation(api.library.clearRecentlyViewed);
  if (isLoading || (isAuthenticated && (tools === undefined || me === undefined))) return <Loading />;
  if (!isAuthenticated) return <SignInPrompt what="recently viewed tools" />;
  if (me && !me.trackRecentlyViewed) {
    return (
      <div className="panel p-8 text-center text-muted">
        History is turned off.{" "}
        <Link href="/settings" className="text-text underline">
          Turn it on in Settings
        </Link>
        .
      </div>
    );
  }
  if (!tools?.length)
    return <Empty icon={<History size={28} />} title="Nothing viewed yet" body="Tools you open will appear here so you can find them again." />;
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <p className="label text-muted">{tools.length} recent</p>
        <button type="button" onClick={() => clear()} className="btn btn-ghost h-9 text-[0.6875rem]">
          Clear history
        </button>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((tool) => (
          <li key={tool.id}>
            <ToolCard tool={tool} categories={categories} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function ProfileView({ categories }: { categories: CategoryMeta }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const params = useSearchParams();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const bookmarks = useQuery(api.library.listBookmarks, isAuthenticated ? {} : "skip");
  const recent = useQuery(api.library.listRecentlyViewed, isAuthenticated ? { limit: 4 } : "skip");

  if (isLoading || (isAuthenticated && me === undefined)) return <Loading />;
  if (!isAuthenticated || !me) return <SignInPrompt what="profile" />;

  return (
    <div className="space-y-12">
      {params.get("welcome") ? (
        <p className="rounded border border-terminal/50 bg-terminal/10 px-4 py-3 text-sm text-terminal" role="status">
          Account created — welcome! Bookmark tools as you explore and they&apos;ll show up here.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-5">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary font-display text-3xl font-bold text-ink" aria-hidden="true">
          {me.displayName.charAt(0).toUpperCase()}
        </span>
        <div>
          <h1 className="font-display text-4xl font-bold" data-testid="profile-name">
            {me.displayName}
          </h1>
          <p className="label mt-1 text-muted">
            @{me.username} · Member since {formatDate(me.memberSince)}
            {me.isAdmin ? " · Admin" : ""}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Bookmarks" value={bookmarks?.length ?? "–"} href="/bookmarks" />
        <Stat label="Recently viewed" value={recent?.length ?? "–"} href="/history" />
        <Stat label="Theme" value={me.theme} href="/settings" />
      </div>

      <ProfileForm key={me.id} initialName={me.displayName} initialBio={me.bio} />

      {bookmarks?.length ? (
        <section>
          <h2 className="mb-6 font-display text-2xl font-bold">Saved tools</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bookmarks.slice(0, 4).map((t) => (
              <li key={t.id}>
                <ToolCard tool={t} categories={categories} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function ProfileForm({ initialName, initialBio }: { initialName: string; initialBio: string }) {
  const update = useMutation(api.users.updateProfile);
  const [displayName, setDisplayName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  async function save(e: FormEvent) {
    e.preventDefault();
    setStatus("saving");
    try {
      await update({ displayName, bio });
      setStatus("saved");
    } catch (err) {
      setStatus("error");
      const data = (err as { data?: { message?: string } }).data;
      setMessage(data?.message ?? "Could not save your profile.");
    }
  }

  return (
    <form onSubmit={save} className="panel max-w-2xl space-y-5 p-6">
      <h2 className="font-display text-2xl font-bold">Edit profile</h2>
      <div>
        <label htmlFor="displayName" className="label mb-2 block text-muted">
          Display name
        </label>
        <input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} className="field" required />
      </div>
      <div>
        <label htmlFor="bio" className="label mb-2 block text-muted">
          Bio
        </label>
        <textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={280} rows={3} className="field" placeholder="What are you building?" />
        <p className="mt-1 text-right text-xs text-muted">{bio.length}/280</p>
      </div>
      <div className="flex items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={status === "saving"}>
          {status === "saving" ? "Saving…" : "Save profile"}
        </button>
        {status === "saved" ? <span role="status" className="text-sm text-terminal">Saved</span> : null}
        {status === "error" ? <span role="alert" className="text-sm text-coral">{message}</span> : null}
      </div>
    </form>
  );
}

function Stat({ label, value, href }: { label: string; value: React.ReactNode; href: string }) {
  return (
    <Link href={href} className="panel flex items-center justify-between p-5 hover:border-muted">
      <span className="label text-muted">{label}</span>
      <span className="font-display text-2xl font-bold capitalize">{value}</span>
    </Link>
  );
}

export function SettingsView() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const update = useMutation(api.users.updatePreferences);
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [saved, setSaved] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  if (isLoading || (isAuthenticated && me === undefined)) return <Loading />;
  if (!isAuthenticated || !me) return <SignInPrompt what="settings" />;

  async function save(patch: Parameters<typeof update>[0], label: string) {
    await update(patch);
    setSaved(label);
    setTimeout(() => setSaved(null), 2000);
  }

  return (
    <div className="max-w-2xl space-y-6">
      <section className="panel p-6">
        <h2 className="font-display text-xl font-bold">Appearance</h2>
        <p className="mt-1 text-sm text-muted">Choose how Developer AI Stack looks on this and your other devices.</p>
        <div className="mt-5 grid grid-cols-3 gap-3" role="radiogroup" aria-label="Theme">
          {(["light", "dark", "system"] as ThemePref[]).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={me.theme === t}
              onClick={() => {
                applyTheme(t);
                save({ theme: t }, "Theme updated");
              }}
              className={`btn ${me.theme === t ? "btn-primary" : "btn-ghost"}`}
              data-testid={`theme-${t}`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-xl font-bold">Privacy</h2>
        <Toggle
          id="track"
          label="Keep a history of tools I view"
          description="Shown on your Recently viewed page. Turning this off deletes your existing history."
          checked={me.trackRecentlyViewed}
          onChange={(v) => save({ trackRecentlyViewed: v }, v ? "History on" : "History off and cleared")}
        />
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-xl font-bold">Notifications</h2>
        <Toggle
          id="updates"
          label="Product update emails"
          description="We don't collect email addresses yet, so this preference is stored for when email updates launch."
          checked={me.productUpdates}
          onChange={(v) => save({ productUpdates: v }, "Preference saved")}
        />
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-xl font-bold">Account</h2>
        <p className="mt-2 text-sm text-muted">
          Signed in as <span className="text-text">@{me.username}</span>. Edit your display name and bio on your{" "}
          <Link href="/profile" className="text-text underline">
            profile
          </Link>
          .
        </p>
        <button
          type="button"
          onClick={async () => {
            setSigningOut(true);
            await signOut();
            router.push("/");
            router.refresh();
          }}
          className="btn btn-ghost mt-5 h-9 text-[0.6875rem]"
          disabled={signingOut}
          data-testid="sign-out"
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </section>

      <p role="status" aria-live="polite" className="h-5 text-sm text-terminal">
        {saved}
      </p>
    </div>
  );
}

function Toggle({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="mt-4 flex items-start justify-between gap-6">
      <div>
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-terminal" : "bg-line"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}
