"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { AUTH_NAV_ITEMS, PRIMARY_NAV_ITEMS, SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import { MobileNavigation } from "./MobileNavigation";

export function BrandMark() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="7" fill="#F4F0FF" stroke="#D1CCE6" />
      <path d="M7.5 19L13.2 9H19.4L13.7 19H7.5Z" fill="#6D28D9" />
      <rect x="16.2" y="15.5" width="4.3" height="3.5" fill="#111018" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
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
      <motion.header
        initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: "easeOut" }}
        className={cn(
          "sticky top-0 z-40 transition-all duration-200",
          scrolled
            ? "border-b border-[#E6E4F0] bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(17,16,24,0.04)]"
            : "border-b border-transparent bg-white/85 backdrop-blur-xs"
        )}
      >
        <Container size="wide">
          <div className="flex h-16 items-center justify-between gap-2 sm:h-[74px]">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 text-[#111018] transition-opacity hover:opacity-80"
            >
              <BrandMark />
              <span className="font-display text-sm font-bold tracking-[0.1em] uppercase">
                {SITE_CONFIG.shortName}
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden lg:block">
              <ul className="flex items-center gap-0.5 xl:gap-1">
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
                          "group relative inline-flex items-center px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.11em] transition-colors whitespace-nowrap xl:px-2.5 xl:tracking-[0.12em]",
                          isActive
                            ? "text-[#6D28D9]"
                            : "text-[#4A4958] hover:text-[#111018] focus-visible:text-[#111018]"
                        )}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="nav-active-pill"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 380, damping: 32 }
                            }
                            className="absolute inset-x-2 bottom-0.5 h-0.5 rounded-full bg-[#6D28D9] xl:inset-x-2.5"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-2 bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-[#6D28D9]/55 transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 xl:inset-x-2.5"
                          />
                        )}
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={AUTH_NAV_ITEMS[0].href}
                className={cn(
                  "hidden sm:inline-flex items-center rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap xl:px-3.5",
                  pathname.startsWith("/login")
                    ? "border-[#6D28D9] bg-[#F4F0FF] text-[#6D28D9]"
                    : "border-[#D1CCE6] bg-white text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
                )}
              >
                {AUTH_NAV_ITEMS[0].label}
              </Link>
              <Link
                href={AUTH_NAV_ITEMS[1].href}
                className="hidden sm:inline-flex items-center rounded-full bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-xs transition-opacity hover:opacity-92 whitespace-nowrap xl:px-4"
              >
                {AUTH_NAV_ITEMS[1].label}
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D1CCE6] bg-[#FAF9FE] text-[#111018] transition-colors hover:border-[#6D28D9] lg:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Container>
      </motion.header>

      <MobileNavigation
        open={mobileOpen}
        pathname={pathname}
        onClose={() => setMobileOpen(false)}
      />
    </>
  );
}
