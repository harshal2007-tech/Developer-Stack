/**
 * Small GitHub REST API client used by the offline sync script.
 *
 * It exists so the explorer can gain official REST data without putting a
 * network call (or a token) anywhere near the browser:
 *
 *  - optional `GITHUB_TOKEN`; unauthenticated requests stay well inside the
 *    documented limits because the sync is explicit, not request-driven
 *  - ETag / Last-Modified disk cache under `.cache/github-rest/`
 *  - pagination helpers for the search API
 *  - retries with backoff for 5xx and network failures
 *  - rate-limit awareness (waits for a short reset, otherwise stops)
 *  - 404s are explicit so "no release" is never confused with an API failure
 *
 * The cache stores response bodies, ETags and timestamps only. It never stores
 * the Authorization header or the token.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

export type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  html_url: string;
  description: string | null;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  topics?: string[];
  license: { spdx_id: string | null; name: string } | null;
  archived: boolean;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  size: number;
  default_branch: string;
  has_issues: boolean;
};

export type GitHubRelease = {
  tag_name: string;
  name: string | null;
  published_at: string | null;
  html_url: string;
  draft: boolean;
  prerelease: boolean;
};

type SearchResponse = {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubRepo[];
};

type CacheEntry = {
  url: string;
  etag: string | null;
  lastModified: string | null;
  fetchedAt: number;
  status: number;
  data: unknown;
};

export type RateLimit = {
  limit: number | null;
  remaining: number | null;
  resetAt: number | null;
  resource: string | null;
};

export type GitHubResult<T> = {
  status: number;
  data: T | null;
  headers: Headers;
  url: string;
  fromCache: boolean;
  notModified: boolean;
  notFound: boolean;
};

export type GitHubRestOptions = {
  token?: string;
  baseUrl?: string;
  userAgent?: string;
  fetchImpl?: typeof fetch;
  cacheDir?: string;
  cacheMaxAgeMs?: number;
  refresh?: boolean;
  maxRetries?: number;
  maxWaitMs?: number;
  requestTimeoutMs?: number;
  sleep?: (ms: number) => Promise<void>;
};

export class GitHubRestError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly url?: string,
  ) {
    super(message);
    this.name = "GitHubRestError";
  }
}

export class GitHubAuthError extends GitHubRestError {
  constructor(message: string, status = 401) {
    super(message, status);
    this.name = "GitHubAuthError";
  }
}

export class GitHubRateLimitError extends GitHubRestError {
  constructor(
    message: string,
    readonly resource: string | null,
    readonly resetAt: number | null,
  ) {
    super(message, 403);
    this.name = "GitHubRateLimitError";
  }
}

const DEFAULT_BASE = "https://api.github.com";
const DEFAULT_UA = "developer-ai-stack-rest-sync (+https://github.com/harshal2007-tech/DeveloperAI-Stack)";
const DEFAULT_CACHE_MS = 6 * 60 * 60 * 1000;

const sleepDefault = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function encodeSegment(value: string) {
  return encodeURIComponent(value);
}

/** Extracts a page number from a GitHub `Link` header for a given rel. */
export function linkPage(link: string | null, rel: "next" | "last" | "prev" | "first"): number | null {
  if (!link) return null;
  for (const part of link.split(",")) {
    const match = part.match(/<([^>]+)>;\s*rel="([^"]+)"/);
    if (!match || match[2] !== rel) continue;
    try {
      const page = new URL(match[1]).searchParams.get("page");
      return page ? Number(page) : null;
    } catch {
      return null;
    }
  }
  return null;
}

export class GitHubRestClient {
  private readonly token?: string;
  private readonly baseUrl: string;
  private readonly userAgent: string;
  private readonly fetchImpl: typeof fetch;
  private readonly cacheDir?: string;
  private readonly cacheMaxAgeMs: number;
  private readonly refresh: boolean;
  private readonly maxRetries: number;
  private readonly maxWaitMs: number;
  private readonly requestTimeoutMs: number;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly rate = new Map<string, RateLimit>();
  private cacheReady = false;

