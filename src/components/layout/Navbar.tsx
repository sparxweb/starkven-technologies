"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { AUTH_NAV_ITEMS, PRIMARY_NAV_ITEMS, SITE_CONFIG } from "@/config/site";
import {
  COMPLETE_REVIEWED_LANGUAGES,
  SUPPORTED_CURRENCIES,
  SUPPORTED_LANGUAGES,
  type SupportedCurrency,
  type SupportedLanguage,
} from "@/config/locale";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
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

function getInitials(fullName: string, email: string): string {
  const source = fullName.trim() || email.trim();
  if (!source) return "ST";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

const NAV_KEY_MAP: Record<string, TranslationKey> = {
  "/": "nav.home",
  "/about": "nav.about",
  "/services": "nav.services",
  "/packages": "nav.packages",
  "/work": "nav.work",
  "/growth": "nav.growth",
  "/insights": "nav.insights",
  "/contact": "nav.contact",
};

export function Navbar() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { user, isAuthenticated, signOut } = useAuth();
  const { language, currency, setLanguage, setCurrency, t } = usePreferences();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!profileMenuOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setProfileMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  const isDashboardActive = pathname.startsWith("/portal");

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
                            className="pointer-events-none absolute inset-x-2 bottom-0.5 h-0.5 ltr:origin-left rtl:origin-right scale-x-0 rounded-full bg-[#6D28D9]/55 transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 xl:inset-x-2.5"
                          />
                        )}
                        <span>{NAV_KEY_MAP[item.href] ? t(NAV_KEY_MAP[item.href]) : item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-1">
                <select
                  aria-label={t("nav.languageAria")}
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                  className="rounded-full border border-[#E6E4F0] bg-[#FAF9FE] px-2 py-1 font-mono text-[10px] font-semibold uppercase text-[#4A4958] focus:border-[#6D28D9] focus:outline-none cursor-pointer"
                >
                  {COMPLETE_REVIEWED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.code.toUpperCase()} — {l.nativeLabel}
                    </option>
                  ))}
                  {SUPPORTED_LANGUAGES.filter(
                    (l) => l.translationStatus !== "complete_reviewed"
                  ).map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.code.toUpperCase()} — {l.nativeLabel}
                      {l.dir === "rtl" ? " [RTL]" : ""}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={t("nav.currencyAria")}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                  className="rounded-full border border-[#E6E4F0] bg-[#FAF9FE] px-2 py-1 font-mono text-[10px] font-semibold uppercase text-[#4A4958] focus:border-[#6D28D9] focus:outline-none cursor-pointer"
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
              {isAuthenticated && user ? (
                <>
                  <Link
                    href="/portal"
                    aria-current={isDashboardActive ? "page" : undefined}
                    className={cn(
                      "hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-all whitespace-nowrap xl:px-4",
                      isDashboardActive
                        ? "bg-[#6D28D9] text-white shadow-xs"
                        : "bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] text-white shadow-xs hover:opacity-92"
                    )}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t("nav.dashboard")}</span>
                  </Link>

                  <div ref={menuRef} className="relative hidden sm:block">
                    <button
                      type="button"
                      onClick={() => setProfileMenuOpen((open) => !open)}
                      aria-expanded={profileMenuOpen}
                      aria-haspopup="menu"
                      aria-label="Account menu"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-[#FAF9FE] py-1 pe-2.5 ps-1 text-xs font-semibold text-[#111018] transition-colors hover:border-[#6D28D9] cursor-pointer"
                    >
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-[10px] font-bold text-white">
                        {getInitials(user.fullName, user.email)}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 text-[#4A4958] transition-transform",
                          profileMenuOpen ? "rotate-180" : ""
                        )}
                        aria-hidden="true"
                      />
                    </button>

                    {profileMenuOpen ? (
                      <div
                        role="menu"
                        className="absolute end-0 mt-2 w-56 rounded-2xl border border-[#E6E4F0] bg-white p-2 shadow-[0_14px_34px_rgba(17,16,24,0.1)]"
                      >
                        <div className="border-b border-[#E6E4F0] px-3 py-2">
                          <p className="truncate text-xs font-semibold text-[#111018]">
                            {user.fullName || t("nav.clientFallback")}
                          </p>
                          <p className="truncate text-[11px] text-[#4A4958]">
                            {user.email}
                          </p>
                        </div>

                        <div className="mt-1 space-y-0.5">
                          <Link
                            href="/portal"
                            role="menuitem"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#111018] transition-colors hover:bg-[#F4F0FF] hover:text-[#6D28D9]"
                          >
                            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t("nav.dashboard")}</span>
                          </Link>
                          <Link
                            href="/portal/profile"
                            role="menuitem"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#111018] transition-colors hover:bg-[#F4F0FF] hover:text-[#6D28D9]"
                          >
                            <UserCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t("nav.profile")}</span>
                          </Link>
                          <Link
                            href="/portal/settings"
                            role="menuitem"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#111018] transition-colors hover:bg-[#F4F0FF] hover:text-[#6D28D9]"
                          >
                            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t("nav.settings")}</span>
                          </Link>
                        </div>

                        <div className="mt-1 border-t border-[#E6E4F0] pt-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={async () => {
                              setProfileMenuOpen(false);
                              await signOut();
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-start text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 cursor-pointer"
                          >
                            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t("nav.signOut")}</span>
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href={AUTH_NAV_ITEMS[0].href}
                    prefetch={false}
                    className={cn(
                      "hidden sm:inline-flex items-center rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap xl:px-3.5",
                      pathname.startsWith("/login")
                        ? "border-[#6D28D9] bg-[#F4F0FF] text-[#6D28D9]"
                        : "border-[#D1CCE6] bg-white text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
                    )}
                  >
                    {AUTH_NAV_ITEMS[0].href === "/login" ? t("nav.login") : AUTH_NAV_ITEMS[0].label}
                  </Link>
                  <Link
                    href={AUTH_NAV_ITEMS[1].href}
                    prefetch={false}
                    className="hidden sm:inline-flex items-center rounded-full bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-xs transition-opacity hover:opacity-92 whitespace-nowrap xl:px-4"
                  >
                    {AUTH_NAV_ITEMS[1].href === "/signup" ? t("nav.createAccount") : AUTH_NAV_ITEMS[1].label}
                  </Link>
                </>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label={t("nav.openMenu")}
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
