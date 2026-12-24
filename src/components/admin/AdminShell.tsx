"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Bell,
  CreditCard,
  FileText,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Receipt,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
import { SITE_CONFIG } from "@/config/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";

const ADMIN_NAV: ReadonlyArray<{
  key?: TranslationKey;
  label?: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact: boolean;
}> = [
  { key: "admin.navOverview", href: "/admin", icon: LayoutDashboard, exact: true },
  { key: "admin.navProjects", href: "/admin/projects", icon: FolderKanban, exact: false },
  { key: "admin.navQuotations", href: "/admin/quotations", icon: FileText, exact: false },
  { key: "admin.navClients", href: "/admin/clients", icon: Users, exact: false },
  { key: "admin.navLeads", href: "/admin/leads", icon: Inbox, exact: false },
  { label: "Catalog & Briefs", href: "/admin/catalog", icon: Layers, exact: false },
  { key: "admin.navPayments", href: "/admin/payments", icon: CreditCard, exact: false },
  { key: "admin.navInvoices", href: "/admin/invoices", icon: Receipt, exact: false },
  { key: "admin.navNotifications", href: "/admin/notifications", icon: Bell, exact: false },
  { key: "admin.navEmailLogs", href: "/admin/email-logs", icon: Mail, exact: false },
  { label: "Health Centre", href: "/admin/health", icon: Activity, exact: false },
  { key: "admin.navSettings", href: "/admin/settings", icon: Settings, exact: false },
];

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  unpaidCount: number;
  unreadNotificationsCount?: number;
  statusWarning?: string | null;
  children: ReactNode;
}

export function AdminShell({
  adminName,
  adminEmail,
  unpaidCount,
  unreadNotificationsCount = 0,
  statusWarning = null,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const { language, t } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/admin/projects?q=${encodeURIComponent(q)}` : "/admin/projects");
    setMobileOpen(false);
  }

  async function handleLogout() {
    await signOut();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-2">
          <Link
            href="/admin"
            aria-label={SITE_CONFIG.name}
            onClick={() => setMobileOpen(false)}
            className="mb-2 inline-flex items-center transition-opacity hover:opacity-85"
          >
            <BrandLogo size="sm" />
          </Link>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#6D28D9]">
            {t("admin.consoleLabel")}
          </p>
          <p className="mt-1 font-display text-lg font-bold text-[#111018]">
            {t("admin.consoleSubtitle")}
          </p>
        </div>

        <nav aria-label="Admin sidebar navigation" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#F4F0FF] font-semibold text-[#6D28D9]"
                    : "text-[#4A4958] hover:bg-[#FAF9FE] hover:text-[#111018]"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.key ? t(item.key) : item.label}</span>
                </span>
                {item.href === "/admin/projects" && unpaidCount > 0 ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                    {unpaidCount}
                  </span>
                ) : null}
                {item.href === "/admin/notifications" && unreadNotificationsCount > 0 ? (
                  <span className="rounded-full bg-[#6D28D9] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    {unreadNotificationsCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#E6E4F0] pt-4">
        <Link
          href="/portal"
          className="block rounded-xl border border-[#E6E4F0] px-3 py-2 text-center text-xs font-semibold text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
        >
          {t("admin.customerPortalLink")}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/60 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("nav.signOut")}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F5FA] text-[#111018]">
      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-e border-[#E6E4F0] bg-white lg:block min-h-screen">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/40"
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
            />
            <aside
              role="dialog"
              aria-modal="true"
              aria-label={language === "fr" ? "Menu administrateur" : "Admin navigation menu"}
              className="relative z-10 h-full w-64 overflow-y-auto bg-white shadow-xl"
            >
              <div className="flex justify-end p-3">
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-[#4A4958] hover:bg-[#FAF9FE]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {sidebarContent}
            </aside>
          </div>
        ) : null}

        {/* Main Column */}
        <div className="flex-1 min-w-0">
          {/* Top Navigation Bar */}
          <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4F0] bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open admin menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[#E6E4F0] p-2 text-[#111018] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <form onSubmit={handleSearch} className="relative">
                <Search
                  className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#717082]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("admin.searchPlaceholder")}
                  className="w-48 rounded-full border border-[#D1CCE6] bg-[#FAF9FE] py-1.5 ps-8 pe-3 text-xs text-[#111018] focus:border-[#6D28D9] focus:outline-none sm:w-72"
                />
              </form>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/admin/projects?payment=unpaid"
                className="relative inline-flex items-center gap-1.5 rounded-full border border-[#E6E4F0] bg-[#FAF9FE] px-3 py-1.5 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
                title={
                  language === "fr"
                    ? "Devis impayés en attente de vérification"
                    : "Unpaid quotations awaiting verification"
                }
              >
                <Bell className="h-3.5 w-3.5 text-[#6D28D9]" aria-hidden="true" />
                <span>
                  {unpaidCount} {t("portal.statusUnpaid")}
                </span>
              </Link>

              <div className="hidden text-end sm:block">
                <p className="text-xs font-semibold text-[#111018]">{adminName}</p>
                <p className="text-[11px] text-[#4A4958]">{adminEmail}</p>
              </div>
            </div>
          </header>

          <main id="main-content" className="p-4 sm:p-6 lg:p-8">
            {statusWarning ? (
              <div
                role="status"
                className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{statusWarning}</p>
                </div>
              </div>
            ) : null}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
