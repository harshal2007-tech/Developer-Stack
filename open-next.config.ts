import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every public page and API route is prerendered at build time. The static
// assets cache stores those prerender results alongside the Worker assets, so
// the app needs no R2/KV/D1 bindings and stays on the Workers free plan.
// Cache interception serves prerendered responses straight from the routing
// layer, avoiding a full Next.js render on every request (which can exceed the
// free plan's per-request CPU budget on large category pages).
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
