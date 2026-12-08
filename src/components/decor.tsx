import { cn } from "@/lib/utils";

/**
 * Hand-cut paper shapes. Purely decorative: every export is aria-hidden and
 * takes its colour from `currentColor`, so callers set one token.
 */
export function Starburst({ size = 72, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true" className={cn("shrink-0", className)}>
      <path
        d="M50 2 57.8 33.4 86.6 17.5 70.4 46.1 100 50 70.4 53.9 86.6 82.5 57.8 66.6 50 98 42.2 66.6 13.4 82.5 29.6 53.9 0 50 29.6 46.1 13.4 17.5 42.2 33.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 22" fill="none" aria-hidden="true" preserveAspectRatio="none" className={className}>
      <path
        d="M3 15c18-13 32-13 48-2s30 11 46-2 30-11 46 1 30 12 46-1 30-11 48 2"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeaderSquiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 14" fill="none" aria-hidden="true" className={cn(className)}>
      <path d="M2 9C12 2 22 2 32 9s20 7 30 0 20-7 30 0 20 7 26 2" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Circular rubber stamp; pass a unique id because SVG paths are global. */
export function CircleStamp({
  id,
  text,
  label,
  size = 112,
  className,
}: {
  id: string;
  text: string;
  label: string;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div className="relative flex h-full w-full items-center justify-center">
        <svg viewBox="0 0 120 120" width={size} height={size} className="stamp-spin absolute inset-0" fill="none">
          <defs>
            <path id={id} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
          </defs>
          <text className="fill-current font-mono text-[9.4px] font-bold uppercase" letterSpacing="2.7">
            <textPath href={`#${id}`}>{text}</textPath>
          </text>
        </svg>
        <span className="flex flex-col items-center gap-0.5 text-center">
          <Starburst size={22} className="text-[var(--stamp-accent,var(--lime))]" />
          <span className="font-display text-[0.625rem] font-extrabold uppercase leading-none tracking-[0.14em]">{label}</span>
        </span>
      </div>
    </div>
  );
}
