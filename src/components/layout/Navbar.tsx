"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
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
      <rect width="28" height="28" rx="6" className="fill-text-primary" />
      <path d="M7.5 19L13.2 9H19.4L13.7 19H7.5Z" className="fill-accent" />
      <rect x="16.2" y="15.5" width="4.3" height="3.5" className="fill-bg" />
    </svg>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = PRIMARY_NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-colors duration-200",
          scrolled
            ? "border-b border-border bg-surface/94 backdrop-blur-md"
            : "border-b border-transparent bg-bg/85 backdrop-blur-xs"
        )}
      >
        <Container size="wide">
          <div className="flex h-16 items-center justify-between gap-3 sm:h-[74px]">
            <Link
              href="/#home"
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
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "location" : undefined}
                        className={cn(
                          "inline-flex items-center rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap",
                          isActive
                            ? "text-accent bg-accent-soft/75"
                            : "text-text-secondary hover:text-text-primary hover:bg-surface-subtle"
                        )}
                      >
                        {item.label}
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
                <Button href={AUTH_NAV_ITEMS.portal.href} size="sm">
                  <span className="whitespace-nowrap">{AUTH_NAV_ITEMS.portal.label}</span>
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
        activeSection={activeSection}
        onClose={() => setMobileOpen(false)}
      />
    </>
  );
}
