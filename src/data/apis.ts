// Public, key-free HTTP APIs the browser-side API playground may call. Each
// was checked to send CORS headers; the same hosts are allowed in the
// Content-Security-Policy connect-src (next.config.ts — keep both in sync).

export const API_HOSTS = [
  "api.github.com",
  "registry.npmjs.org",
  "pypi.org",
  "api.osv.dev",
  "api.deps.dev",
  "jsonplaceholder.typicode.com",
  "api.open-meteo.com",
] as const;

export type ApiPreset = {
  id: string;
  name: string;
  description: string;
  method: "GET" | "POST";
  url: string;
  body?: string;
  docsUrl: string;
};

export const API_PRESETS: ApiPreset[] = [
  {
    id: "github-repo",
    name: "GitHub REST: repository",
    description: "Stars, forks, license and activity for a public repository.",
    method: "GET",
    url: "https://api.github.com/repos/vercel/next.js",
    docsUrl: "https://docs.github.com/en/rest/repos/repos#get-a-repository",
  },
  {
    id: "github-releases",
    name: "GitHub REST: latest release",
    description: "The newest published release of a repository.",
    method: "GET",
    url: "https://api.github.com/repos/microsoft/playwright/releases/latest",
    docsUrl: "https://docs.github.com/en/rest/releases/releases#get-the-latest-release",
  },
  {
    id: "npm",
    name: "npm registry: package",
    description: "Metadata for the latest version of an npm package.",
    method: "GET",
    url: "https://registry.npmjs.org/react/latest",
    docsUrl: "https://github.com/npm/registry/blob/main/docs/REGISTRY-API.md",
  },
  {
    id: "pypi",
    name: "PyPI JSON API",
    description: "Release and metadata information for a Python package.",
    method: "GET",
    url: "https://pypi.org/pypi/fastapi/json",
    docsUrl: "https://docs.pypi.org/api/json/",
  },
  {
    id: "osv",
    name: "OSV: query vulnerabilities",
    description: "Known vulnerabilities for a package version, from the OSV database.",
    method: "POST",
    url: "https://api.osv.dev/v1/query",
    body: JSON.stringify({ package: { name: "lodash", ecosystem: "npm" }, version: "4.17.15" }, null, 2),
    docsUrl: "https://google.github.io/osv.dev/api/",
  },
  {
    id: "deps-dev",
    name: "deps.dev: package versions",
    description: "Versions, licenses and dependency data from Open Source Insights.",
    method: "GET",
    url: "https://api.deps.dev/v3/systems/npm/packages/react",
    docsUrl: "https://docs.deps.dev/api/v3/",
  },
  {
    id: "jsonplaceholder",
    name: "JSONPlaceholder: fake REST data",
    description: "A free fake API for prototyping and testing clients.",
    method: "GET",
    url: "https://jsonplaceholder.typicode.com/todos/1",
    docsUrl: "https://jsonplaceholder.typicode.com/guide/",
  },
  {
    id: "open-meteo",
    name: "Open-Meteo: weather forecast",
    description: "Current weather for a location — a classic first public API.",
    method: "GET",
    url: "https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current=temperature_2m,wind_speed_10m",
    docsUrl: "https://open-meteo.com/en/docs",
  },
];

/** Catalog tools for the API discovery sections. */
export const API_GROUPS: { title: string; blurb: string; slugs: string[] }[] = [
  { title: "Standards and specs", blurb: "Describe and type your APIs.", slugs: ["openapi", "graphql", "model-context-protocol", "trpc"] },
  { title: "API clients", blurb: "Send requests, organize collections and test endpoints.", slugs: ["postman", "insomnia", "hoppscotch", "bruno", "scalar"] },
  { title: "Mocking and contract testing", blurb: "Fake APIs for frontend work and tests.", slugs: ["msw", "mockoon", "wiremock", "prism", "json-server"] },
  { title: "Docs and code generation", blurb: "Generate docs and SDKs from a spec.", slugs: ["swagger", "openapi-generator", "apollo-server"] },
  { title: "Gateways, webhooks and jobs", blurb: "Run, secure and deliver APIs in production.", slugs: ["kong", "svix", "trigger-dev", "temporal", "novu"] },
  { title: "APIs to build on", blurb: "Payments and AI model APIs.", slugs: ["stripe", "openai-api", "anthropic-api", "groq", "openrouter", "google-ai-studio"] },
  { title: "Directories", blurb: "Find more public APIs.", slugs: ["public-apis"] },
];
