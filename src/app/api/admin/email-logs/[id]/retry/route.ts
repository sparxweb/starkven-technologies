import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  isValidUuid,
  sanitizeApiErrorMessage,
  verifySameOriginRequest,
} from "@/lib/security/api-guards";
import {
  extractEmailAddress,
  getMaxEmailRetries,
  isPermittedTestRecipient,
  validateResendSenderConfig,
} from "@/lib/email/config-validator";
import {
  lookupCustomerPreferredLanguage,
  sendCancellationEmail,
  sendGoogleFormPaymentRequestEmail,
  sendPaidReceiptEmail,
  sendPaymentInstructionsEmail,
  sendPaymentRejectedEmail,
  sendQuotationSubmissionEmails,
  sendRefundRecordedEmail,
} from "@/lib/email/quotations";
import { getConfiguredGooglePaymentFormUrl } from "@/lib/payments/google-form";
import { maskPaymentReference } from "@/lib/payments/state-machine";
import { calculateProjectEstimate, type RequirementSelectionInput } from "@/config/configurator";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";

const RETRYABLE_LOG_STATUSES = new Set([
  "failed",
  "bounced",
  "skipped_unconfigured",
  "delivery_delayed",
  "retry_pending",
]);

function computeBackoffSeconds(retryCount: number): number {
  if (retryCount <= 0) return 0;
  return Math.min(3600, 30 * Math.pow(2, retryCount - 1));
}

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
    return NextResponse.json({ ok: false, message: "Invalid email log identifier." }, { status: 400 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    confirmResend?: boolean;
  };

  const dbClient = auth.supabase;
  const { data: logRow, error: logErr } = await dbClient
    .from("email_delivery_logs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (logErr) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(logErr, "Unable to load email log.") },
      { status: 500 }
    );
  }
  if (!logRow) {
    return NextResponse.json({ ok: false, message: "Email log not found." }, { status: 404 });
  }

  const currentStatus = String(logRow.status || "").toLowerCase();
  if (currentStatus === "cancelled") {
    return NextResponse.json(
      { ok: false, message: "Cancelled email logs cannot be retried." },
      { status: 409 }
    );
  }

  if (
    (currentStatus === "sent" || currentStatus === "delivered") &&
    body.confirmResend !== true
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: "ALREADY_DELIVERED",
        message:
          currentStatus === "delivered"
            ? "This email was confirmed delivered by the provider and does not need a retry."
            : "This email was already accepted by the provider. Confirm resend explicitly to issue a duplicate copy.",
      },
      { status: 409 }
    );
  }

  if (
    !RETRYABLE_LOG_STATUSES.has(currentStatus) &&
    !(body.confirmResend === true && currentStatus === "sent")
  ) {
    return NextResponse.json(
      { ok: false, message: `Email status "${currentStatus}" is not retryable.` },
      { status: 409 }
    );
  }

  if (logRow.error_code === "INVALID_RECIPIENT") {
    return NextResponse.json(
      {
        ok: false,
        code: "PERMANENT_RECIPIENT_ERROR",
        message: "Permanent invalid recipient address. Fix the client email record rather than retrying this failed log.",
      },
      { status: 400 }
    );
  }

  const retryCount = Number(logRow.retry_count || 0);
  const maxRetries = getMaxEmailRetries();
  if (retryCount >= maxRetries) {
    return NextResponse.json(
      { ok: false, message: `Maximum retry limit (${maxRetries}) reached for this email log.` },
      { status: 429 }
    );
  }

  // Exponential backoff check
  const lastAttemptIso =
    (logRow.last_attempt_at as string | null) ||
    (logRow.updated_at as string | null) ||
    (logRow.created_at as string | null);
  const backoffSec = computeBackoffSeconds(retryCount);
  if (backoffSec > 0 && lastAttemptIso) {
    const elapsedSec = Math.floor((Date.now() - new Date(lastAttemptIso).getTime()) / 1000);
    if (elapsedSec < backoffSec) {
      const waitSec = backoffSec - Math.max(0, elapsedSec);
      return NextResponse.json(
        {
          ok: false,
          code: "BACKOFF_ACTIVE",
          retryAfterSeconds: waitSec,
          message: `Retry cooldown active (${waitSec}s remaining before next attempt).`,
        },
        { status: 429 }
      );
    }
  }

  // Pre-validate sender config & recipient before retrying
  const senderDiagnostics = validateResendSenderConfig();
  if (
    senderDiagnostics.statusCode === "disabled_mode" ||
    senderDiagnostics.statusCode === "missing_configuration" ||
    senderDiagnostics.statusCode === "webmail_domain_blocked"
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: senderDiagnostics.statusCode.toUpperCase(),
        message: senderDiagnostics.summary,
        senderDiagnostics,
      },
      { status: 503 }
    );
  }

  const recipientAddr = extractEmailAddress(logRow.recipient_email);
  if (!recipientAddr) {
    return NextResponse.json(
      { ok: false, message: "Stored recipient email address is invalid." },
      { status: 400 }
    );
  }

  if (
    senderDiagnostics.mode === "mode_a_testing" &&
    !isPermittedTestRecipient(recipientAddr, senderDiagnostics)
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: "TESTING_MODE_RECIPIENT_RESTRICTED",
        message: senderDiagnostics.summary,
        senderDiagnostics,
      },
      { status: 400 }
    );
  }

  if (!logRow.quotation_id) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "This log is not linked to a quotation (e.g. lead or system test email). Trigger a new message directly from the relevant workflow instead.",
      },
      { status: 400 }
    );
  }

  const { data: quote, error: quoteErr } = await dbClient
    .from("quotation_requests")
    .select("*, quotation_items(*)")
    .eq("id", logRow.quotation_id)
    .maybeSingle();

  if (quoteErr || !quote) {
    return NextResponse.json({ ok: false, message: "Linked quotation not found." }, { status: 404 });
  }

  // Optimistically bump retry_count / lock attempt before dispatching
  const nextRetryCount = retryCount + 1;
  const nowIso = new Date().toISOString();
  const prevHistory = Array.isArray(logRow.attempt_history_json)
    ? (logRow.attempt_history_json as Array<Record<string, unknown>>)
    : [];

  const lockRes = await dbClient
    .from("email_delivery_logs")
    .update({
      retry_count: nextRetryCount,
      last_attempt_at: nowIso,
      status: "retry_pending",
      updated_at: nowIso,
    })
    .eq("id", id)
    .eq("retry_count", retryCount)
    .select("id")
    .maybeSingle();

  if (lockRes.error && isMissingSchemaError(lockRes.error)) {
    await dbClient
      .from("email_delivery_logs")
      .update({ retry_count: nextRetryCount, updated_at: nowIso })
      .eq("id", id);
  } else if (!lockRes.error && !lockRes.data) {
    return NextResponse.json(
      { ok: false, message: "Concurrent retry already in progress for this email log." },
      { status: 409 }
    );
  }

  const contact = (quote.contact_json ?? {}) as {
    full_name?: string;
    email?: string;
    phone?: string;
  };
  const business = (quote.business_json ?? {}) as {
    business_name?: string;
    website_url?: string;
  };
  const project = (quote.project_json ?? {}) as {
    package_id?: string;
    package_name?: string;
    ad_budget_inr?: number;
    project_notes?: string;
  };
  const rawItems = Array.isArray(quote.quotation_items)
    ? (quote.quotation_items as Array<{
        service_id?: string;
        service_name: string;
        service_description?: string;
        billing_type?: string;
        quantity?: number;
        unit_price_inr?: number;
        line_total_inr?: number;
      }>)
    : [];
  const setupFeeInr =
    Number(quote.one_time_subtotal_inr || 0) + Number(quote.extras_one_time_inr || 0);
  const verifiedPaid = Number((quote as { total_verified_paid_inr?: number }).total_verified_paid_inr || 0);
  const remainingDue = Math.max(0, Number(quote.first_month_total_inr || 0) - verifiedPaid);
  const customerName = contact.full_name || "Customer";
  const customerEmail = contact.email || logRow.recipient_email;
  const lang = await lookupCustomerPreferredLanguage(dbClient, quote.customer_id);
  const retryIdemKey = `retry-${id}-a${nextRetryCount}`;

  let outcome;
  const emailType = String(logRow.email_type || "");

  if (emailType === "paid_receipt" || emailType === "paid_receipt_resend") {
    const { data: inv } = await dbClient
      .from("invoices")
      .select("*")
      .eq("quotation_id", quote.id)
      .maybeSingle();

    if (!inv) {
      return NextResponse.json({ ok: false, message: "Paid invoice not found." }, { status: 404 });
    }
    outcome = await sendPaidReceiptEmail({
      supabase: dbClient,
      quotationId: quote.id,
      invoiceId: inv.id,
      billingId: inv.billing_id,
      quoteRef: inv.quote_ref,
      customerName,
      customerEmail,
      amountReceivedInr: inv.amount_received_inr,
      recurringMonthlyInr: inv.recurring_monthly_inr,
      paymentDate: inv.payment_date,
      paymentMethod: inv.payment_method,
      paymentReference: inv.payment_reference,
      isResendCopy: true,
      lang,
    });
  } else if (emailType === "quotation_cancelled") {
    outcome = await sendCancellationEmail({
      supabase: dbClient,
      quotationId: quote.id,
      quoteRef: quote.quote_ref,
      customerName,
      customerEmail,
      reason: quote.cancelled_reason || "Cancelled by STARKVEN manager",
      lang,
    });
  } else if (emailType === "payment_rejected") {
    const { data: rejSub } = await dbClient
      .from("payment_submissions")
      .select("rejection_reason")
      .eq("quotation_id", quote.id)
      .eq("verification_status", "rejected")
      .order("reviewed_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    outcome = await sendPaymentRejectedEmail({
      supabase: dbClient,
      quotationId: quote.id,
      quoteRef: quote.quote_ref,
      customerName,
      customerEmail,
      reason: rejSub?.rejection_reason || "Reported payment reference could not be matched.",
      lang,
    });
  } else if (emailType === "payment_refunded") {
    const { data: refundRow } = await dbClient
      .from("payment_records")
      .select("amount_received_inr, payment_date, payment_reference, notes")
      .eq("quotation_id", quote.id)
      .eq("record_type", "refund")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!refundRow) {
      return NextResponse.json({ ok: false, message: "No refund record found to resend." }, { status: 404 });
    }
    outcome = await sendRefundRecordedEmail({
      supabase: dbClient,
      quotationId: quote.id,
      quoteRef: quote.quote_ref,
      customerName,
      customerEmail,
      refundAmountInr: Number(refundRow.amount_received_inr || 0),
      refundDate: refundRow.payment_date,
      refundReason: refundRow.notes || "Refund recorded",
      maskedReference: maskPaymentReference(refundRow.payment_reference),
      lang,
    });
  } else if (
    emailType === "client_quotation_acknowledgement" ||
    emailType === "manager_new_quotation"
  ) {
    const requirementItems: RequirementSelectionInput[] = rawItems
      .filter((it) => Boolean(it.service_id))
      .map((it) => ({
        key: String(it.service_id),
        quantity: Number(it.quantity || 1),
      }));
    const pkgId =
      project.package_id === "growth" || project.package_id === "gold"
        ? project.package_id
        : "launch";
    const estimate = calculateProjectEstimate({
      packageId: pkgId,
      adBudgetInr: Number(project.ad_budget_inr || 0),
      requirementItems,
    });
    const res = await sendQuotationSubmissionEmails(
      {
        quotationId: quote.id,
        customerId: quote.customer_id ?? undefined,
        quoteRef: quote.quote_ref,
        submittedAtIso: quote.created_at,
        fullName: customerName,
        email: customerEmail,
        businessName: business.business_name || "",
        phone: contact.phone || "",
        websiteUrl: business.website_url || "",
        notes: project.project_notes || "",
        estimate,
        savedItems: rawItems.map((i) => ({
          service_name: i.service_name,
          service_description: i.service_description || "",
          billing_type: i.billing_type || "one_time",
          quantity: Number(i.quantity || 1),
          unit_price_inr: Number(i.unit_price_inr || 0),
          line_total_inr: Number(i.line_total_inr || 0),
        })),
        lang,
      },
      dbClient
    );
    outcome = emailType === "manager_new_quotation" ? res.manager : res.client;
  } else if (emailType === "google_form_payment_request") {
    const formUrl =
      (quote.google_form_url as string | null) ||
      getConfiguredGooglePaymentFormUrl() ||
      "";
    if (!formUrl) {
      return NextResponse.json(
        { ok: false, message: "Google Form URL is not configured on this quotation." },
        { status: 400 }
      );
    }
    const instr = (quote.payment_instructions_json ?? {}) as {
      instructions?: string;
      qr_image_url?: string | null;
      agreed_initial_payment_inr?: number;
    };
    outcome = await sendGoogleFormPaymentRequestEmail({
      supabase: dbClient,
      quotationId: quote.id,
      quoteRef: quote.quote_ref,
      customerName,
      customerEmail,
      packageName: project.package_name || null,
      amountDueInr: Number(
        quote.agreed_initial_payment_inr ||
          instr.agreed_initial_payment_inr ||
          quote.first_month_total_inr ||
          0
      ),
      googleFormUrl: formUrl,
      qrImageUrl: (quote.payment_qr_image_url as string | null) || instr.qr_image_url || null,
      instructions: instr.instructions || null,
      lang,
    });
  } else if (emailType === "payment_instructions") {
    const instr = (quote.payment_instructions_json ?? {}) as {
      method?: string;
      instructions?: string;
      amount_payable_inr?: number;
      deadline?: string | null;
      details?: Record<string, string | null>;
    };
    const authoritativeAmount =
      remainingDue > 0 ? remainingDue : Number(instr.amount_payable_inr || quote.first_month_total_inr || 0);

    outcome = await sendPaymentInstructionsEmail({
      supabase: dbClient,
      quotationId: quote.id,
      quoteRef: quote.quote_ref,
      customerName,
      customerEmail,
      businessName: business.business_name || null,
      packageName: project.package_name,
      setupFeeInr,
      selectedServices: rawItems,
      amountPayableInr: authoritativeAmount,
      recurringMonthlyInr: Number(quote.ongoing_monthly_total_inr || 0),
      method: instr.method || "Manual Payment",
      instructions: instr.instructions || "Contact STARKVEN Technologies for payment instructions.",
      deadline: instr.deadline ?? null,
      details: instr.details ?? null,
      qrAttachment: null,
      qrLabel: null,
      lang,
    });
  } else {
    return NextResponse.json(
      { ok: false, message: `Unsupported email type "${emailType}" for automatic retry.` },
      { status: 400 }
    );
  }

  // Record updated attempt history on the original log row while preserving prior error metadata
  const attemptEntry = {
    attempt: nextRetryCount + 1,
    at: nowIso,
    status: outcome.status,
    errorCode: outcome.errorCode ?? null,
    error: outcome.error ?? null,
    newLogId: outcome.loggedId ?? null,
  };
  const updatedStatus = outcome.status === "sent" ? "cancelled" : outcome.status;
  await dbClient
    .from("email_delivery_logs")
    .update({
      retry_count: nextRetryCount,
      status: outcome.status === "sent" ? "cancelled" : currentStatus,
      last_attempt_at: nowIso,
      superseded_by_log_id: outcome.loggedId ?? null,
      attempt_history_json: [...prevHistory, attemptEntry],
      updated_at: nowIso,
    })
    .eq("id", id);

  await recordAdminAuditEvent({
    supabase: dbClient,
    idempotencyKey: retryIdemKey,
    actorId: auth.profile.id,
    eventType: "email_log_retried",
    resourceType: "email_delivery_logs",
    resourceId: id,
    actionStatus: outcome.status === "sent" ? "completed" : "failed",
    summary: `Retried email (${emailType}) -> status: ${outcome.status}${updatedStatus === "cancelled" ? " (superseded)" : ""}`,
    metadata: {
      quotationId: quote.id,
      attempt: nextRetryCount,
      newLogId: outcome.loggedId ?? null,
      outcomeStatus: outcome.status,
    },
  });

  return NextResponse.json({
    ok: outcome.status === "sent",
    outcome,
    senderDiagnostics,
    retryCount: nextRetryCount,
    maxRetries,
  });
}
