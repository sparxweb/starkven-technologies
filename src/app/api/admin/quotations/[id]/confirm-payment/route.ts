import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  lookupCustomerPreferredLanguage,
  sendPaidReceiptEmail,
} from "@/lib/email/quotations";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { FORBIDDEN_SENSITIVE_BANK_PATTERN, maskPaymentReference } from "@/lib/payments/state-machine";
import { issueVerifiedPaymentReceipt } from "@/lib/payments/receipt-service";
import {
  createAdminNotification,
  createCustomerNotification,
} from "@/lib/notifications/service";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import {
  isValidUuid,
  sanitizeApiErrorMessage,
  verifySameOriginRequest,
} from "@/lib/security/api-guards";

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
    amountReceivedInr?: number;
    currency?: string;
    paymentDate?: string;
    payerName?: string;
    paymentMethod?: string;
    paymentReference?: string;
    googleFormSubmissionRef?: string;
    notes?: string;
    submissionId?: string | null;
    idempotencyKey?: string;
    instructionVersion?: number | null;
    agreedInitialPaymentInr?: number | null;
    approveAndStartProject?: boolean;
    allowOverpayment?: boolean;
    verifiedConfirmed?: boolean;
  };

  const currency = typeof body.currency === "string" ? body.currency.trim().toUpperCase() : "INR";
  if (currency !== "INR") {
    return NextResponse.json(
      { ok: false, message: "Only INR verified settlements are supported for quotation receipts." },
      { status: 400 }
    );
  }

  if (body.verifiedConfirmed !== true) {
    return NextResponse.json(
      {
        ok: false,
        code: "CONFIRMATION_CHECK_REQUIRED",
        message:
          "You must confirm that funds have been independently verified as credited to the STARKVEN business account.",
      },
      { status: 400 }
    );
  }

  const amountReceivedInr =
    typeof body.amountReceivedInr === "number" &&
    Number.isFinite(body.amountReceivedInr) &&
    body.amountReceivedInr > 0
      ? Math.round(body.amountReceivedInr)
      : -1;
  const paymentDate =
    typeof body.paymentDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.paymentDate.trim())
      ? body.paymentDate.trim()
      : "";
  const payerName =
    typeof body.payerName === "string" ? body.payerName.trim().slice(0, 140) : "";
  const googleFormSubmissionRef =
    typeof body.googleFormSubmissionRef === "string"
      ? body.googleFormSubmissionRef.trim().slice(0, 160)
      : "";
  const paymentMethod =
    typeof body.paymentMethod === "string" ? body.paymentMethod.trim().slice(0, 120) : "";
  const paymentReference =
    typeof body.paymentReference === "string" ? body.paymentReference.trim().slice(0, 160) : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : "";
  const submissionId =
    typeof body.submissionId === "string" && body.submissionId.trim()
      ? body.submissionId.trim()
      : null;
  const idempotencyKey =
    typeof body.idempotencyKey === "string" ? body.idempotencyKey.trim().slice(0, 128) : null;

  if (amountReceivedInr <= 0) {
    return NextResponse.json(
      { ok: false, message: "Enter a valid positive verified amount received (INR)." },
      { status: 400 }
    );
  }
  if (!paymentDate) {
    return NextResponse.json(
      { ok: false, message: "Enter a valid payment date (YYYY-MM-DD)." },
      { status: 400 }
    );
  }
  if (paymentMethod.length < 2) {
    return NextResponse.json(
      { ok: false, message: "Enter the payment method used." },
      { status: 400 }
    );
  }
  if (FORBIDDEN_SENSITIVE_BANK_PATTERN.test(`${paymentReference} ${notes}`)) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Never store UPI PINs, OTPs, CVVs, or banking passwords in payment references or notes.",
      },
      { status: 400 }
    );
  }

  // Prevent duplicate verified reference collision across active payment records (excluding refund reversals & escaping LIKE)
  if (paymentReference.length >= 4) {
    const escapedRef = paymentReference.replace(/[%_\\]/g, (m) => `\\${m}`);
    const { data: existingRefRows } = await auth.supabase
      .from("payment_records")
      .select("id, quotation_id, idempotency_key, record_type")
      .ilike("payment_reference", escapedRef)
      .neq("record_type", "refund")
      .limit(5);

    const conflicting = (existingRefRows ?? []).find(
      (r) => !idempotencyKey || r.idempotency_key !== idempotencyKey
    );
    if (conflicting) {
      return NextResponse.json(
        {
          ok: false,
          code: "DUPLICATE_UTR_REFERENCE",
          message: `Transaction reference ${maskPaymentReference(paymentReference)} has already been recorded on a verified payment.`,
        },
        { status: 409 }
      );
    }
  }

  // Load quotation pre-confirmation balances for overpayment protection & cumulative receipt breakdown
  const { data: preQuote } = await auth.supabase
    .from("quotation_requests")
    .select("first_month_total_inr, total_verified_paid_inr")
    .eq("id", id)
    .maybeSingle();

  const totalQuotationInr = Math.max(0, Number(preQuote?.first_month_total_inr ?? 0));
  const previouslyVerifiedInr = Math.max(0, Number(preQuote?.total_verified_paid_inr ?? 0));
  const preOutstandingInr = Math.max(0, totalQuotationInr - previouslyVerifiedInr);

  if (totalQuotationInr > 0 && amountReceivedInr > preOutstandingInr && body.allowOverpayment !== true) {
    return NextResponse.json(
      {
        ok: false,
        code: "OVERPAYMENT_REQUIRES_OVERRIDE",
        message: `Amount ₹${amountReceivedInr.toLocaleString("en-IN")} exceeds the outstanding balance of ₹${preOutstandingInr.toLocaleString("en-IN")}. Confirm the overpayment/adjustment option if intentional.`,
      },
      { status: 409 }
    );
  }

  // Try v2 atomic RPC (Migration 011); fall back cleanly to v1 (Migration 007) if not yet migrated
  let rpcData: unknown = null;
  let rpcError: { code?: string; message?: string } | null = null;

  const v2Res = await auth.supabase.rpc("admin_confirm_quotation_payment_v2", {
    p_quotation_id: id,
    p_amount_received_inr: amountReceivedInr,
    p_payment_date: paymentDate,
    p_payment_method: paymentMethod,
    p_payment_reference: paymentReference,
    p_notes: notes,
    p_submission_id: submissionId,
    p_idempotency_key: idempotencyKey,
    p_instruction_version:
      typeof body.instructionVersion === "number" ? body.instructionVersion : null,
  });

  if (v2Res.error && isMissingSchemaError(v2Res.error)) {
    const v1Res = await auth.supabase.rpc("admin_confirm_quotation_payment", {
      p_quotation_id: id,
      p_amount_received_inr: amountReceivedInr,
      p_payment_date: paymentDate,
      p_payment_method: paymentMethod,
      p_payment_reference: paymentReference,
      p_notes: notes,
      p_idempotency_key: idempotencyKey,
    });
    rpcData = v1Res.data;
    rpcError = v1Res.error;
  } else {
    rpcData = v2Res.data;
    rpcError = v2Res.error;
  }

  if (rpcError || !rpcData) {
    const rawMsg = (rpcError?.message || "").toLowerCase();
    if (rawMsg.includes("gen_random_bytes")) {
      return NextResponse.json(
        {
          ok: false,
          code: "PGCRYPTO_SEARCH_PATH_MIGRATION_REQUIRED",
          message:
            "Database function generate_unique_billing_id() cannot resolve gen_random_bytes(integer) because pgcrypto is in the extensions schema. Apply supabase/migrations/016_pgcrypto_and_hashed_receipt_tokens.sql (and pending migrations 010–015) in Supabase SQL Editor and retry.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        message: sanitizeApiErrorMessage(
          rpcError,
          "Unable to confirm payment (ensure migrations 007/011/012/016 are applied)."
        ),
      },
      { status: 400 }
    );
  }

  const resObj = rpcData as {
    duplicate?: boolean;
    is_partial?: boolean;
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
    } | null;
    quotation?: Record<string, unknown>;
  };

  let emailOutcome = null;
  let createdProject: Record<string, unknown> | null = null;
  let issuedReceipt: Awaited<ReturnType<typeof issueVerifiedPaymentReceipt>>["receipt"] = null;
  let receiptError: string | null = null;
  const inv = resObj.invoice;
  const isPartial = Boolean(resObj.is_partial);
  const quoteObj = (resObj.quotation ?? {}) as {
    customer_id?: string | null;
    quote_ref?: string;
    contact_json?: { full_name?: string; email?: string };
    business_json?: { business_name?: string };
    project_json?: { package_name?: string };
  };
  const contact = inv?.client_snapshot_json?.contact ?? quoteObj.contact_json;

  if (!resObj.duplicate) {
    // Capture previous status + Google Form reconciliation metadata on the latest payment record (pre-013 tolerant)
    const { data: latestPayRow } = await auth.supabase
      .from("payment_records")
      .select("id")
      .eq("quotation_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (latestPayRow?.id) {
      await auth.supabase
        .from("payment_records")
        .update({
          payer_name: payerName || null,
          google_form_submission_ref: googleFormSubmissionRef || null,
          bank_verified_checked: true,
          new_payment_status: isPartial ? "partially_paid" : "paid",
        })
        .eq("id", latestPayRow.id)
        .then(() => null, () => null);

      const totalVerifiedToDateInr = previouslyVerifiedInr + amountReceivedInr;
      const outstandingBalanceInr = Math.max(0, totalQuotationInr - totalVerifiedToDateInr);
      const paymentStatusLabel = outstandingBalanceInr > 0 ? "PARTIALLY PAID" : "FULLY PAID";

      const receiptRes = await issueVerifiedPaymentReceipt({
        supabase: auth.supabase,
        paymentRecordId: latestPayRow.id,
        quotationId: id,
        invoiceId: inv?.id ?? null,
        customerId: quoteObj.customer_id ?? null,
        quoteRef: inv?.quote_ref || quoteObj.quote_ref || id,
        packageName: quoteObj.project_json?.package_name || null,
        customerName: contact?.full_name || "Customer",
        customerEmail: contact?.email || null,
        businessName: quoteObj.business_json?.business_name || null,
        amountReceivedInr,
        previouslyVerifiedInr,
        totalQuotationInr,
        totalVerifiedToDateInr,
        outstandingBalanceInr,
        paymentStatusLabel,
        paymentDate,
        paymentMethod,
        paymentReference,
        payerName: payerName || null,
        verifiedByAdminId: auth.profile.id,
      }).catch((e) => ({
        receipt: null,
        error: e instanceof Error ? e.message : "Receipt generation failed.",
      }));
      issuedReceipt = receiptRes.receipt;
      receiptError = receiptRes.error;
    }

    if (
      typeof body.agreedInitialPaymentInr === "number" &&
      Number.isFinite(body.agreedInitialPaymentInr) &&
      body.agreedInitialPaymentInr > 0
    ) {
      await auth.supabase
        .from("quotation_requests")
        .update({ agreed_initial_payment_inr: Math.round(body.agreedInitialPaymentInr) })
        .eq("id", id)
        .then(() => null, () => null);
    }

    const lang = await lookupCustomerPreferredLanguage(auth.supabase, quoteObj.customer_id);

    const shouldActivateProject = body.approveAndStartProject === true && !isPartial;
    if (shouldActivateProject && inv && contact?.email) {
      emailOutcome = await sendPaidReceiptEmail({
        supabase: auth.supabase,
        quotationId: id,
        invoiceId: inv.id,
        billingId: inv.billing_id,
        quoteRef: inv.quote_ref,
        packageName: quoteObj.project_json?.package_name || null,
        customerName: contact.full_name || "Customer",
        customerEmail: contact.email,
        amountReceivedInr: inv.amount_received_inr,
        recurringMonthlyInr: inv.recurring_monthly_inr,
        paymentDate: inv.payment_date,
        paymentMethod: inv.payment_method,
        paymentReference: inv.payment_reference,
        lang,
      });

      const { data: projRpcData, error: projRpcErr } = await auth.supabase.rpc(
        "admin_create_project_from_quotation",
        { p_quotation_id: id }
      );
      if (!projRpcErr && projRpcData) {
        createdProject = (projRpcData as { project?: Record<string, unknown> }).project ?? null;
        const projId = (createdProject as { id?: string } | null)?.id;
        if (projId) {
          await auth.supabase
            .from("projects")
            .update({
              status: "in_progress",
              start_date: new Date().toISOString().slice(0, 10),
              updated_at: new Date().toISOString(),
            })
            .eq("id", projId);
        }
      } else if (projRpcErr && !isMissingSchemaError(projRpcErr)) {
        console.error("[confirm-payment auto-create project]", projRpcErr.message);
      }
    }

    const refLabel = inv?.quote_ref || quoteObj.quote_ref || id;
    await Promise.all([
      recordAdminAuditEvent({
        supabase: auth.supabase,
        idempotencyKey: idempotencyKey ? `audit-confirm-${idempotencyKey}` : null,
        actorId: auth.profile.id,
        eventType: isPartial ? "partial_payment_confirmed" : "payment_confirmed",
        resourceType: "quotation_requests",
        resourceId: id,
        actionStatus: "completed",
        summary: `Admin verified ₹${amountReceivedInr.toLocaleString("en-IN")} via ${paymentMethod} (${maskPaymentReference(paymentReference)})${inv?.billing_id ? ` — Billing ID ${inv.billing_id}` : ""}`,
        metadata: {
          quotationRef: refLabel,
          isPartial,
          amountInr: amountReceivedInr,
          maskedReference: maskPaymentReference(paymentReference),
          billingId: inv?.billing_id ?? null,
        },
      }),
      createAdminNotification(
        {
          eventType: isPartial ? "partial_payment_verified" : "payment_confirmed",
          title: isPartial
            ? `Partial Payment Verified (${refLabel})`
            : `Payment Confirmed (${refLabel})`,
          body: isPartial
            ? `Verified partial credit of ₹${amountReceivedInr.toLocaleString("en-IN")}.`
            : `Billing ID ${inv?.billing_id || ""} issued for ₹${(inv?.amount_received_inr ?? amountReceivedInr).toLocaleString("en-IN")}.`,
          entityType: inv ? "invoice" : "quotation",
          entityId: inv?.id ?? id,
          href: `/admin/quotations/${id}`,
        },
        auth.supabase
      ),
      quoteObj.customer_id
        ? createCustomerNotification(
            {
              customerId: quoteObj.customer_id,
              eventType: isPartial ? "partial_payment_verified" : "payment_confirmed",
              title: isPartial
                ? `Partial payment verified (${refLabel})`
                : `Payment confirmed — Receipt ${inv?.billing_id || ""}`,
              body: isPartial
                ? `Your partial payment of ₹${amountReceivedInr.toLocaleString("en-IN")} was verified. Your full receipt unlocks once the remaining balance is received.`
                : `Your payment of ₹${(inv?.amount_received_inr ?? amountReceivedInr).toLocaleString("en-IN")} for ${refLabel} is confirmed and your official PDF receipt is available.`,
              href: !isPartial && inv ? `/portal/invoices/${inv.id}` : `/portal/requests/${id}`,
            },
            auth.supabase
          )
        : Promise.resolve(),
    ]);
  }

  return NextResponse.json({
    ok: true,
    duplicate: Boolean(resObj.duplicate),
    isPartial,
    invoice: inv,
    receipt: issuedReceipt,
    receiptError,
    quotation: resObj.quotation,
    project: createdProject,
    emailOutcome,
  });
}
