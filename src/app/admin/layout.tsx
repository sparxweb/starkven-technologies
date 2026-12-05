import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth/admin";
import { Container } from "@/components/ui/Container";

export const dynamic = "force-dynamic";

const ADMIN_NAV = [
  { label: "Quotations", href: "/admin/quotations" },
  { label: "Payments", href: "/admin/payments" },
  { label: "Invoices", href: "/admin/invoices" },
  { label: "Email Logs", href: "/admin/email-logs" },
] as const;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    if (auth.status === 401) {
      redirect("/login?next=/admin/quotations");
    }
    redirect("/portal");
  }

  return (
    <div className="min-h-[80vh] bg-[#FAF9FE] py-10">
      <Container size="wide">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-[#111018] px-6 py-4 text-white">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C4B5FD]">
              STARKVEN Manager Console
            </p>
            <p className="mt-0.5 text-sm font-semibold">
              {auth.profile.full_name || "Manager"} ·{" "}
              <span className="font-normal text-white/75">{auth.profile.email}</span>
            </p>
          </div>
          <nav aria-label="Admin navigation" className="flex flex-wrap items-center gap-2">
            {ADMIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/portal"
              className="rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-semibold text-white/85 hover:text-white"
            >
              Client Portal
            </Link>
          </nav>
        </div>
        {children}
      </Container>
    </div>
  );
}
