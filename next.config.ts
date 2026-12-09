import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Public APIs the browser-side API playground may call (src/data/apis.ts).
const playgroundApis = [
  "https://api.github.com",
  "https://registry.npmjs.org",
  "https://pypi.org",
  "https://api.osv.dev",
  "https://api.deps.dev",
  "https://jsonplaceholder.typicode.com",
  "https://api.open-meteo.com",
].join(" ");

// Next.js inlines bootstrap scripts, so script-src needs 'unsafe-inline'
// unless every page is rendered with a nonce. Everything else is locked down.
// The site has no backend, so no database or auth origins are allowed.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.google.com https://*.gstatic.com",
  "font-src 'self'",
  `connect-src 'self' ${playgroundApis}${isDev ? " ws://localhost:* ws://127.0.0.1:*" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Cache lifetimes for `use cache` scopes (the Cache Components model that
  // replaced the route-segment `revalidate` option in this Next.js version).
  // Short revalidate keeps HTML entry points from lingering stale in the CDN
  // after a deploy; versioned /_next/static assets stay immutable.
  cacheLife: {
    default: {
      stale: 30,
      revalidate: 60,
      expire: 86400,
    },
  },
  // Every category and tool URL is prerendered via generateStaticParams, so
  // per-link prefetching (which knows each URL's params) suits this site better
  // than URL-independent App Shells.
  partialPrefetching: false,
  poweredByHeader: false,
  experimental: {
    // Dev-only navigation validation can't load every lazily imported client
    // boundary in its prefetch pass, so only validate segments that opt in
    // with an explicit `instant` export.
    instantInsights: { validationLevel: "manual-warning" },
    // Prerendered pages are content, not immutable files. Keep client-side
    // navigations instant, but only for 30s so a fresh deployment is picked up
    // quickly instead of lingering for the 5-minute default on every device.
    staleTimes: { static: 30 },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // Merged or retired pages. Config redirects answer with a real 308 before
    // rendering, so old links keep working without a flash of the app shell.
    return [
      { source: "/compatibility", destination: "/compare?mode=compatibility", permanent: true },
      { source: "/start", destination: "/learn", permanent: true },
      { source: "/build-vs-buy", destination: "/compare", permanent: true },
      { source: "/releases", destination: "/open-source", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
