import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import {
  NotificationsClient,
  type NotificationItemView,
} from "@/components/portal/NotificationsClient";

export const metadata: Metadata = {
  title: "Notifications",
  robots: { index: false, follow: false },
};

export default async function PortalNotificationsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("customer_notifications")
    .select("*")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const notifications = (isMissingSchemaError(error) ? [] : data ?? []) as NotificationItemView[];

  return (
    <NotificationsClient
      apiEndpoint="/api/portal/notifications"
      initialNotifications={notifications}
    />
  );
}
