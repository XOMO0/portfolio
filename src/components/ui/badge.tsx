import type { ReactNode } from "react";

type BadgeVariant = "default" | "accent" | "success" | "warning" | "outline";

export function Badge({
  children,
  variant = "default",
  className = "",
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return <span className={`ui-badge ui-badge-${variant} ${className}`.trim()}>{children}</span>;
}

export function Tag({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`ui-tag ${className}`.trim()}>{children}</span>;
}

