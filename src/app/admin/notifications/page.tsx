import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import {
  NotificationsClient,
  type NotificationItemView,
} from "@/components/portal/NotificationsClient";

export const metadata: Metadata = {
  title: "Admin Notifications",
  robots: { index: false, follow: false },
};

export default async function AdminNotificationsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("admin_notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(60);

  const migrationRequired = isMissingSchemaError(error);
  const notifications = (migrationRequired ? [] : data ?? []) as NotificationItemView[];

  return (
    <div className="space-y-6">
      {migrationRequired ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950">
          Apply <code className="font-mono">supabase/migrations/010_master_completion_operations_and_i18n.sql</code> in Supabase SQL Editor to enable persistent admin notifications.
        </div>
      ) : null}
      <NotificationsClient
        apiEndpoint="/api/admin/notifications"
        initialNotifications={notifications}
      />
    </div>
  );
}
