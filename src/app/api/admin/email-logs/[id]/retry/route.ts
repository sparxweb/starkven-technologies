import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  lookupCustomerPreferredLanguage,
  sendCancellationEmail,
  sendPaidReceiptEmail,
  sendPaymentInstructionsEmail,
} from "@/lib/email/quotations";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const { id } = await context.params;

  const { data: logRow, error: logErr } = await auth.supabase
    .from("email_delivery_logs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (logErr || !logRow) {
    return NextResponse.json({ ok: false, message: "Email log not found." }, { status: 404 });
  }

  if (logRow.status === "sent") {
    return NextResponse.json(
      { ok: false, message: "This email was already delivered and does not need a retry." },
      { status: 409 }
    );
  }

  if (Number(logRow.retry_count || 0) >= 5) {
    return NextResponse.json(
      { ok: false, message: "Maximum retry limit (5) reached for this email log." },
      { status: 429 }
    );
  }

  if (!logRow.quotation_id) {
    return NextResponse.json(
      { ok: false, message: "No quotation linked to this email log." },
      { status: 400 }
    );
  }

  const { data: quote } = await auth.supabase
    .from("quotation_requests")
    .select("*")
    .eq("id", logRow.quotation_id)
    .maybeSingle();

  if (!quote) {
    return NextResponse.json({ ok: false, message: "Linked quotation not found." }, { status: 404 });
  }

  const contact = (quote.contact_json ?? {}) as { full_name?: string; email?: string };
  const customerName = contact.full_name || "Customer";
  const customerEmail = contact.email || logRow.recipient_email;
  const lang = await lookupCustomerPreferredLanguage(auth.supabase, quote.customer_id);

  let outcome;
  if (logRow.email_type === "paid_receipt" || logRow.email_type === "paid_receipt_resend") {
    const { data: inv } = await auth.supabase
      .from("invoices")
      .select("*")
      .eq("quotation_id", quote.id)
      .maybeSingle();

    if (!inv) {
      return NextResponse.json({ ok: false, message: "Paid invoice not found." }, { status: 404 });
    }
    outcome = await sendPaidReceiptEmail({
      supabase: auth.supabase,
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
      isResendCopy: logRow.email_type === "paid_receipt_resend",
      lang,
    });
  } else if (logRow.email_type === "quotation_cancelled") {
    outcome = await sendCancellationEmail({
      supabase: auth.supabase,
      quotationId: quote.id,
      quoteRef: quote.quote_ref,
      customerName,
      customerEmail,
      reason: quote.cancelled_reason || "Cancelled by STARKVEN manager",
      lang,
    });
  } else {
    const instr = (quote.payment_instructions_json ?? {}) as {
      method?: string;
      instructions?: string;
      amount_payable_inr?: number;
      deadline?: string | null;
    };
    outcome = await sendPaymentInstructionsEmail({
      supabase: auth.supabase,
      quotationId: quote.id,
      quoteRef: quote.quote_ref,
      customerName,
      customerEmail,
      amountPayableInr: instr.amount_payable_inr || quote.first_month_total_inr,
      method: instr.method || "Bank Transfer / UPI",
      instructions: instr.instructions || "Contact STARKVEN Technologies for payment instructions.",
      deadline: instr.deadline ?? null,
      lang,
    });
  }

  await auth.supabase
    .from("email_delivery_logs")
    .update({
      retry_count: Number(logRow.retry_count || 0) + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  return NextResponse.json({ ok: true, outcome });
}
