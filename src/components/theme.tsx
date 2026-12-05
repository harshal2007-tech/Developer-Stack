"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";

export type ThemePref = "dark" | "light" | "system";
export const THEME_KEY = "das-theme";

export function applyTheme(pref: ThemePref) {
  const resolved =
    pref === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : pref;
  document.documentElement.dataset.theme = resolved;
  try {
    localStorage.setItem(THEME_KEY, pref);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies.
  }
}

/**
 * Runs before paint (inlined in <head>) to avoid a flash of the wrong theme.
 * The default is the dark theme; white is opt-in from Settings.
 */
export const themeBootScript = `(function(){try{var p=localStorage.getItem("${THEME_KEY}")||"dark";var r=p==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;document.documentElement.dataset.theme=r==="light"?"light":"dark";}catch(e){}})();`;

/** Applies the signed-in user's saved theme preference. */
export function ThemeSync() {
  const { isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  useEffect(() => {
    if (me?.theme) applyTheme(me.theme);
  }, [me?.theme]);
  return null;
}
