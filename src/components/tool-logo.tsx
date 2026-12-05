import { cn } from "@/lib/utils";

/**
 * Tool logo. Uploaded logos (from Convex storage) are shown when present;
 * otherwise a monogram tile in the tool's accent colour — we don't hotlink
 * third-party brand assets.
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
  const initials = name
    .replace(/\(.*?\)/g, "")
    .split(/[\s./-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return (
    <div
      className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-surface-2", className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- Convex storage URLs are dynamic
        <img src={logoUrl} alt="" width={size} height={size} className="h-full w-full object-contain p-1.5" loading="lazy" />
      ) : (
        <span className="font-display font-bold leading-none" style={{ color: accent, fontSize: size * 0.4 }}>
          {initials || "?"}
        </span>
      )}
    </div>
  );
}