  constructor(options: GitHubRestOptions = {}) {
    this.token = options.token || undefined;
    this.baseUrl = options.baseUrl ?? DEFAULT_BASE;
    this.userAgent = options.userAgent ?? DEFAULT_UA;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.cacheDir = options.cacheDir;
    this.cacheMaxAgeMs = options.cacheMaxAgeMs ?? DEFAULT_CACHE_MS;
    this.refresh = options.refresh ?? false;
    this.maxRetries = options.maxRetries ?? 3;
    this.maxWaitMs = options.maxWaitMs ?? 90_000;
    this.requestTimeoutMs = options.requestTimeoutMs ?? 30_000;
    this.sleep = options.sleep ?? sleepDefault;
  }

  /** Last known bucket for a resource; useful in sync summaries. Never includes a token. */
  rateLimit(resource = "core"): RateLimit {
    return this.rate.get(resource) ?? { limit: null, remaining: null, resetAt: null, resource };
  }

  private urlFor(path: string, query?: Record<string, string | number | undefined>) {
    const url = new URL(path.replace(/^\//, ""), `${this.baseUrl.replace(/\/$/, "")}/`);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
    }
    return url;
  }

  private async cachePath(url: string) {
    if (!this.cacheDir) return null;
    if (!this.cacheReady) {
      await mkdir(this.cacheDir, { recursive: true });
      this.cacheReady = true;
    }
    const key = createHash("sha256").update(url).digest("hex");
    return join(this.cacheDir, `${key}.json`);
  }

  private async readCache(file: string | null): Promise<CacheEntry | null> {
    if (!file) return null;
    try {
      const parsed = JSON.parse(await readFile(file, "utf8")) as CacheEntry;
      if (!parsed || typeof parsed.url !== "string" || typeof parsed.fetchedAt !== "number") return null;
      return parsed;
    } catch {
      return null;
    }
  }

  private async writeCache(file: string | null, entry: CacheEntry) {
    if (!file) return;
    const temp = `${file}.${process.pid}.tmp`;
    try {
      await writeFile(temp, JSON.stringify(entry), "utf8");
      await rename(temp, file);
    } catch {
      // A cache miss must never fail a sync; the next run can fetch again.
    }
  }

  private resourceFor(path: string) {
    return path.startsWith("/search/") ? "search" : "core";
  }

  private updateRate(headers: Headers, fallback: string) {
    const resource = headers.get("x-ratelimit-resource") || fallback;
    const limit = headers.get("x-ratelimit-limit");
    const remaining = headers.get("x-ratelimit-remaining");
    const reset = headers.get("x-ratelimit-reset");
    this.rate.set(resource, {
      limit: limit === null ? null : Number(limit),
      remaining: remaining === null ? null : Number(remaining),
      resetAt: reset === null ? null : Number(reset) * 1000,
      resource,
    });
  }

  /** Waits for a bucket reset only when it is short; otherwise stops cleanly. */
  private async waitForBucket(resource: string) {
    const bucket = this.rate.get(resource);
    if (!bucket || bucket.remaining === null || bucket.remaining > 0 || !bucket.resetAt) return;
    const wait = bucket.resetAt - Date.now() + 1_000;
    if (wait <= 0) return;
    if (wait > this.maxWaitMs) {
      throw new GitHubRateLimitError(
        `GitHub ${resource} rate limit exhausted until ${new Date(bucket.resetAt).toISOString()}`,
        resource,
        bucket.resetAt,
      );
    }
    await this.sleep(wait);
  }

  private retryDelay(attempt: number) {
    return Math.min(8_000, 500 * 2 ** (attempt - 1) + Math.floor(Math.random() * 250));
  }

  async request<T>(
    path: string,
    options: {
      query?: Record<string, string | number | undefined>;
      headers?: Record<string, string>;
      allowNotFound?: boolean;
      cacheMaxAgeMs?: number;
      skipCache?: boolean;
    } = {},
  ): Promise<GitHubResult<T>> {
    const url = this.urlFor(path, options.query);
    const urlString = url.toString();
    const file = options.skipCache ? null : await this.cachePath(urlString);
    const cached = options.skipCache ? null : await this.readCache(file);
    const maxAge = options.cacheMaxAgeMs ?? this.cacheMaxAgeMs;

    if (cached && !this.refresh && Date.now() - cached.fetchedAt < maxAge) {
      return {
        status: cached.status,
        data: cached.data as T | null,
        headers: new Headers(),
        url: urlString,
        fromCache: true,
        notModified: false,
        notFound: cached.status === 404,
      };
    }

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": this.userAgent,
      "X-GitHub-Api-Version": "2022-11-28",
      ...options.headers,
    };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;
    if (cached?.etag) headers["If-None-Match"] = cached.etag;
    if (cached?.lastModified) headers["If-Modified-Since"] = cached.lastModified;

    const resource = this.resourceFor(path);
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.maxRetries + 1; attempt++) {
      await this.waitForBucket(resource);

      let response: Response;
      try {
        response = await this.fetchImpl(urlString, {
          method: "GET",
          headers,
          signal: AbortSignal.timeout(this.requestTimeoutMs),
        });
      } catch (error) {
        lastError = error as Error;
        if (attempt <= this.maxRetries) {
          await this.sleep(this.retryDelay(attempt));
          continue;
        }
        throw new GitHubRestError(`GitHub request failed: ${lastError.message}`, undefined, url.pathname);
      }

      this.updateRate(response.headers, resource);

      if (response.status === 304 && cached) {
        const refreshed = { ...cached, fetchedAt: Date.now() };
        await this.writeCache(file, refreshed);
        return {
          status: 200,
          data: cached.data as T | null,
          headers: response.headers,
          url: urlString,
          fromCache: true,
          notModified: true,
          notFound: false,
        };
      }

      if (response.status === 404) {
        if (options.allowNotFound) {
          await this.writeCache(file, {
            url: urlString,
            etag: response.headers.get("etag"),
            lastModified: response.headers.get("last-modified"),
            fetchedAt: Date.now(),
            status: 404,
            data: null,
          });
          return {
            status: 404,
            data: null,
            headers: response.headers,
            url: urlString,
            fromCache: false,
            notModified: false,
            notFound: true,
          };
        }
        throw new GitHubRestError(`GitHub returned 404 for ${url.pathname}`, 404, url.pathname);
      }

      if (response.status === 401) {
        throw new GitHubAuthError("GitHub rejected the token (401). Check GITHUB_TOKEN.");
      }

      if (response.status === 403 || response.status === 429) {
        const remaining = Number(response.headers.get("x-ratelimit-remaining") ?? "1");
        const reset = Number(response.headers.get("x-ratelimit-reset") ?? "0");
        const retryAfter = Number(response.headers.get("retry-after") ?? "0");
        const resetAt = reset ? reset * 1000 : null;
        const wait = retryAfter
          ? retryAfter * 1000
          : resetAt
            ? Math.max(1_000, resetAt - Date.now() + 1_000)
            : 5_000 * attempt;
        const limited = remaining === 0 || response.status === 429 || retryAfter > 0;
        if (limited && wait > this.maxWaitMs) {
          throw new GitHubRateLimitError(
            `GitHub ${resource} rate limit will not reset within ${Math.round(this.maxWaitMs / 1000)}s`,
            resource,
            resetAt,
          );
        }
        if (attempt <= this.maxRetries) {
          await this.sleep(wait);
          continue;
        }
        throw new GitHubRateLimitError(
          `GitHub request stayed rate-limited after ${attempt} attempts`,
          resource,
          resetAt,
        );
      }

      if (response.status >= 500) {
        lastError = new GitHubRestError(`GitHub returned ${response.status} for ${url.pathname}`, response.status, url.pathname);
        if (attempt <= this.maxRetries) {
          await this.sleep(this.retryDelay(attempt));
          continue;
        }
        throw lastError;
      }

      if (!response.ok) {
        throw new GitHubRestError(`GitHub returned ${response.status} for ${url.pathname}`, response.status, url.pathname);
      }

      const data = (response.status === 204 ? null : await response.json()) as T;
      await this.writeCache(file, {
        url: urlString,
        etag: response.headers.get("etag"),
        lastModified: response.headers.get("last-modified"),
        fetchedAt: Date.now(),
        status: response.status,
        data,
      });
      return {
        status: response.status,
        data,
        headers: response.headers,
        url: urlString,
        fromCache: false,
        notModified: false,
        notFound: false,
      };
    }

