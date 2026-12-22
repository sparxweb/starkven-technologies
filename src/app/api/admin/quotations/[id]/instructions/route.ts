import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  getConfiguredGooglePaymentFormUrl,
  sanitizeGoogleFormBaseUrl,
} from "@/lib/payments/google-form";
import { createCustomerNotification } from "@/lib/notifications/service";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import {
  isValidUuid,
  sanitizeApiErrorMessage,
  verifySameOriginRequest,
} from "@/lib/security/api-guards";

function isCheckConstraintError(
  error: { code?: string | null; message?: string | null } | null | undefined
): boolean {
  if (!error) return false;
  const code = (error.code ?? "").toUpperCase();
  const msg = (error.message ?? "").toLowerCase();
  return code === "23514" || msg.includes("violates check constraint");
}

export const runtime = "nodejs";

/**
 * Records that the administrator manually sent the STARKVEN Google Form payment request
 * to the customer. Does NOT dispatch automated Resend emails or fabricate delivery claims.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { ok: false, message: "Invalid quotation identifier." },
      { status: 400 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    googleFormUrl?: string;
    personalNote?: string;
    agreedInitialPaymentInr?: number | null;
  };

  const { data: quoteRow, error: quoteErr } = await auth.supabase
    .from("quotation_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (quoteErr) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(quoteErr, "Unable to load quotation.") },
      { status: 500 }
    );
  }
  if (!quoteRow) {
    return NextResponse.json(
      { ok: false, message: "Quotation record not found." },
      { status: 404 }
    );
  }

  if (quoteRow.status === "cancelled" || quoteRow.payment_status === "cancelled") {
    return NextResponse.json(
      { ok: false, message: "Cancelled quotations cannot be marked as payment form sent." },
      { status: 409 }
    );
  }
  if (quoteRow.status === "REJECTED" || quoteRow.customer_decision === "rejected") {
    return NextResponse.json(
      { ok: false, message: "Declined quotations cannot be marked as payment form sent." },
      { status: 409 }
    );
  }

  const rawFormInput = typeof body.googleFormUrl === "string" ? body.googleFormUrl.trim() : "";
  const googleFormUrl = rawFormInput
    ? sanitizeGoogleFormBaseUrl(rawFormInput)
    : getConfiguredGooglePaymentFormUrl(quoteRow.google_form_url as string | null);

  if (!googleFormUrl) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Enter a valid HTTPS Google Form URL (https://docs.google.com/forms/... or https://forms.gle/...).",
      },
      { status: 400 }
    );
  }

  const personalNote =
    typeof body.personalNote === "string" ? body.personalNote.trim().slice(0, 1000) : "";

  const totalDueInr = Number(quoteRow.first_month_total_inr ?? 0);
  const agreedInitialInr =
    typeof body.agreedInitialPaymentInr === "number" &&
    Number.isFinite(body.agreedInitialPaymentInr) &&
    body.agreedInitialPaymentInr > 0
      ? Math.round(body.agreedInitialPaymentInr)
      : Number(quoteRow.agreed_initial_payment_inr ?? totalDueInr);

  const nowIso = new Date().toISOString();
  const nextInstructionsJson = {
    method: "Manual Google Form + Bank/UPI Verification",
    google_form_url: googleFormUrl,
    instructions: personalNote,
    agreed_initial_payment_inr: agreedInitialInr,
    sent_at: nowIso,
    manual_sent_at: nowIso,
    sent_by: auth.profile.id,
  };

  let saveErr: { code?: string | null; message?: string | null } | null = null;
  const fullUpd = await auth.supabase
    .from("quotation_requests")
    .update({
      google_form_url: googleFormUrl,
      agreed_initial_payment_inr: agreedInitialInr,
      manual_form_sent_at: nowIso,
      manual_form_note: personalNote || null,
      payment_instructions_json: nextInstructionsJson,
      payment_status: "instructions_sent",
      payment_instructions_sent_at: nowIso,
      updated_at: nowIso,
    })
    .eq("id", id);

  saveErr = fullUpd.error;

  if (saveErr && isMissingSchemaError(saveErr)) {
    const coreUpd = await auth.supabase
      .from("quotation_requests")
      .update({
        payment_instructions_json: nextInstructionsJson,
        payment_status: "instructions_sent",
        payment_instructions_sent_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", id);
    saveErr = coreUpd.error;
  }

  if (saveErr && isCheckConstraintError(saveErr)) {
    const legacyStatusUpd = await auth.supabase
      .from("quotation_requests")
      .update({
        payment_instructions_json: nextInstructionsJson,
        status: "payment_instructions_sent",
        payment_instructions_sent_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", id);
    saveErr = legacyStatusUpd.error;
  }

  if (saveErr) {
    return NextResponse.json(
      {
        ok: false,
        message: sanitizeApiErrorMessage(saveErr, "Unable to record manual Google Form dispatch."),
      },
      { status: 500 }
    );
  }

  await Promise.all([
    recordAdminAuditEvent({
      supabase: auth.supabase,
      actorId: auth.profile.id,
      eventType: "google_form_marked_manually_sent",
      resourceType: "quotation_requests",
      resourceId: id,
      actionStatus: "completed",
      summary: `Admin marked Google Form payment request as manually sent for ${quoteRow.quote_ref || id}.`,
      metadata: {
        googleFormUrl,
        manualFormSentAt: nowIso,
      },
    }),
    quoteRow.customer_id
      ? createCustomerNotification({
          customerId: quoteRow.customer_id,
          eventType: "payment_request_sent",
          title: `Payment verification form ready — ${quoteRow.quote_ref || id}`,
          body: "Your STARKVEN payment verification form link is available on your quotation page.",
          href: `/portal/requests/${id}`,
        })
      : Promise.resolve(),
  ]);

  return NextResponse.json({
    ok: true,
    manualFormSentAt: nowIso,
    googleFormUrl,
    message: `Recorded: payment form marked as manually sent on ${new Date(nowIso).toLocaleString("en-IN")}.`,
  });
}
