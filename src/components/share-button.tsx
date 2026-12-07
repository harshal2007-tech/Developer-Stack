"use client";

import { Check, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Share a tool without an account. Uses the native share sheet where it
 * exists and falls back to copying the canonical link.
 */
export function ShareButton({
  title,
  path,
  compact = false,
  className,
}: {
  title: string;
  /** Root-relative URL, resolved against the current origin on click. */
  path: string;
  compact?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copyLink(url: string) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return;
    }
    const field = document.createElement("textarea");
    field.value = url;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    document.execCommand("copy");
    document.body.removeChild(field);
  }

  async function onShare() {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await copyLink(url);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      // Last resort: open the link so the browser's own share/copy UI can help.
      window.prompt("Copy this link", url);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={onShare}
        className={cn("btn btn-outline", compact ? "h-10 w-9 shrink-0 px-0" : "h-10 px-3", className)}
        aria-label={copied ? `Link to ${title} copied` : `Share ${title}`}
        title={copied ? "Link copied" : `Share ${title}`}
        data-testid="share-button"
      >
        {copied ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
        {compact ? null : <span>{copied ? "Copied" : "Share"}</span>}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `Link to ${title} copied to clipboard` : ""}
      </span>
    </>
  );
}
