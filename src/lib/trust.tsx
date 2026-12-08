"use client";

import { BadgeCheck, CircleAlert, CircleDashed, Clock } from "lucide-react";
import { cn, formatDay } from "./utils";
import { useNow } from "./use-now";

// Verification status shown on every tool. It is derived from what the record
// actually holds, so imported or incomplete data is never labelled verified.

export type TrustStatus = "verified" | "needs_review" | "outdated" | "unverified";

export const TRUST_LABEL: Record<TrustStatus, string> = {
  verified: "Verified",
  needs_review: "Needs review",
  outdated: "Outdated",
  unverified: "Unverified",
};

export const TRUST_HELP: Record<TrustStatus, string> = {
  verified: "Official links, pricing and license were checked against official sources.",
  needs_review: "Flagged for review — the project changed or an admin queued a recheck.",
  outdated: "Last checked more than 180 days ago; details may have changed.",
  unverified: "Pricing or license hasn't been confirmed from an official source yet.",
};

const STALE_MS = 180 * 24 * 60 * 60 * 1000;

export type TrustInput = {
  verificationStatus: "verified" | "needs_review";
  lastVerifiedAt: number;
  statusNote: string | null;
  pricingModel: string;
  licenseType: string;
  repo?: { archived: boolean } | null;
};

/** `now` is null during prerendering, when age can't be judged. */
export function trustStatus(t: TrustInput, now: number | null): TrustStatus {
  if (t.verificationStatus === "needs_review" || t.statusNote || t.repo?.archived) return "needs_review";
  if (t.pricingModel === "unknown" && t.licenseType === "unknown") return "unverified";
  if (now !== null && now - t.lastVerifiedAt > STALE_MS) return "outdated";
  return "verified";
}

const ICON = { verified: BadgeCheck, needs_review: CircleAlert, outdated: Clock, unverified: CircleDashed };
const TONE = { verified: "text-ok", needs_review: "text-warn", outdated: "text-warn", unverified: "text-muted" };
const PILL = {
  verified: "border-ok/40 bg-ok/10",
  needs_review: "border-warn/40 bg-warn/10",
  outdated: "border-warn/40 bg-warn/10",
  unverified: "border-line bg-surface-2",
};

export function TrustBadge({ tool, className, withDate }: { tool: TrustInput; className?: string; withDate?: boolean }) {
  const now = useNow();
  const status = trustStatus(tool, now);
  const Icon = ICON[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.6875rem] font-semibold",
        TONE[status],
        PILL[status],
        className,
      )}
      title={`${TRUST_HELP[status]} Last checked ${formatDay(tool.lastVerifiedAt)}.`}
      data-testid="trust-badge"
      data-status={status}
    >
      <Icon size={12} aria-hidden="true" />
      {TRUST_LABEL[status]}
      {withDate ? <span className="font-normal text-muted">· checked {formatDay(tool.lastVerifiedAt)}</span> : null}
    </span>
  );
}
