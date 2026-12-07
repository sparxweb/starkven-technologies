import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import {
  verifyRazorpayWebhookSignature,
  verifyStripeWebhookSignature,
} from "@/lib/payments/gateway";
import {
  lookupCustomerPreferredLanguage,
  sendPaidReceiptEmail,
} from "@/lib/email/quotations";
import {
  createAdminNotification,
  createCustomerNotification,
} from "@/lib/notifications/service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const adminSupabase = createSupabaseAdminClient();
  if (!adminSupabase) {
    return NextResponse.json(
      { ok: false, code: "BACKEND_NOT_CONFIGURED", message: "Service role backend unavailable." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const razorpaySig = request.headers.get("x-razorpay-signature");
  const stripeSig = request.headers.get("stripe-signature");

  let provider: "razorpay" | "stripe" | null = null;
  if (razorpaySig) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";
    if (!secret) {
      return NextResponse.json(
        { ok: false, code: "GATEWAY_NOT_CONFIGURED", message: "RAZORPAY_WEBHOOK_SECRET is not set." },
        { status: 503 }
      );
    }
    if (!verifyRazorpayWebhookSignature(rawBody, razorpaySig, secret)) {
      return NextResponse.json(
        { ok: false, code: "INVALID_SIGNATURE", message: "Invalid Razorpay webhook signature." },
        { status: 401 }
      );
    }
    provider = "razorpay";
  } else if (stripeSig) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || "";
    if (!secret) {
      return NextResponse.json(
        { ok: false, code: "GATEWAY_NOT_CONFIGURED", message: "STRIPE_WEBHOOK_SECRET is not set." },
        { status: 503 }
      );
    }
    if (!verifyStripeWebhookSignature(rawBody, stripeSig, secret)) {
      return NextResponse.json(
        { ok: false, code: "INVALID_SIGNATURE", message: "Invalid Stripe webhook signature." },
        { status: 401 }
      );
    }
    provider = "stripe";
  } else {
    return NextResponse.json(
      { ok: false, code: "SIGNATURE_REQUIRED", message: "Signed gateway webhook header is required." },
      { status: 401 }
    );
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "Malformed JSON payload." }, { status: 400 });
  }

  let providerEventId = "";
  let eventType = "";
  let quotationId = "";
  let amountInr = 0;
  let currency = "INR";
  let paymentReference = "";
  let isPaidSuccessEvent = false;

  if (provider === "razorpay") {
    eventType = String(parsed.event || "");
    const payloadObj = (parsed.payload ?? {}) as {
      payment?: {
        entity?: {
          id?: string;
          amount?: number;
          currency?: string;
          status?: string;
          notes?: Record<string, string>;
        };
      };
    };
    const paymentEntity = payloadObj.payment?.entity;
    providerEventId = String(
      request.headers.get("x-razorpay-event-id") || paymentEntity?.id || ""
    ).trim();
    quotationId = String(paymentEntity?.notes?.quotation_id || "").trim();
    amountInr = Math.round(Number(paymentEntity?.amount || 0) / 100);
    currency = String(paymentEntity?.currency || "INR").toUpperCase();
    paymentReference = String(paymentEntity?.id || "").trim();
    isPaidSuccessEvent =
      (eventType === "payment.captured" || eventType === "order.paid") &&
      (paymentEntity?.status === "captured" || eventType === "order.paid");
  } else {
    eventType = String(parsed.type || "");
    providerEventId = String(parsed.id || "").trim();
    const dataObj = ((parsed.data as { object?: Record<string, unknown> } | undefined)?.object ??
      {}) as {
      id?: string;
      payment_intent?: string;
      amount_total?: number;
      amount_received?: number;
      currency?: string;
      payment_status?: string;
      metadata?: Record<string, string>;
    };
    quotationId = String(dataObj.metadata?.quotation_id || "").trim();
    const paise = Number(dataObj.amount_total ?? dataObj.amount_received ?? 0);
    amountInr = Math.round(paise / 100);
    currency = String(dataObj.currency || "inr").toUpperCase();
    paymentReference = String(dataObj.payment_intent || dataObj.id || "").trim();
    isPaidSuccessEvent =
      eventType === "checkout.session.completed" && dataObj.payment_status === "paid";
  }

  if (!providerEventId) {
    return NextResponse.json(
      { ok: false, message: "Webhook event identifier missing." },
      { status: 400 }
    );
  }

  // Idempotency deduplication check if payment_gateway_events exists
  const { data: existingEvent } = await adminSupabase
    .from("payment_gateway_events")
    .select("id, status")
    .eq("provider_event_id", providerEventId)
    .maybeSingle();

  if (existingEvent) {
    return NextResponse.json({ ok: true, duplicate: true, eventId: providerEventId });
  }

  if (!isPaidSuccessEvent || !quotationId || currency !== "INR") {
    const { error: logErr } = await adminSupabase.from("payment_gateway_events").insert({
      provider,
      provider_event_id: providerEventId,
      quotation_id: quotationId || null,
      event_type: eventType,
      amount_inr: amountInr,
      currency,
      status: "ignored",
      payload_summary: { reason: "Non-capture or mismatched currency event" },
    });
    if (logErr && !isMissingSchemaError(logErr)) {
      console.error("[webhooks/payments ignored insert]", logErr.message);
    }
    return NextResponse.json({ ok: true, ignored: true });
  }

  const { data: quote } = await adminSupabase
    .from("quotation_requests")
    .select("id, customer_id, quote_ref, first_month_total_inr, payment_instructions_json, status")
    .eq("id", quotationId)
    .maybeSingle();

  if (!quote || quote.status === "cancelled") {
    await adminSupabase.from("payment_gateway_events").insert({
      provider,
      provider_event_id: providerEventId,
      quotation_id: quote?.id ?? null,
      customer_id: quote?.customer_id ?? null,
      event_type: eventType,
      amount_inr: amountInr,
      currency,
      status: "failed",
      payload_summary: { reason: "Quotation missing or cancelled" },
    });
    return NextResponse.json(
      { ok: false, message: "Target quotation not found or cancelled." },
      { status: 409 }
    );
  }

  const instructions = (quote.payment_instructions_json ?? {}) as { amount_payable_inr?: number };
  const expectedInr = Math.round(
    Number(instructions.amount_payable_inr ?? quote.first_month_total_inr ?? 0)
  );
  if (expectedInr > 0 && amountInr < expectedInr) {
    return NextResponse.json(
      { ok: false, message: "Captured amount is less than quotation payable amount." },
      { status: 400 }
    );
  }

  const paymentDate = new Date().toISOString().slice(0, 10);
  const paymentMethod = provider === "razorpay" ? "Razorpay Online (Verified)" : "Stripe Online (Verified)";

  const { data: rpcData, error: rpcError } = await adminSupabase.rpc(
    "admin_confirm_quotation_payment",
    {
      p_quotation_id: quote.id,
      p_amount_received_inr: amountInr,
      p_payment_date: paymentDate,
      p_payment_method: paymentMethod,
      p_payment_reference: paymentReference,
      p_notes: `Auto-verified via ${provider} signed webhook (${providerEventId}).`,
      p_idempotency_key: `${provider}:${providerEventId}`,
    }
  );

  if (rpcError || !rpcData) {
    return NextResponse.json(
      { ok: false, message: rpcError?.message || "Failed to confirm payment atomically." },
      { status: 500 }
    );
  }

  const { error: eventLogErr } = await adminSupabase.from("payment_gateway_events").insert({
    provider,
    provider_event_id: providerEventId,
    quotation_id: quote.id,
    customer_id: quote.customer_id ?? null,
    event_type: eventType,
    amount_inr: amountInr,
    currency,
    status: "verified",
    verified_at: new Date().toISOString(),
    payload_summary: { payment_reference: paymentReference },
  });
  if (eventLogErr && !isMissingSchemaError(eventLogErr)) {
    console.error("[webhooks/payments event log]", eventLogErr.message);
  }

  const resObj = rpcData as {
    duplicate?: boolean;
    invoice?: {
      id: string;
      billing_id: string;
      quote_ref: string;
      amount_received_inr: number;
      recurring_monthly_inr: number;
      payment_date: string;
      payment_method: string;
      payment_reference?: string;
      client_snapshot_json?: { contact?: { full_name?: string; email?: string } };
    };
  };

  if (!resObj.duplicate) {
    // Attempt automatic project creation (graceful if migration 010 is pending)
    await adminSupabase.rpc("admin_create_project_from_quotation", {
      p_quotation_id: quote.id,
    });

    const inv = resObj.invoice;
    const contact = inv?.client_snapshot_json?.contact;
    const lang = await lookupCustomerPreferredLanguage(adminSupabase, quote.customer_id);
    if (inv && contact?.email) {
      await sendPaidReceiptEmail({
        supabase: adminSupabase,
        quotationId: quote.id,
        invoiceId: inv.id,
        billingId: inv.billing_id,
        quoteRef: inv.quote_ref,
        customerName: contact.full_name || "Customer",
        customerEmail: contact.email,
        amountReceivedInr: inv.amount_received_inr,
        recurringMonthlyInr: inv.recurring_monthly_inr,
        paymentDate: inv.payment_date,
        paymentMethod: inv.payment_method,
        paymentReference: inv.payment_reference,
        lang,
      });
    }

    await Promise.all([
      createAdminNotification(
        {
          eventType: "payment_confirmed",
          title: `Gateway Payment Confirmed (${quote.quote_ref})`,
          body: `${paymentMethod} verified (${amountInr} INR). Invoice issued.`,
          entityType: "quotation",
          entityId: quote.id,
          href: `/admin/quotations/${quote.id}`,
        },
        adminSupabase
      ),
      quote.customer_id
        ? createCustomerNotification(
            {
              customerId: quote.customer_id,
              eventType: "payment_confirmed",
              title: `Payment confirmed for ${quote.quote_ref}`,
              body: `Official receipt ${inv?.billing_id || ""} is ready in your Invoices tab.`,
              href: inv?.id ? `/portal/invoices/${inv.id}` : "/portal/invoices",
            },
            adminSupabase
          )
        : Promise.resolve(),
    ]);
  }

  return NextResponse.json({
    ok: true,
    duplicate: Boolean(resObj.duplicate),
    eventId: providerEventId,
  });
}
