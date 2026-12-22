import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";
import { getServerTranslator } from "@/lib/i18n/server";
import {
  NotificationsClient,
  type NotificationItemView,
} from "@/components/portal/NotificationsClient";

export const metadata: Metadata = {
  title: "Admin Notifications",
  robots: { index: false, follow: false },
};

export default async function AdminNotificationsPage() {
  const { lang } = await getServerTranslator();
  const isFr = lang === "fr";
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("admin_notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(60);

  const migrationRequired = isMissingSchemaError(error);
  const queryError = error && !migrationRequired ? error : null;
  const notifications = (migrationRequired || queryError ? [] : data ?? []) as NotificationItemView[];

  return (
    <div className="space-y-6">
      {migrationRequired ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950">
          Apply <code className="font-mono">supabase/migrations/010_master_completion_operations_and_i18n.sql</code> in Supabase SQL Editor to enable persistent admin notifications.
        </div>
      ) : queryError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {isFr
                ? "Impossible de charger les notifications depuis Supabase."
                : "Unable to load admin notifications from Supabase."}
            </p>
            <p className="mt-0.5 text-[11px]">
              {sanitizeApiErrorMessage(queryError, "Verify table permissions and migrations.")}
            </p>
          </div>
        </div>
      ) : null}
      <NotificationsClient
        apiEndpoint="/api/admin/notifications"
        initialNotifications={notifications}
      />
    </div>
  );
}
