import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Every public page and API route is prerendered at build time, so the app
// needs no runtime incremental cache, tag cache or queue. The default
// Cloudflare configuration keeps the Worker stateless and requires no extra
// bindings beyond static assets.
export default defineCloudflareConfig();
