"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AUTH_NAV_ITEMS, PRIMARY_NAV_ITEMS, SITE_CONFIG } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface MobileNavigationProps {
  open: boolean;
  pathname: string;
  onClose: () => void;
}

export function MobileNavigation({ open, pathname, onClose }: MobileNavigationProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />

          <motion.nav
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: "easeOut" }}
            className="relative z-10 mx-4 mt-4 max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E6E4F0] bg-white p-6 text-[#111018] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-4">
              <span className="font-display text-sm font-bold tracking-[0.12em] uppercase">
                {SITE_CONFIG.shortName}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D1CCE6] text-[#4A4958] hover:text-[#111018] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="mt-4 grid grid-cols-2 gap-1.5">
              {[...PRIMARY_NAV_ITEMS, { label: "FAQ", href: "/faq" }].map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "flex items-center rounded-lg px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors",
                        isActive
                          ? "bg-[#6D28D9] text-white"
                          : "text-[#4A4958] hover:bg-[#F4F0FF] hover:text-[#111018]"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 grid gap-2.5 border-t border-white/15 pt-5 sm:grid-cols-3">
              <Link
                href={AUTH_NAV_ITEMS.login.href}
                onClick={onClose}
                className="flex h-11 items-center justify-center rounded-full border border-white/20 text-xs font-semibold uppercase tracking-wider text-white"
              >
                {AUTH_NAV_ITEMS.login.label}
              </Link>
              <Link
                href={AUTH_NAV_ITEMS.signup.href}
                onClick={onClose}
                className="flex h-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xs font-semibold uppercase tracking-wider text-white"
              >
                {AUTH_NAV_ITEMS.signup.label}
              </Link>
              <Button
                href="/contact"
                onClick={onClose}
                className="w-full justify-center"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </motion.nav>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
