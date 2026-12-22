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

  const [unpaidRes, notifRes] = await Promise.all([
    auth.supabase
      .from("quotation_requests")
      .select("id", { count: "exact", head: true })
      .in("payment_status", [
        "unpaid",
        "instructions_not_sent",
        "instructions_sent",
        "awaiting_admin_verification",
        "payment_reported",
        "partially_paid",
        "payment_rejected",
      ])
      .neq("status", "cancelled"),
    auth.supabase
      .from("admin_notifications")
      .select("id", { count: "exact", head: true })
      .is("read_at", null),
  ]);

  const unpaidCount = unpaidRes.error ? 0 : unpaidRes.count ?? 0;
  const unreadNotificationsCount =
    notifRes.error && isMissingSchemaError(notifRes.error)
      ? 0
      : notifRes.error
        ? 0
        : notifRes.count ?? 0;

  let statusWarning: string | null = null;
  if (unpaidRes.error) {
    statusWarning =
      "Database access issue while loading admin counters. Verify Supabase table grants and migrations (010, 011, 012) in Settings.";
  } else if (notifRes.error && isMissingSchemaError(notifRes.error)) {
    statusWarning =
      "Some database migrations (010 / 011 / 012) are not yet applied in Supabase. Core admin routes remain available; review Settings & Database Status.";
  } else if (notifRes.error) {
    statusWarning =
      "Unable to load unread notification counter from Supabase. Check database permissions in Settings.";
  }

  return (
    <AdminShell
      adminName={auth.profile.full_name || "STARKVEN Manager"}
      adminEmail={auth.profile.email || ""}
      unpaidCount={unpaidCount}
      unreadNotificationsCount={unreadNotificationsCount}
      statusWarning={statusWarning}
    >
      {children}
    </AdminShell>
  );
}
