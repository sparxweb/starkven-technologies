import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  lookupCustomerPreferredLanguage,
  sendPaidReceiptEmail,
  sendPaymentMoreInfoEmail,
  sendPaymentRejectedEmail,
  sendRefundRecordedEmail,
} from "@/lib/email/quotations";
import { createCustomerNotification } from "@/lib/notifications/service";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { maskPaymentReference } from "@/lib/payments/state-machine";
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
    return NextResponse.json({ ok: false, message: "Invalid quotation identifier." }, { status: 400 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    action?:
      | "reject_submission"
      | "record_refund"
      | "mark_pending_verification"
      | "reject_payment"
      | "request_more_info"
      | "approve_start_project"
      | "update_agreed_initial_payment";
    submissionId?: string;
    reason?: string;
    notes?: string;
    amountRefundedInr?: number;
    agreedInitialPaymentInr?: number;
    confirmApproveProject?: boolean;
    method?: string;
    reference?: string;
  };

  if (body.action === "update_agreed_initial_payment") {
    const agreed =
      typeof body.agreedInitialPaymentInr === "number" &&
      Number.isFinite(body.agreedInitialPaymentInr) &&
      body.agreedInitialPaymentInr > 0
        ? Math.round(body.agreedInitialPaymentInr)
        : 0;
    if (agreed <= 0) {
      return NextResponse.json(
        { ok: false, message: "Enter a valid positive agreed initial payment amount (INR)." },
        { status: 400 }
      );
    }
    const { error: agreedErr } = await auth.supabase
      .from("quotation_requests")
      .update({ agreed_initial_payment_inr: agreed, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (agreedErr && !isMissingSchemaError(agreedErr)) {
      return NextResponse.json(
        { ok: false, message: sanitizeApiErrorMessage(agreedErr, "Unable to update initial payment requirement.") },
        { status: 400 }
      );
    }
    await recordAdminAuditEvent({
      supabase: auth.supabase,
      actorId: auth.profile.id,
      eventType: "agreed_initial_payment_updated",
      resourceType: "quotation_requests",
      resourceId: id,
      actionStatus: "completed",
      summary: `Admin set agreed initial payment requirement to ₹${agreed.toLocaleString("en-IN")}.`,
    });
    return NextResponse.json({ ok: true, agreedInitialPaymentInr: agreed });
  }

  if (body.action === "approve_start_project") {
    if (body.confirmApproveProject !== true) {
      return NextResponse.json(
        { ok: false, message: "Explicit administrator confirmation is required to approve payment and start the project." },
        { status: 400 }
      );
    }
    const { data: quoteRow, error: qErr } = await auth.supabase
      .from("quotation_requests")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (qErr || !quoteRow) {
      return NextResponse.json({ ok: false, message: "Quotation record not found." }, { status: 404 });
    }
    const { data: payRows } = await auth.supabase
      .from("payment_records")
      .select("amount_received_inr, record_type, payment_date, payment_method, payment_reference")
      .eq("quotation_id", id)
      .order("created_at", { ascending: false });

    let verifiedPaidInr = 0;
    let latestPayment: Record<string, unknown> | null = null;
    for (const r of payRows ?? []) {
      const amt = Number(r.amount_received_inr ?? 0);
      if (r.record_type === "refund") {
        verifiedPaidInr -= amt;
      } else {
        verifiedPaidInr += amt;
        if (!latestPayment) latestPayment = r;
      }
    }
    verifiedPaidInr = Math.max(0, verifiedPaidInr);

    const agreedInitialPaymentInr = Number(quoteRow.agreed_initial_payment_inr ?? quoteRow.first_month_total_inr ?? 0);
    const requiredInitial = Math.max(1, agreedInitialPaymentInr);
    const overrideReason =
      typeof body.reason === "string" ? body.reason.trim().slice(0, 400) : "";

    if (verifiedPaidInr < requiredInitial && overrideReason.length < 5) {
      const remaining = requiredInitial - verifiedPaidInr;
      return NextResponse.json(
        {
          ok: false,
          code: "INSUFFICIENT_VERIFIED_PAYMENT",
          message: `Cannot start project yet: ₹${verifiedPaidInr.toLocaleString("en-IN")} verified out of agreed initial ₹${requiredInitial.toLocaleString("en-IN")} (remaining ₹${remaining.toLocaleString("en-IN")}). Provide an administrator override reason (min 5 chars) to approve early.`,
        },
        { status: 409 }
      );
    }

    const { data: projRpcData, error: projRpcErr } = await auth.supabase.rpc(
      "admin_create_project_from_quotation",
      { p_quotation_id: id }
    );
    if (projRpcErr && !isMissingSchemaError(projRpcErr)) {
      return NextResponse.json(
        { ok: false, message: sanitizeApiErrorMessage(projRpcErr, "Unable to activate project.") },
        { status: 400 }
      );
    }
    const projectId = (projRpcData as { project?: { id?: string } } | null)?.project?.id;
    const startDate = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();
    if (projectId) {
      const { error: activeUpdErr } = await auth.supabase
        .from("projects")
        .update({
          status: "active",
          start_date: startDate,
          approved_by: auth.profile.id,
          approved_at: nowIso,
          approved_amount_inr: verifiedPaidInr,
          approval_override_reason: overrideReason || null,
          updated_at: nowIso,
        })
        .eq("id", projectId);

      // Pre-015 fallback: projects_status_check permits 'in_progress'
      if (activeUpdErr) {
        await auth.supabase
          .from("projects")
          .update({
            status: "in_progress",
            start_date: startDate,
            updated_at: nowIso,
          })
          .eq("id", projectId);
      }
    }

    const { data: inv } = await auth.supabase
      .from("invoices")
      .select("*")
      .eq("quotation_id", id)
      .maybeSingle();

    const contact = (quoteRow.contact_json ?? {}) as { full_name?: string; email?: string };
    const projMeta = (quoteRow.project_json ?? {}) as { package_name?: string };
    const lang = await lookupCustomerPreferredLanguage(auth.supabase, quoteRow.customer_id);
    let emailOutcome = null;
    if (contact.email) {
      emailOutcome = await sendPaidReceiptEmail({
        supabase: auth.supabase,
        quotationId: id,
        invoiceId: inv?.id ?? null,
        billingId: inv?.billing_id ?? quoteRow.quote_ref ?? id.slice(0, 6).toUpperCase(),
        quoteRef: quoteRow.quote_ref || id,
        packageName: projMeta.package_name || null,
        customerName: contact.full_name || "Customer",
        customerEmail: contact.email,
        amountReceivedInr: verifiedPaidInr,
        recurringMonthlyInr: Number(quoteRow.recurring_monthly_total_inr ?? 0),
        paymentDate: String(latestPayment?.payment_date || startDate),
        paymentMethod: String(latestPayment?.payment_method || "Manual Verification"),
        paymentReference: String(latestPayment?.payment_reference || ""),
        lang,
      });
    }

    await recordAdminAuditEvent({
      supabase: auth.supabase,
      actorId: auth.profile.id,
      eventType: "project_approved_and_started",
      resourceType: "quotation_requests",
      resourceId: id,
      actionStatus: "completed",
      summary: `Admin approved payment (₹${verifiedPaidInr.toLocaleString("en-IN")}) and started project on ${startDate}.`,
      metadata: {
        projectId: projectId ?? null,
        startDate,
        verifiedPaidInr,
        approvalEmailStatus: emailOutcome?.status ?? "skipped",
      },
    });

    return NextResponse.json({
      ok: true,
      projectId: projectId ?? null,
      startDate,
      approvalEmailStatus: emailOutcome?.status ?? "skipped",
      message:
        emailOutcome?.status === "sent"
          ? "Payment approved, project started (in_progress), and project-start approval email sent to client."
          : "Payment approved and project started (in_progress). Email notification was not dispatched automatically.",
    });
  }

  if (
    body.action === "mark_pending_verification" ||
    body.action === "reject_payment" ||
    body.action === "request_more_info"
  ) {
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 1000) : "";

    if (
      (body.action === "reject_payment" || body.action === "request_more_info") &&
      reason.length < 3
    ) {
      return NextResponse.json(
        {
          ok: false,
          message:
            body.action === "reject_payment"
              ? "Provide a clear rejection reason (at least 3 characters)."
              : "Describe what additional payment information is needed (at least 3 characters).",
        },
        { status: 400 }
      );
    }

    const { data: quoteRow, error: qErr } = await auth.supabase
      .from("quotation_requests")
      .select("id, customer_id, quote_ref, status, payment_status, contact_json")
      .eq("id", id)
      .maybeSingle();

    if (qErr || !quoteRow) {
      return NextResponse.json({ ok: false, message: "Quotation record not found." }, { status: 404 });
    }
    if (
      quoteRow.payment_status === "paid" ||
      quoteRow.payment_status === "verified_paid" ||
      quoteRow.payment_status === "refunded" ||
      quoteRow.status === "cancelled"
    ) {
      return NextResponse.json(
        { ok: false, message: "Settled, refunded, or cancelled quotations cannot change verification status." },
        { status: 409 }
      );
    }

    const nextPaymentStatus =
      body.action === "mark_pending_verification"
        ? "awaiting_admin_verification"
        : body.action === "reject_payment"
          ? "payment_rejected"
          : body.action === "request_more_info"
            ? "info_required"
            : quoteRow.payment_status;

    if (nextPaymentStatus !== quoteRow.payment_status) {
      const { error: updErr } = await auth.supabase
        .from("quotation_requests")
        .update({ payment_status: nextPaymentStatus, updated_at: new Date().toISOString() })
        .eq("id", id);
      const isConstraintErr =
        updErr &&
        (updErr.code === "23514" || (updErr.message ?? "").toLowerCase().includes("violates check constraint"));
      if (updErr && !(body.action === "request_more_info" && isConstraintErr)) {
        return NextResponse.json(
          { ok: false, message: sanitizeApiErrorMessage(updErr, "Unable to update payment status.") },
          { status: 400 }
        );
      }
    }

    const contact = (quoteRow.contact_json ?? {}) as { full_name?: string; email?: string };
    let emailOutcome = null;
    const lang = await lookupCustomerPreferredLanguage(auth.supabase, quoteRow.customer_id);

    if (body.action === "reject_payment" && contact.email) {
      emailOutcome = await sendPaymentRejectedEmail({
        supabase: auth.supabase,
        quotationId: quoteRow.id,
        quoteRef: quoteRow.quote_ref,
        customerName: contact.full_name || "Customer",
        customerEmail: contact.email,
        reason,
        lang,
      });
    } else if (body.action === "request_more_info" && contact.email) {
      emailOutcome = await sendPaymentMoreInfoEmail({
        supabase: auth.supabase,
        quotationId: quoteRow.id,
        quoteRef: quoteRow.quote_ref,
        customerName: contact.full_name || "Customer",
        customerEmail: contact.email,
        requestNote: reason,
        lang,
      });
    }

    const historyNote =
      body.action === "mark_pending_verification"
        ? `Admin marked quotation as Pending Verification${notes ? `: ${notes}` : "."}`
        : body.action === "reject_payment"
          ? `Admin rejected reported payment: ${reason}`
          : `Admin requested more payment information: ${reason}`;

    await auth.supabase.from("quotation_status_history").insert({
      quotation_id: quoteRow.id,
      actor_id: auth.profile.id,
      actor_role: "admin",
      previous_status: quoteRow.status,
      new_status: quoteRow.status,
      is_internal: body.action === "mark_pending_verification",
      note: historyNote,
    });

    if (quoteRow.customer_id && body.action !== "mark_pending_verification") {
      await createCustomerNotification(
        {
          customerId: quoteRow.customer_id,
          eventType:
            body.action === "reject_payment" ? "payment_rejected" : "payment_more_info_requested",
          title:
            body.action === "reject_payment"
              ? `Payment verification not completed (${quoteRow.quote_ref})`
              : `Additional payment details requested (${quoteRow.quote_ref})`,
          body: reason,
          href: `/portal/requests/${quoteRow.id}`,
        },
        auth.supabase
      );
    }

    await recordAdminAuditEvent({
      supabase: auth.supabase,
      actorId: auth.profile.id,
      eventType:
        body.action === "mark_pending_verification"
          ? "payment_marked_pending"
          : body.action === "reject_payment"
            ? "payment_rejected"
            : "payment_more_info_requested",
      resourceType: "quotation_requests",
      resourceId: quoteRow.id,
      actionStatus: "completed",
      summary: `[${quoteRow.quote_ref}] ${historyNote}`,
    });

    return NextResponse.json({
      ok: true,
      action: body.action,
      paymentStatus: nextPaymentStatus,
      emailOutcome,
    });
  }

  if (body.action === "reject_submission") {
    const submissionId = typeof body.submissionId === "string" ? body.submissionId.trim() : "";
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";

    if (!isValidUuid(submissionId)) {
      return NextResponse.json({ ok: false, message: "Valid submission ID is required." }, { status: 400 });
    }
    if (reason.length < 3) {
      return NextResponse.json(
        { ok: false, message: "Provide a clear rejection reason (at least 3 characters)." },
        { status: 400 }
      );
    }

    const { data: rpcData, error: rpcErr } = await auth.supabase.rpc(
      "admin_reject_payment_submission",
      {
        p_submission_id: submissionId,
        p_reason: reason,
      }
    );

    if (rpcErr || !rpcData) {
      return NextResponse.json(
        {
          ok: false,
          message: isMissingSchemaError(rpcErr)
            ? "Rejecting submissions requires database migration 011."
            : sanitizeApiErrorMessage(rpcErr, "Unable to reject payment submission."),
        },
        { status: isMissingSchemaError(rpcErr) ? 503 : 400 }
      );
    }

    const quote = (rpcData as { quotation?: Record<string, unknown> }).quotation as
      | {
          id: string;
          customer_id?: string | null;
          quote_ref: string;
          contact_json?: { full_name?: string; email?: string };
        }
      | undefined;

    let emailOutcome = null;
    if (quote?.contact_json?.email) {
      const lang = await lookupCustomerPreferredLanguage(auth.supabase, quote.customer_id);
      emailOutcome = await sendPaymentRejectedEmail({
        supabase: auth.supabase,
        quotationId: quote.id,
        quoteRef: quote.quote_ref,
        customerName: quote.contact_json.full_name || "Customer",
        customerEmail: quote.contact_json.email,
        reason,
        lang,
      });
    }

    if (quote?.customer_id) {
      await createCustomerNotification(
        {
          customerId: quote.customer_id,
          eventType: "payment_rejected",
          title: `Payment reference needs review (${quote.quote_ref})`,
          body: reason,
          href: `/portal/requests/${quote.id}`,
        },
        auth.supabase
      );
    }

    await recordAdminAuditEvent({
      supabase: auth.supabase,
      actorId: auth.profile.id,
      eventType: "payment_submission_rejected",
      resourceType: "payment_submissions",
      resourceId: submissionId,
      actionStatus: "completed",
      summary: `Rejected customer payment submission for ${quote?.quote_ref || id}: ${reason}`,
    });

    return NextResponse.json({
      ok: true,
      action: "reject_submission",
      result: rpcData,
      emailOutcome,
    });
  }

  if (body.action === "record_refund") {
    const amountRefundedInr =
      typeof body.amountRefundedInr === "number" &&
      Number.isFinite(body.amountRefundedInr) &&
      body.amountRefundedInr > 0
        ? Math.round(body.amountRefundedInr)
        : 0;
    const method = typeof body.method === "string" ? body.method.trim().slice(0, 80) : "Manual Refund";
    const reference = typeof body.reference === "string" ? body.reference.trim().slice(0, 120) : "";
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";

    if (amountRefundedInr <= 0) {
      return NextResponse.json(
        { ok: false, message: "Enter a positive refund amount in INR." },
        { status: 400 }
      );
    }
    if (reason.length < 3) {
      return NextResponse.json(
        { ok: false, message: "Refund reason is required." },
        { status: 400 }
      );
    }

    const { data: rpcData, error: rpcErr } = await auth.supabase.rpc("admin_record_refund", {
      p_quotation_id: id,
      p_amount_refunded_inr: amountRefundedInr,
      p_method: method,
      p_reference: reference,
      p_reason: reason,
    });

    if (rpcErr || !rpcData) {
      return NextResponse.json(
        {
          ok: false,
          message: isMissingSchemaError(rpcErr)
            ? "Recording refunds requires database migration 011."
            : sanitizeApiErrorMessage(rpcErr, "Unable to record refund."),
        },
        { status: isMissingSchemaError(rpcErr) ? 503 : 400 }
      );
    }

    const quote = (rpcData as { quotation?: Record<string, unknown> }).quotation as
      | {
          id: string;
          customer_id?: string | null;
          quote_ref: string;
          contact_json?: { full_name?: string; email?: string };
        }
      | undefined;

    let emailOutcome = null;
    if (quote?.contact_json?.email) {
      const lang = await lookupCustomerPreferredLanguage(auth.supabase, quote.customer_id);
      emailOutcome = await sendRefundRecordedEmail({
        supabase: auth.supabase,
        quotationId: quote.id,
        quoteRef: quote.quote_ref,
        customerName: quote.contact_json.full_name || "Customer",
        customerEmail: quote.contact_json.email,
        refundAmountInr: amountRefundedInr,
        refundDate: new Date().toISOString().slice(0, 10),
        refundReason: reason,
        maskedReference: reference ? maskPaymentReference(reference) : null,
        lang,
      });
    }

    if (quote?.customer_id) {
      await createCustomerNotification(
        {
          customerId: quote.customer_id,
          eventType: "payment_refunded",
          title: `Refund recorded (${quote.quote_ref})`,
          body: `Refund of ₹${amountRefundedInr.toLocaleString("en-IN")} recorded (${reason}).`,
          href: `/portal/requests/${quote.id}`,
        },
        auth.supabase
      );
    }

    await recordAdminAuditEvent({
      supabase: auth.supabase,
      actorId: auth.profile.id,
      eventType: "payment_refund_recorded",
      resourceType: "quotation_requests",
      resourceId: id,
      actionStatus: "completed",
      summary: `Recorded ₹${amountRefundedInr.toLocaleString("en-IN")} refund (${maskPaymentReference(reference) || "no ref"}): ${reason}`,
    });

    return NextResponse.json({
      ok: true,
      action: "record_refund",
      result: rpcData,
      emailOutcome,
    });
  }

  return NextResponse.json(
    { ok: false, message: "Unsupported payment action." },
    { status: 400 }
  );
}
