"use client";

import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "../../../convex/_generated/api";

/**
 * Inline sign-in for the hidden admin area. The public site has no account
 * pages; this form only exists inside /admin and never links to a sign-up flow.
 */
export function AdminSignIn() {
  const router = useRouter();
  const { signIn, pending } = useSignInWithUsernamePassword(api.auth);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const result = await signIn({ username: username.trim(), password });
    if (result.status === "complete") {
      router.refresh();
      return;
    }
    const err = result.userError;
    if (err.error === "RATE_LIMITED") {
      setError(`Too many attempts. Try again in ${Math.ceil(err.retryAfterMs / 1000)} seconds.`);
      return;
    }
    setError("Incorrect username or password.");
  }

  return (
    <div className="panel max-w-md p-6 sm:p-8">
      <p className="label text-terminal">Restricted</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Admin sign in</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        The catalog editor is private. Sign in with an administrator account to continue.
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="admin-username" className="label mb-2 block text-muted">
            Username
          </label>
          <input
            id="admin-username"
            name="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            disabled={pending}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="admin-password" className="label mb-2 block text-muted">
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            disabled={pending}
            className="field"
          />
        </div>
        {error ? (
          <p role="alert" className="rounded border border-coral/50 bg-coral/10 px-3 py-2 text-sm text-coral">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-primary w-full" disabled={pending || !username || !password}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
