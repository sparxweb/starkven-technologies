import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

export function Card({
  children,
  interactive = false,
  padding = "md",
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface",
        interactive &&
          "transition-colors duration-200 hover:border-border-strong",
        padding === "sm" && "p-4 sm:p-5",
        padding === "md" && "p-6 sm:p-7",
        padding === "lg" && "p-7 sm:p-9",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
