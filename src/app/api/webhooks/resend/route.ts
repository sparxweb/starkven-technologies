import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  mapResendWebhookEventToStatus,
  shouldApplyEmailWebhookStatus,
  verifyResendWebhookSignature,
} from "@/lib/email/resend-webhook";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET?.trim() || "";
  if (!webhookSecret) {
    return NextResponse.json(
      { ok: false, message: "RESEND_WEBHOOK_SECRET is not configured on the server." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const svixId = request.headers.get("svix-id");
  const svixTimestamp = request.headers.get("svix-timestamp");
  const svixSignature = request.headers.get("svix-signature");

  const valid = verifyResendWebhookSignature({
    rawBody,
    svixId,
    svixTimestamp,
    svixSignature,
    webhookSecret,
  });

  if (!valid) {
    return NextResponse.json({ ok: false, message: "Invalid webhook signature." }, { status: 401 });
  }

  let payload: {
    type?: string;
    created_at?: string;
    data?: {
      email_id?: string;
      id?: string;
      to?: string[];
      bounce?: { message?: string };
      error?: { message?: string };
    };
  };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, message: "Malformed JSON payload." }, { status: 400 });
  }

  const eventType = String(payload.type || "");
  const mappedStatus = mapResendWebhookEventToStatus(eventType);
  const messageId = payload.data?.email_id || payload.data?.id || null;

  if (!mappedStatus || !messageId) {
    return NextResponse.json({ ok: true, ignored: true, eventType });
  }

  const adminSupabase = createSupabaseAdminClient();
  if (!adminSupabase) {
    return NextResponse.json(
      { ok: false, message: "Service role client unavailable for webhook update." },
      { status: 503 }
    );
  }

  const nowIso = new Date().toISOString();

  // Deduplicate replay attacks via `email_webhook_events` when Migration 012 is applied
  if (svixId) {
    const { error: dedupErr } = await adminSupabase.from("email_webhook_events").insert({
      svix_event_id: svixId,
      provider: "resend",
      event_type: eventType,
      provider_message_id: messageId,
      payload_summary: {
        created_at: payload.created_at || nowIso,
        email_id: messageId,
      },
      processed_at: nowIso,
    });
    if (dedupErr) {
      if (dedupErr.code === "23505") {
        return NextResponse.json({ ok: true, duplicate: true, svixId });
      }
      if (!isMissingSchemaError(dedupErr)) {
        return NextResponse.json(
          { ok: false, message: sanitizeApiErrorMessage(dedupErr, "Unable to record webhook event.") },
          { status: 500 }
        );
      }
    }
  }

  // Fetch existing email log status to prevent out-of-order status downgrades
  const { data: existingLog, error: lookupErr } = await adminSupabase
    .from("email_delivery_logs")
    .select("id, status, delivered_at")
    .eq("provider_message_id", messageId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lookupErr && !isMissingSchemaError(lookupErr)) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(lookupErr, "Unable to inspect email log.") },
      { status: 500 }
    );
  }

  if (existingLog && !shouldApplyEmailWebhookStatus(existingLog.status, mappedStatus)) {
    return NextResponse.json({
      ok: true,
      ignored: true,
      reason: "MONOTONIC_STATUS_PRESERVED",
      currentStatus: existingLog.status,
      eventType,
    });
  }

  const updateFields: Record<string, unknown> = {
    status: mappedStatus,
    provider_event_status: eventType,
    updated_at: nowIso,
    last_event_payload: {
      type: eventType,
      created_at: payload.created_at || nowIso,
      email_id: messageId,
    },
  };

  if (mappedStatus === "delivered") {
    updateFields.delivered_at = existingLog?.delivered_at || nowIso;
    updateFields.error_message = null;
    updateFields.error_code = null;
  } else if (mappedStatus === "bounced" || mappedStatus === "failed") {
    updateFields.bounced_at = nowIso;
    const bounceReason =
      payload.data?.bounce?.message || payload.data?.error?.message || `Webhook reported ${eventType}`;
    updateFields.error_message = String(bounceReason).slice(0, 500);
    updateFields.error_code = mappedStatus.toUpperCase();
  }

  const { error: updateErr } = await adminSupabase
    .from("email_delivery_logs")
    .update(updateFields)
    .eq("provider_message_id", messageId);

  if (updateErr && isMissingSchemaError(updateErr)) {
    const legacyStatus =
      mappedStatus === "delivered"
        ? "sent"
        : mappedStatus === "bounced"
          ? "failed"
          : mappedStatus === "delivery_delayed"
            ? "sent"
            : mappedStatus;
    const { error: fallbackErr } = await adminSupabase
      .from("email_delivery_logs")
      .update({
        status: legacyStatus,
        error_message: (updateFields.error_message as string | null) ?? null,
      })
      .eq("provider_message_id", messageId);
    if (fallbackErr) {
      return NextResponse.json(
        { ok: false, message: sanitizeApiErrorMessage(fallbackErr, "Webhook log update failed.") },
        { status: 500 }
      );
    }
  } else if (updateErr) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(updateErr, "Webhook log update failed.") },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    messageId,
    status: mappedStatus,
    eventType,
  });
}
