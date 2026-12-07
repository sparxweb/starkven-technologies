import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth/admin";
import { resolveAdminLayoutRedirect } from "@/lib/auth/admin-guard";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const auth = await requireAdminContext();
  const redirectTarget = resolveAdminLayoutRedirect(auth);
  if (redirectTarget || !auth.ok) {
    redirect(redirectTarget ?? "/portal");
  }

  const { count: unpaidCount } = await auth.supabase
    .from("quotation_requests")
    .select("id", { count: "exact", head: true })
    .eq("payment_status", "unpaid")
    .neq("status", "cancelled");

  return (
    <AdminShell
      adminName={auth.profile.full_name || "STARKVEN Manager"}
      adminEmail={auth.profile.email || ""}
      unpaidCount={unpaidCount ?? 0}
    >
      {children}
    </AdminShell>
  );
}
