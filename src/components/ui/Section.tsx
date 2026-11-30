import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  surface?: "default" | "elevated" | "subtle";
  bordered?: boolean;
  spacing?: "default" | "compact" | "spacious";
}

export function Section({
  children,
  surface = "default",
  bordered = false,
  spacing = "default",
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "relative",
        surface === "default" && "bg-bg",
        surface === "elevated" && "bg-surface",
        surface === "subtle" && "bg-surface-subtle",
        bordered && "border-t border-border",
        spacing === "compact" && "py-14 sm:py-16",
        spacing === "default" && "py-20 sm:py-24 lg:py-28",
        spacing === "spacious" && "py-24 sm:py-28 lg:py-36",
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}
