"use client";

import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "../../convex/_generated/api";

/** Only allow same-site relative redirects (blocks //evil.com and absolute URLs). */
function safeNext(next: string | null) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/profile";
  return next;
}

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { signIn, pending: signingIn } = useSignInWithUsernamePassword(api.auth);
  const { signUp, pending: signingUp } = useSignUpWithUsernamePassword(api.auth);
  const pending = signingIn || signingUp;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const credentials = { username: username.trim(), password };
    if (mode === "signin") {
      const result = await signIn(credentials);
      if (result.status === "complete") {
        router.push(next);
        router.refresh();
        return;
      }
      const err = result.userError;
      switch (err.error) {
        case "USER_NOT_FOUND":
        case "INVALID_CREDENTIALS":
          // Same message for both so usernames can't be enumerated.
          setError("Incorrect username or password.");
          break;
        case "RATE_LIMITED":
          setError(`Too many attempts. Try again in ${Math.ceil(err.retryAfterMs / 1000)} seconds.`);
          break;
        case "PASSWORD_TOO_SHORT":
        case "PASSWORD_TOO_LONG":
        case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
          setError("Incorrect username or password.");
          break;
        default:
          setError("Something went wrong. Please try again.");
      }
      return;
    }

    const result = await signUp(credentials);
    if (result.status === "complete") {
      router.push(next === "/profile" ? "/profile?welcome=1" : next);
      router.refresh();
      return;
    }
    const err = result.userError;
    switch (err.error) {
      case "USERNAME_TAKEN":
        setError("That username is already taken.");
        break;
      case "USERNAME_TOO_SHORT":
      case "USERNAME_TOO_LONG":
      case "USERNAME_HAS_SURROUNDING_WHITESPACE":
      case "USERNAME_HAS_INVALID_CHARACTERS":
        setError("Usernames use letters, numbers, dots, hyphens or underscores.");
        break;
      case "PASSWORD_TOO_SHORT":
        setError(`Password must be at least ${err.minimumLength} characters.`);
        break;
      case "PASSWORD_TOO_LONG":
        setError(`Password must be at most ${err.maximumLength} characters.`);
        break;
      case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
        setError("Password can't start or end with a space.");
        break;
      case "PASSWORD_TOO_COMMON":
        setError("That password is too common. Please choose a stronger one.");
        break;
      default:
        setError("Something went wrong. Please try again.");
    }
  }

  const isSignup = mode === "signup";

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <p className="label text-terminal">{isSignup ? "Create account" : "Welcome back"}</p>
      <h1 className="mt-2 font-display text-4xl font-bold">{isSignup ? "Join Developer AI Stack" : "Sign in"}</h1>
      <p className="mt-3 text-muted">
        {isSignup
          ? "Save tools, track what you've explored and keep your stack ideas in one place."
          : "Sign in to see your bookmarks and recently viewed tools."}
      </p>
      <form onSubmit={onSubmit} className="panel mt-8 space-y-5 p-6" noValidate>
        <div>
          <label htmlFor="username" className="label mb-2 block text-muted">
            Username
          </label>
          <input
            id="username"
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
          <label htmlFor="password" className="label mb-2 block text-muted">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignup ? "new-password" : "current-password"}
            minLength={isSignup ? DEFAULT_MIN_PASSWORD_LENGTH : undefined}
            required
            disabled={pending}
            className="field"
          />
          {isSignup ? (
            <p className="mt-2 text-xs text-muted">At least {DEFAULT_MIN_PASSWORD_LENGTH} characters. Avoid common passwords.</p>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="rounded border border-coral/50 bg-coral/10 px-3 py-2 text-sm text-coral">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-primary w-full" disabled={pending || !username || !password}>
          {pending ? (isSignup ? "Creating account…" : "Signing in…") : isSignup ? "Create account" : "Sign in"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {isSignup ? "Already have an account? " : "New here? "}
        <Link
          href={`${isSignup ? "/signin" : "/signup"}${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="text-text underline underline-offset-2"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
      <p className="mt-3 text-center text-xs text-muted">
        You never need an account to browse tools or visit their websites.
      </p>
    </div>
  );
}
