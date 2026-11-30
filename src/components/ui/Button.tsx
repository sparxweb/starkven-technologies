import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
type ButtonSize = "sm" | "md" | "lg";

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = BaseButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = BaseButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-[#7C5CFF] via-[#9B5CFF] to-[#BD4BFF] text-white hover:opacity-92 border border-transparent shadow-[0_8px_28px_rgba(124,92,255,0.32)]",
  secondary:
    "bg-surface text-text-primary border border-border-strong hover:border-text-primary/50 hover:bg-surface-subtle",
  outline:
    "bg-transparent text-text-primary border border-border-strong hover:border-accent hover:text-accent",
  ghost:
    "bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-subtle border border-transparent",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs rounded-full uppercase tracking-wider font-semibold",
  md: "h-11 px-6 text-xs rounded-full uppercase tracking-wider font-semibold",
  lg: "h-12 px-7 text-xs sm:text-sm rounded-full uppercase tracking-wider font-semibold",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 transition-all duration-150 select-none cursor-pointer disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]",
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  if ("href" in props && props.href !== undefined) {
    const { href, ...linkProps } = props;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
