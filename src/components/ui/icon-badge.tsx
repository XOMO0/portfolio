import type { LucideIcon } from "lucide-react";

export function IconBadge({
  icon: Icon,
  size = 18,
  tone = "accent",
  className = "",
}: {
  icon: LucideIcon;
  size?: number;
  tone?: "accent" | "blue" | "neutral";
  className?: string;
}) {
  return (
    <span className={`ui-icon-badge ui-icon-badge-${tone} ${className}`.trim()} aria-hidden="true">
      <Icon size={size} strokeWidth={1.5} />
    </span>
  );
}

