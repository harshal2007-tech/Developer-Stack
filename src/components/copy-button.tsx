"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Copies text to the clipboard with visible and announced feedback. */
export function CopyButton({ text, label = "Copy", className }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("copied");
        } catch {
          setState("failed");
        }
        setTimeout(() => setState("idle"), 1600);
      }}
      className={cn(
        "squish label flex h-8 shrink-0 items-center gap-1.5 rounded-full border-2 px-3 text-[0.625rem] shadow-[2px_2px_0_var(--line)] hover:border-text",
        state === "copied" ? "border-text bg-[#d8ff3e] text-text" : "border-line-strong bg-surface",
        className,
      )}
      aria-label={state === "copied" ? "Copied" : `${label}: ${text.length > 60 ? `${text.slice(0, 60)}…` : text}`}
    >
      {state === "copied" ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Press Ctrl+C" : label}</span>
    </button>
  );
}
