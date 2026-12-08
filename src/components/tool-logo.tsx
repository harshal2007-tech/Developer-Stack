"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Tool logo. Official brand marks come from the tool's own domain (see
 * `faviconUrl` in lib/catalog); the monogram shows through while the image
 * loads and remains as the fallback if it cannot be fetched.
 */
export function ToolLogo({
  name,
  logoUrl,
  accent,
  size = 44,
  className,
}: {
  name: string;
  logoUrl: string | null;
  accent: string;
  size?: number;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const initials = name
    .replace(/\(.*?\)/g, "")
    .split(/[\s./-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  const showImage = Boolean(logoUrl) && !failed;
  return (
    <div
      className={cn("logo-tile relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border-2", className)}
      style={{ width: size, height: size, ["--logo-accent" as string]: accent }}
      aria-hidden="true"
    >
      <span className="logo-monogram font-display font-bold leading-none" style={{ fontSize: size * 0.4 }}>
        {initials || "?"}
      </span>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote brand marks need no optimizer
        <img
          src={logoUrl!}
          alt=""
          width={size}
          height={size}
          className={cn(
            "absolute inset-0 h-full w-full bg-[var(--surface)] object-contain p-1.5 transition-opacity duration-200",
            loaded ? "opacity-100" : "opacity-0",
          )}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  );
}
