"use client";

import { ExternalLink, LoaderCircle, Play } from "lucide-react";
import { useState } from "react";
import { API_HOSTS, API_PRESETS } from "@/data/apis";
import { cn, outboundHref } from "@/lib/utils";
import { CopyButton } from "../copy-button";
import { ApiResponseSkeleton } from "../skeletons";

type Result =
  | { kind: "ok"; status: number; statusText: string; ms: number; size: number; contentType: string; headers: [string, string][]; body: string; truncated: boolean }
  | { kind: "error"; message: string };

const MAX_BODY = 200_000;
const SHOWN_HEADERS = ["content-type", "cache-control", "x-ratelimit-limit", "x-ratelimit-remaining", "x-ratelimit-reset", "etag", "last-modified"];

function validate(raw: string): URL | string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "Enter a full URL, starting with https://";
  }
  if (url.protocol !== "https:") return "Only https:// URLs are allowed.";
  if (!(API_HOSTS as readonly string[]).includes(url.hostname)) return `The playground only calls these public APIs: ${API_HOSTS.join(", ")}.`;
  return url;
}

export function ApiPlayground() {
  const [presetId, setPresetId] = useState(API_PRESETS[0].id);
  const preset = API_PRESETS.find((p) => p.id === presetId)!;
  const [method, setMethod] = useState<"GET" | "POST">(preset.method);
  const [url, setUrl] = useState(preset.url);
  const [body, setBody] = useState(preset.body ?? "");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const check = validate(url);
  const invalid = typeof check === "string" ? check : null;

  function choose(id: string) {
    const p = API_PRESETS.find((x) => x.id === id)!;
    setPresetId(id);
    setMethod(p.method);
    setUrl(p.url);
    setBody(p.body ?? "");
    setResult(null);
  }

  async function send() {
    if (invalid) return;
    setBusy(true);
    setResult(null);
    const started = performance.now();
    try {
      const res = await fetch(url, {
        method,
        headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
        body: method === "POST" ? body : undefined,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      });
      const text = await res.text();
      const ms = Math.round(performance.now() - started);
      let pretty = text;
      if ((res.headers.get("content-type") ?? "").includes("json")) {
        try {
          pretty = JSON.stringify(JSON.parse(text), null, 2);
        } catch {
          // Not valid JSON after all; show it raw.
        }
      }
      setResult({
        kind: "ok",
        status: res.status,
        statusText: res.statusText,
        ms,
        size: new Blob([text]).size,
        contentType: res.headers.get("content-type") ?? "",
        headers: SHOWN_HEADERS.map((h) => [h, res.headers.get(h)] as [string, string | null]).filter((h): h is [string, string] => h[1] !== null),
        body: pretty.slice(0, MAX_BODY),
        truncated: pretty.length > MAX_BODY,
      });
    } catch (err) {
      const name = (err as Error).name;
      setResult({
        kind: "error",
        message: name === "TimeoutError" ? "The request timed out after 15 seconds." : "The request failed — the API may be down, rate-limited or blocking browser requests.",
      });
    } finally {
      setBusy(false);
    }
  }

  const curl = method === "POST" ? `curl -X POST '${url}' \\\n  -H 'Content-Type: application/json' \\\n  -d '${body.replace(/'/g, "'\\''")}'` : `curl '${url}'`;
  const js =
    method === "POST"
      ? `const res = await fetch(${JSON.stringify(url)}, {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${body.trim() || "{}"}),\n});\nconst data = await res.json();`
      : `const res = await fetch(${JSON.stringify(url)});\nconst data = await res.json();`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div>
        <p className="label mb-2 text-muted">Examples</p>
        <ul className="space-y-1" role="list">
          {API_PRESETS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => choose(p.id)}
                aria-pressed={p.id === presetId}
                className={cn("w-full rounded-lg px-3 py-2.5 text-left", p.id === presetId ? "bg-surface-2 ring-1 ring-line-strong" : "hover:bg-surface-2")}
              >
                <span className="block text-sm font-semibold">{p.name}</span>
                <span className="block text-xs text-muted">{p.description}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="space-y-3"
        >
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="api-method">
              Method
            </label>
            <select id="api-method" value={method} onChange={(e) => setMethod(e.target.value as "GET" | "POST")} className="field w-28">
              <option>GET</option>
              <option>POST</option>
            </select>
            <label className="sr-only" htmlFor="api-url">
              Request URL
            </label>
            <input
              id="api-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="field font-mono text-sm"
              spellCheck={false}
              aria-invalid={Boolean(invalid)}
              aria-describedby="api-url-help"
              data-testid="api-url"
            />
            <button type="submit" className="btn btn-primary shrink-0" disabled={busy || Boolean(invalid)} data-testid="api-send">
              {busy ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : <Play size={15} aria-hidden="true" />} Send
            </button>
          </div>
          <p id="api-url-help" className={cn("text-xs", invalid ? "text-coral" : "text-muted")}>
            {invalid ?? (
              <>
                Requests go straight from your browser; nothing is sent to our servers.{" "}
                <a href={outboundHref(preset.docsUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
                  API docs <ExternalLink size={10} aria-hidden="true" />
                </a>
              </>
            )}
          </p>
          {method === "POST" ? (
            <label className="block">
              <span className="label mb-1 block text-[0.625rem] text-muted">JSON body</span>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} className="field font-mono text-sm" spellCheck={false} />
            </label>
          ) : null}
        </form>

        <div aria-live="polite">
          {busy ? <ApiResponseSkeleton /> : null}
          {result?.kind === "error" ? <p className="rounded-lg border note-bad p-4 text-sm">{result.message}</p> : null}
          {result?.kind === "ok" ? (
            <div className="rounded-lg border border-line" data-testid="api-response">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line bg-surface-2 px-4 py-2.5 text-sm">
                <span className={cn("font-semibold", result.status < 300 ? "text-ok" : result.status < 500 ? "text-warn" : "text-bad")}>
                  {result.status} {result.statusText}
                </span>
                <span className="text-muted">{result.ms} ms</span>
                <span className="text-muted">{(result.size / 1024).toFixed(1)} KB</span>
                <CopyButton text={result.body} label="Copy body" className="ml-auto" />
              </div>
              {result.headers.length ? (
                <dl className="grid gap-x-4 gap-y-0.5 border-b border-line px-4 py-2.5 font-mono text-xs sm:grid-cols-[180px_1fr]">
                  {result.headers.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-muted">{k}</dt>
                      <dd className="truncate">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <pre className="max-h-[28rem] overflow-auto p-4 font-mono text-xs leading-relaxed">{result.body}</pre>
              {result.truncated ? <p className="border-t border-line px-4 py-2 text-xs text-muted">Response truncated to 200 KB.</p> : null}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Snippet title="curl" code={curl} />
          <Snippet title="JavaScript (fetch)" code={js} />
        </div>
        <p className="text-xs text-muted">Unauthenticated GitHub requests are limited to 60 per hour per IP address. Other APIs have their own fair-use limits.</p>
      </div>
    </div>
  );
}

function Snippet({ title, code }: { title: string; code: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-line">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <span className="label text-[0.625rem] text-muted">{title}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">{code}</pre>
    </div>
  );
}
