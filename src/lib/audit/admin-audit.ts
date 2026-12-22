import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { maskPaymentReference } from "@/lib/payments/state-machine";

export type AdminAuditActionStatus = "attempted" | "accepted" | "completed" | "failed";

export interface AdminAuditEventInput {
  supabase?: SupabaseClient | null;
  idempotencyKey?: string | null;
  actorId?: string | null;
  actorRole?: string;
  eventType: string;
  resourceType: string;
  resourceId?: string | null;
  actionStatus: AdminAuditActionStatus;
  summary: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
}

const STRICT_SECRET_KEY_PATTERN =
  /(secret|password|token|api_?key|pin|otp|service_role)/i;
const ACCOUNT_MASK_KEY_PATTERN = /account_?number/i;

export function sanitizeAuditPayload(
  obj: Record<string, unknown> | null | undefined
): Record<string, unknown> | null {
  if (!obj) return null;
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (STRICT_SECRET_KEY_PATTERN.test(key)) {
      out[key] = val === null || val === undefined ? null : "[REDACTED]";
      continue;
    }
    if (ACCOUNT_MASK_KEY_PATTERN.test(key)) {
      if (typeof val === "string" && val.trim()) {
        out[key] = maskPaymentReference(val) || "[REDACTED]";
      } else {
        out[key] = val === null || val === undefined ? null : "[REDACTED]";
      }
      continue;
    }
    if (val && typeof val === "object" && !Array.isArray(val)) {
      out[key] = sanitizeAuditPayload(val as Record<string, unknown>);
    } else if (typeof val === "string" && val.length > 500) {
      out[key] = `${val.slice(0, 500)}…`;
    } else {
      out[key] = val;
    }
  }
  return out;
}

/**
 * Writes an immutable audit event to `admin_audit_logs` when Migration 012 is active.
 * Degrades cleanly if table does not exist yet without breaking primary operations.
 */
export async function recordAdminAuditEvent(input: AdminAuditEventInput): Promise<{
  logged: boolean;
  duplicate?: boolean;
  error?: string;
}> {
  const client = input.supabase ?? createSupabaseAdminClient();
  if (!client) {
    return { logged: false, error: "Database client unavailable." };
  }

  try {
    const { error } = await client.from("admin_audit_logs").insert({
      idempotency_key: input.idempotencyKey?.trim() || null,
      actor_id: input.actorId ?? null,
      actor_role: input.actorRole || "admin",
      event_type: input.eventType.trim(),
      resource_type: input.resourceType.trim(),
      resource_id: (input.resourceId ?? "").trim(),
      action_status: input.actionStatus,
      summary: input.summary.trim().slice(0, 600),
      before_json: sanitizeAuditPayload(input.before),
      after_json: sanitizeAuditPayload(input.after),
      metadata_json: sanitizeAuditPayload(input.metadata) ?? {},
    });

    if (error) {
      if (error.code === "23505") {
        return { logged: true, duplicate: true };
      }
      if (isMissingSchemaError(error)) {
        return { logged: false, error: "MIGRATION_012_REQUIRED" };
      }
      return { logged: false, error: error.message };
    }

    return { logged: true };
  } catch (err) {
    return {
      logged: false,
      error: err instanceof Error ? err.message : "Audit log write error",
    };
  }
}
