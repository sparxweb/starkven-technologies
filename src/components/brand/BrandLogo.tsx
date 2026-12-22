import Image from "next/image";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/cn";

export type BrandLogoSize = "xs" | "sm" | "md" | "lg";
export type BrandLogoSurface = "auto" | "light" | "dark";

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  xs: "h-6 w-auto",
  sm: "h-7 sm:h-8 w-auto",
  md: "h-9 sm:h-10 w-auto",
  lg: "h-10 sm:h-12 w-auto",
};

const SURFACE_CLASSES: Record<BrandLogoSurface, string> = {
  auto: "dark:rounded-xl dark:bg-white/95 dark:px-2 dark:py-0.5",
  light: "",
  dark: "rounded-xl bg-white/95 px-2.5 py-1",
};

export interface BrandLogoProps {
  size?: BrandLogoSize;
  surface?: BrandLogoSurface;
  showDescriptor?: boolean;
  descriptorText?: string;
  alt?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function BrandLogo({
  size = "sm",
  surface = "auto",
  showDescriptor = false,
  descriptorText = "Technologies",
  alt = SITE_CONFIG.name,
  priority = false,
  className,
  imgClassName,
}: BrandLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 select-none",
        SURFACE_CLASSES[surface],
        className
      )}
    >
      <Image
        src="/brand/starkven-logo.webp"
        alt={alt}
        width={1024}
        height={341}
        priority={priority}
        unoptimized
        className={cn(
          "object-contain object-left max-w-full shrink-0",
          SIZE_CLASSES[size],
          imgClassName
        )}
      />
      {showDescriptor ? (
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A4958] dark:text-[#111018]">
          {descriptorText}
        </span>
      ) : null}
    </span>
  );
}
