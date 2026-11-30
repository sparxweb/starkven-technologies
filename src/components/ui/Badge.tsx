import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: "neutral" | "accent" | "outline";
}

export function Badge({
  children,
  variant = "neutral",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium tracking-wide",
        variant === "neutral" &&
          "bg-surface-subtle text-text-secondary border border-border",
        variant === "accent" &&
          "bg-accent/10 text-accent border border-accent/25",
        variant === "outline" &&
          "bg-transparent text-text-secondary border border-border-strong",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
