import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";

export async function createCustomerNotification(
  params: {
    customerId: string;
    title: string;
    body: string;
    eventType?: string;
    href?: string;
  },
  supabase?: SupabaseClient | null
): Promise<{ ok: boolean; error?: string }> {
  const primary = supabase ?? createSupabaseAdminClient();
  const fallbackClient = supabase ? createSupabaseAdminClient() : null;
  const candidates = [primary, fallbackClient].filter((c): c is SupabaseClient => Boolean(c));
  if (candidates.length === 0 || !params.customerId) {
    return { ok: false, error: "Client unavailable" };
  }

  for (const client of candidates) {
    try {
      const { error } = await client.from("customer_notifications").insert({
        customer_id: params.customerId,
        title: params.title.slice(0, 180),
        body: params.body.slice(0, 1000),
        event_type: params.eventType || "general",
        href: params.href || null,
      });
      if (!error) return { ok: true };
      if (error.code === "PGRST204" || error.code === "42703") {
        const legacy = await client.from("customer_notifications").insert({
          customer_id: params.customerId,
          title: params.title.slice(0, 180),
          body: params.body.slice(0, 1000),
        });
        if (!legacy.error) return { ok: true };
        if (legacy.error.code === "42501") continue;
        return { ok: false, error: legacy.error.code || "INSERT_FAILED" };
      }
      if (error.code === "42501") continue;
      return { ok: false, error: error.code || "INSERT_FAILED" };
    } catch {
      continue;
    }
  }
  return { ok: false, error: "INSERT_FAILED" };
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
): Promise<{ ok: boolean; duplicate?: boolean; error?: string }> {
  const client = supabase ?? createSupabaseAdminClient();
  if (!client) return { ok: false, error: "Client unavailable" };

  try {
    // Prevent rapid identical notification duplicates for the same entity within 5 minutes
    if (params.entityType && params.entityId) {
      const cutoffIso = new Date(Date.now() - 5 * 60_000).toISOString();
      const { data: recentDup } = await client
        .from("admin_notifications")
        .select("id")
        .eq("event_type", params.eventType.slice(0, 80))
        .eq("entity_type", params.entityType)
        .eq("entity_id", params.entityId)
        .gte("created_at", cutoffIso)
        .limit(1)
        .maybeSingle();

      if (recentDup) {
        return { ok: true, duplicate: true };
      }
    }

    const { error } = await client.from("admin_notifications").insert({
      event_type: params.eventType.slice(0, 80),
      title: params.title.slice(0, 180),
      body: params.body.slice(0, 1000),
      entity_type: params.entityType || null,
      entity_id: params.entityId || null,
      href: params.href || null,
    });
    if (error) {
      if (isMissingSchemaError(error)) {
        return { ok: false, error: "MIGRATION_010_REQUIRED" };
      }
      return { ok: false, error: error.code || "INSERT_FAILED" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "EXCEPTION" };
  }
}