    throw lastError ?? new GitHubRestError(`GitHub request failed for ${url.pathname}`, undefined, url.pathname);
  }

  async repository(owner: string, name: string): Promise<GitHubRepo | null> {
    const result = await this.request<GitHubRepo>(`/repos/${encodeSegment(owner)}/${encodeSegment(name)}`, {
      allowNotFound: true,
    });
    return result.data;
  }

  async latestRelease(owner: string, name: string): Promise<GitHubRelease | null> {
    const result = await this.request<GitHubRelease>(`/repos/${encodeSegment(owner)}/${encodeSegment(name)}/releases/latest`, {
      allowNotFound: true,
      cacheMaxAgeMs: 60 * 60 * 1000,
    });
    if (result.notFound || !result.data) return null;
    return result.data;
  }

  async countCommitsSince(owner: string, name: string, since: string): Promise<number | null> {
    const result = await this.request<unknown[]>(`/repos/${encodeSegment(owner)}/${encodeSegment(name)}/commits`, {
      query: { since, per_page: 1 },
      allowNotFound: true,
      cacheMaxAgeMs: 60 * 60 * 1000,
    });
    if (result.notFound || result.data === null) return null;
    const last = linkPage(result.headers.get("link"), "last");
    if (last !== null) return last;
    return Array.isArray(result.data) ? result.data.length : 0;
  }

  /** Counts open issues carrying a label. GitHub's issues endpoint is also used by pull requests. */
  async countIssuesWithLabel(owner: string, name: string, label: string): Promise<number | null> {
    const result = await this.request<unknown[]>(`/repos/${encodeSegment(owner)}/${encodeSegment(name)}/issues`, {
      query: { state: "open", labels: label, per_page: 1 },
      allowNotFound: true,
      cacheMaxAgeMs: 60 * 60 * 1000,
    });
    if (result.notFound || result.data === null) return null;
    const last = linkPage(result.headers.get("link"), "last");
    if (last !== null) return last;
    return Array.isArray(result.data) ? result.data.length : 0;
  }

  async searchRepositories(
    query: string,
    options: { page?: number; perPage?: number; sort?: "stars" | "forks" | "updated"; order?: "asc" | "desc" } = {},
  ) {
    const result = await this.request<SearchResponse>("/search/repositories", {
      query: {
        q: query,
        sort: options.sort ?? "stars",
        order: options.order ?? "desc",
        per_page: options.perPage ?? 100,
        page: options.page ?? 1,
      },
      cacheMaxAgeMs: 6 * 60 * 60 * 1000,
    });
    const body = result.data;
    return {
      items: body?.items ?? [],
      totalCount: body?.total_count ?? 0,
      incomplete: body?.incomplete_results ?? false,
      nextPage: linkPage(result.headers.get("link"), "next"),
      lastPage: linkPage(result.headers.get("link"), "last"),
      fromCache: result.fromCache,
    };
  }
}

/** Converts GitHub ISO timestamps to epoch ms without inventing a value. */
export function timestamp(value: string | null | undefined): number | null {
  if (!value) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}
