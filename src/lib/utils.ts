import type { ToolCardData } from "./catalog";

export const PRICING_LABEL: Record<ToolCardData["pricing"], string> = {
  free: "Free",
  freemium: "Freemium",
  paid: "Paid",
};

export const SITE = {
  name: "Developer AI Stack",
  tagline: "Everything You Need to Build Smarter.",
  description:
    "Discover the tools, platforms and AI agents you need to build, launch and scale professional applications — organized by every layer of your stack.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** Hostname without "www." for display next to outbound links. */
export function displayHost(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * Outbound link to an external product. `noopener noreferrer` prevents the
 * opened page from controlling this window; the ref parameter lets vendors see
 * where visitors came from without sending a full referrer.
 */
export function outboundHref(url: string) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return "#";
    return u.toString();
  } catch {
    return "#";
  }
}

export function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}
