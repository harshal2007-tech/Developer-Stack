import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

function convexOrigins() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return { http: "", ws: "" };
  const u = new URL(url);
  const ws = `${u.protocol === "https:" ? "wss:" : "ws:"}//${u.host}`;
  return { http: u.origin, ws };
}

const convex = convexOrigins();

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
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${convex.http}`.trim(),
  "font-src 'self'",
  `connect-src 'self' ${convex.http} ${convex.ws} ${playgroundApis}${isDev ? " ws://localhost:* ws://127.0.0.1:*" : ""}`.trim(),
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
  // Every category and tool URL is prerendered via generateStaticParams, so
  // per-link prefetching (which knows each URL's params) suits this site better
  // than URL-independent App Shells. It also keeps Convex Auth's lazily
  // imported client provider out of the shared shell.
  partialPrefetching: false,
  poweredByHeader: false,
  experimental: {
    // Dev-only navigation validation can't load Convex Auth's lazily imported
    // client provider in its prefetch pass, so only validate segments that opt
    // in with an explicit `instant` export.
    instantInsights: { validationLevel: "manual-warning" },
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
