import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth/admin";
import { resolveAdminLayoutRedirect } from "@/lib/auth/admin-guard";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const auth = await requireAdminContext();
  const redirectTarget = resolveAdminLayoutRedirect(auth);
  if (redirectTarget || !auth.ok) {
    redirect(redirectTarget ?? "/portal");
  }

  const [{ count: unpaidCount }, notifRes] = await Promise.all([
    auth.supabase
      .from("quotation_requests")
      .select("id", { count: "exact", head: true })
      .eq("payment_status", "unpaid")
      .neq("status", "cancelled"),
    auth.supabase
      .from("admin_notifications")
      .select("id", { count: "exact", head: true })
      .is("read_at", null),
  ]);

  const unreadNotificationsCount =
    notifRes.error && isMissingSchemaError(notifRes.error)
      ? 0
      : notifRes.count ?? 0;

  return (
    <AdminShell
      adminName={auth.profile.full_name || "STARKVEN Manager"}
      adminEmail={auth.profile.email || ""}
      unpaidCount={unpaidCount ?? 0}
      unreadNotificationsCount={unreadNotificationsCount}
    >
      {children}
    </AdminShell>
  );
}
