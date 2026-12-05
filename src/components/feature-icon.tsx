import {
  ArrowRightLeft,
  BadgeCheck,
  Calculator,
  ClipboardCheck,
  Columns3,
  Compass,
  FileCode,
  FolderHeart,
  Gavel,
  GitBranch,
  GraduationCap,
  Hammer,
  HandHelping,
  HeartPulse,
  Layers,
  type LucideIcon,
  Network,
  Puzzle,
  Route,
  Rss,
  Shuffle,
  Webhook,
} from "lucide-react";
import type { FeatureIconName } from "@/data/features";

const ICONS: Record<FeatureIconName, LucideIcon> = {
  layers: Layers,
  "file-code": FileCode,
  network: Network,
  calculator: Calculator,
  hammer: Hammer,
  columns: Columns3,
  shuffle: Shuffle,
  puzzle: Puzzle,
  gavel: Gavel,
  "badge-check": BadgeCheck,
  "heart-pulse": HeartPulse,
  "arrow-right-left": ArrowRightLeft,
  "clipboard-check": ClipboardCheck,
  rss: Rss,
  "git-branch": GitBranch,
  "hand-helping": HandHelping,
  webhook: Webhook,
  "graduation-cap": GraduationCap,
  compass: Compass,
  "folder-heart": FolderHeart,
  route: Route,
};

export function FeatureIcon({ name, size = 18, className }: { name: FeatureIconName; size?: number; className?: string }) {
  const Icon = ICONS[name];
  return <Icon size={size} className={className} aria-hidden="true" />;
}
