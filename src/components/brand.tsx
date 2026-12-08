import { cn } from "@/lib/utils";

/**
 * Brand mark: three stacked planes with the top one in the signal colour.
 * The tile is dark in both themes so the mark stays recognisable in the
 * header, footer and favicon.
 */
export function BrandMark({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("brand-mark shrink-0", className)}
    >
      <rect width="32" height="32" rx="10" fill="#0b0b0d" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="9.5" stroke="#34343a" />
      <path d="M16 6.6 26 11.4 16 16.2 6 11.4Z" fill="#ff5a1f" />
      <path d="M6 15.7 16 20.5 26 15.7" stroke="#f4f1e8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 20.1 16 24.9 26 20.1" stroke="#8f8b83" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BrandName({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-bold tracking-[-0.015em]", className)}>
      Developer <span className="brand-ai">AI</span> Stack
    </span>
  );
}

export function BrandLockup({
  size = 34,
  nameClassName,
  className,
}: {
  size?: number;
  nameClassName?: string;
  className?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark size={size} />
      <BrandName className={cn("text-[15px] sm:text-base", nameClassName)} />
    </span>
  );
}
