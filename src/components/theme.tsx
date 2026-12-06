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
 * The default is the dark theme; light is opt-in from the header or Settings.
 */
export const themeBootScript = `(function(){try{var p=localStorage.getItem("${THEME_KEY}")||"dark";var r=p==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;document.documentElement.dataset.theme=r==="light"?"light":"dark";}catch(e){}})();`;

/**
 * Applies the signed-in user's saved preference only when this device has no
 * explicit choice yet. The header toggle writes local storage, so a local
 * choice always wins over an older account setting.
 */
export function ThemeSync() {
  const { isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  useEffect(() => {
    if (!me?.theme) return;
    let local: string | null = null;
    try {
      local = localStorage.getItem(THEME_KEY);
    } catch {
      // Storage can be unavailable; fall back to the account preference.
    }
    if (!local) applyTheme(me.theme);
  }, [me?.theme]);
  return null;
}
