import {
  Activity,
  Bot,
  Boxes,
  Database,
  FlaskConical,
  KeyRound,
  LayoutTemplate,
  type LucideIcon,
  MessageSquare,
  PenTool,
  Plug,
  RefreshCw,
  Rocket,
  Server,
  ShieldCheck,
} from "lucide-react";

// Category icons are stored by lucide name; only these are bundled.
const ICONS: Record<string, LucideIcon> = {
  "layout-template": LayoutTemplate,
  server: Server,
  "pen-tool": PenTool,
  "flask-conical": FlaskConical,
  "shield-check": ShieldCheck,
  rocket: Rocket,
  database: Database,
  "key-round": KeyRound,
  plug: Plug,
  bot: Bot,
  "message-square": MessageSquare,
  activity: Activity,
  "refresh-cw": RefreshCw,
};

export function CategoryIcon({ name, className, size = 20 }: { name: string; className?: string; size?: number }) {
  const Icon = ICONS[name] ?? Boxes;
  return <Icon className={className} size={size} aria-hidden="true" />;
}
