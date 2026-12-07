import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function createCustomerNotification(
  params: {
    customerId: string;
    title: string;
    body: string;
    eventType?: string;
    href?: string;
  },
  supabase?: SupabaseClient | null
): Promise<void> {
  const client = createSupabaseAdminClient() ?? supabase;
  if (!client || !params.customerId) return;

  try {
    const { error } = await client.from("customer_notifications").insert({
      customer_id: params.customerId,
      title: params.title.slice(0, 180),
      body: params.body.slice(0, 1000),
      event_type: params.eventType || "general",
      href: params.href || null,
    });
    if (error && (error.code === "PGRST204" || error.code === "42703")) {
      // Fallback for pre-010 customer_notifications schema without event_type/href
      await client.from("customer_notifications").insert({
        customer_id: params.customerId,
        title: params.title.slice(0, 180),
        body: params.body.slice(0, 1000),
      });
    }
  } catch {
    // Non-blocking notification insert
  }
}

export async function createAdminNotification(
  params: {
    eventType: string;
    title: string;
    body: string;
    entityType?: string;
    entityId?: string;
    href?: string;
  },
  supabase?: SupabaseClient | null
): Promise<void> {
  const client = createSupabaseAdminClient() ?? supabase;
  if (!client) return;

  try {
    await client.from("admin_notifications").insert({
      event_type: params.eventType.slice(0, 80),
      title: params.title.slice(0, 180),
      body: params.body.slice(0, 1000),
      entity_type: params.entityType || null,
      entity_id: params.entityId || null,
      href: params.href || null,
    });
  } catch {
    // Graceful no-op if migration 010 has not been executed yet
  }
}
