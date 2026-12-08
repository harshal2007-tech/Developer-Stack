import { cn } from "@/lib/utils";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/**
 * A 3D box heading block: the headline face of the stack, tilted with
 * perspective, backed by a hard depth shadow and a glossy top sheen. The
 * cream face + ink border keeps it inside the design system's print rules.
 */
export function Box3D({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className="box3d" style={style}>
      <div className={cn("box3d-inner", className)}>{children}</div>
    </div>
  );
}

type ThreeDBoxProps = {
  href: string;
  title: string;
  description?: ReactNode;
  accent?: string;
  icon?: ReactNode;
  className?: string;
};

/** A clickable 3D box that opens a destination page. The face carries the
 *  destination name, so the "headline" you click is the box itself. */
export function ThreeDBox({ href, title, description, accent = "#c2410c", icon, className }: ThreeDBoxProps) {
  return (
    <Link href={href} className={cn("group box3d block h-full", className)} aria-label={title}>
      <div className="box3d-inner flex h-full flex-col gap-3 p-6">
        <div className="flex items-center justify-between gap-3">
          <span
            className="accent-tile h-11 w-11"
            style={{ ["--accent" as string]: accent } as CSSProperties}
            aria-hidden="true"
          >
            {icon}
          </span>
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-text bg-surface text-text transition duration-300 group-hover:rotate-45 group-hover:bg-[var(--lime)]"
            aria-hidden="true"
          >
            <ArrowUpRight size={14} />
          </span>
        </div>
        <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-text">{title}</h3>
        {description ? <p className="text-sm leading-relaxed text-muted">{description}</p> : null}
      </div>
    </Link>
  );
}
