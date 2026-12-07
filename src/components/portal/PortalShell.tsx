"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CheckSquare,
  CreditCard,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  PlusCircle,
  Receipt,
  Settings,
  UserCircle,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

const PORTAL_NAV = [
  { key: "portal.overview" as const, href: "/portal", icon: LayoutDashboard },
  { key: "portal.requestProject" as const, href: "/portal/request-project", icon: PlusCircle },
  { key: "portal.projects" as const, href: "/portal/projects", icon: FolderKanban },
  { key: "portal.milestones" as const, href: "/portal/milestones", icon: CheckSquare },
  { key: "portal.myRequests" as const, href: "/portal/requests", icon: FileText },
  { key: "portal.payments" as const, href: "/portal/payments", icon: CreditCard },
  { key: "portal.invoices" as const, href: "/portal/invoices", icon: Receipt },
  { key: "portal.notifications" as const, href: "/portal/notifications", icon: Bell },
  { key: "portal.support" as const, href: "/portal/support", icon: LifeBuoy },
  { key: "portal.profile" as const, href: "/portal/profile", icon: UserCircle },
  { key: "portal.settings" as const, href: "/portal/settings", icon: Settings },
] as const;

interface PortalShellProps {
  userEmail: string;
  fullName?: string;
  children: ReactNode;
}

export function PortalShell({ userEmail, fullName, children }: PortalShellProps) {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const { t } = usePreferences();

  async function handleSignOut() {
    await signOut();
  }

  return (
    <div className="min-h-[75vh] bg-[#FAF9FE] py-10 sm:py-14">
      <Container size="wide">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white px-6 py-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
              {t("portal.workspaceEyebrow")}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#111018]">
              {fullName ? `${fullName} · ` : ""}
              <span className="font-normal text-[#4A4958]">{userEmail}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("nav.signOut")}</span>
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav
              aria-label={t("portal.clientPortalNavAria")}
              className="rounded-2xl border border-[#E6E4F0] bg-white p-3"
            >
              <ul className="space-y-1">
                {PORTAL_NAV.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/portal"
                      ? pathname === "/portal"
                      : pathname.startsWith(item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-[#F4F0FF] font-semibold text-[#6D28D9]"
                            : "text-[#4A4958] hover:bg-[#FAF9FE] hover:text-[#111018]"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t(item.key)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          <main className="lg:col-span-9">{children}</main>
        </div>
      </Container>
    </div>
  );
}
