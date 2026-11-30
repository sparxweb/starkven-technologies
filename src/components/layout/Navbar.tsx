"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { motion } from "framer-motion";
import { AUTH_NAV_ITEMS, PRIMARY_NAV_ITEMS, SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "./ThemeToggle";
import { MobileNavigation } from "./MobileNavigation";

export function BrandMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="6" className="fill-[#111111] dark:fill-[#171717]" />
      <path d="M7.5 19L13.2 9H19.4L13.7 19H7.5Z" className="fill-accent" />
      <rect x="16.2" y="15.5" width="4.3" height="3.5" className="fill-[#F4F2EE]" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-200",
          scrolled
            ? "border-b border-border bg-surface/94 backdrop-blur-md shadow-xs"
            : "border-b border-transparent bg-bg/90 backdrop-blur-xs"
        )}
      >
        <Container size="wide">
          <div className="flex h-16 items-center justify-between gap-3 sm:h-[74px]">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5 text-text-primary transition-opacity hover:opacity-80"
            >
              <BrandMark />
              <div className="flex flex-col leading-none">
                <span className="font-display text-sm font-bold tracking-[0.06em] uppercase">
                  {SITE_CONFIG.shortName}
                </span>
                <span className="text-[10px] font-medium tracking-[0.16em] uppercase text-text-muted">
                  Technologies
                </span>
              </div>
            </Link>

            <nav aria-label="Primary navigation" className="hidden xl:block">
              <ul className="flex items-center gap-0.5">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "relative inline-flex items-center rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap",
                          isActive
                            ? "text-accent"
                            : "text-text-secondary hover:text-text-primary hover:bg-surface-subtle"
                        )}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="nav-active-pill"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-accent"
                          />
                        ) : null}
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href={AUTH_NAV_ITEMS.login.href}
                  className="rounded-md px-2.5 py-2 text-[13px] font-medium text-text-secondary transition-colors hover:bg-surface-subtle hover:text-text-primary whitespace-nowrap"
                >
                  {AUTH_NAV_ITEMS.login.label}
                </Link>
                <Button href={AUTH_NAV_ITEMS.signup.href} variant="secondary" size="sm">
                  <span className="whitespace-nowrap">{AUTH_NAV_ITEMS.signup.label}</span>
                </Button>
                <Button href="/contact" size="sm">
                  <span className="whitespace-nowrap">Start a Project</span>
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-text-primary transition-colors hover:border-border-strong xl:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Container>
      </header>

      <MobileNavigation
        open={mobileOpen}
        pathname={pathname}
        onClose={() => setMobileOpen(false)}
      />
    </>
  );
}
