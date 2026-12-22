import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendVerifiedPaymentReceiptEmail } from "@/lib/email/quotations";
import { buildVerificationUrl } from "@/lib/payments/receipt-authenticity";
import { type PaymentReceiptRecord } from "@/lib/payments/receipt-service";
import { buildVerifiedPaymentReceiptPdfBuffer } from "@/lib/pdf/documents";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import { isValidUuid, verifySameOriginRequest } from "@/lib/security/api-guards";

export const runtime = "nodejs";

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
    return NextResponse.json({ ok: false, message: "Invalid receipt identifier." }, { status: 400 });
  }

  const { data: row, error } = await auth.supabase
    .from("payment_receipts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !row) {
    return NextResponse.json({ ok: false, message: "Payment receipt not found." }, { status: 404 });
  }

  const receipt = row as PaymentReceiptRecord;
  if (receipt.receipt_status !== "verified") {
    return NextResponse.json(
      { ok: false, message: "Revoked receipts cannot be emailed to customers." },
      { status: 409 }
    );
  }
  if (!receipt.customer_email) {
    return NextResponse.json(
      { ok: false, message: "Customer email address is missing on this receipt." },
      { status: 400 }
    );
  }

  let pdfBuffer: Uint8Array | null = null;
  if (receipt.pdf_storage_path) {
    const storageClient = createSupabaseAdminClient() ?? auth.supabase;
    const dl = await storageClient.storage
      .from("payment-assets")
      .download(receipt.pdf_storage_path);
    if (dl.data) {
      pdfBuffer = new Uint8Array(await dl.data.arrayBuffer());
    }
  }
  if (!pdfBuffer) {
    pdfBuffer = await buildVerifiedPaymentReceiptPdfBuffer({
      receiptNumber: receipt.receipt_number,
      verificationId: receipt.verification_id,
      verificationUrl: buildVerificationUrl(receipt.verification_id),
      quoteRef: receipt.quote_ref,
      packageName: receipt.package_name,
      generatedAtIso: receipt.generated_at || receipt.created_at,
      customerName: receipt.customer_name,
      businessName: receipt.business_name,
      customerEmail: receipt.customer_email,
      amountReceivedInr: receipt.amount_received_inr,
      paymentDate: receipt.payment_date,
      paymentMethod: receipt.payment_method,
      paymentReference: receipt.payment_reference,
      payerName: receipt.payer_name,
    });
  }

  const emailOutcome = await sendVerifiedPaymentReceiptEmail({
    supabase: auth.supabase,
    quotationId: receipt.quotation_id,
    customerName: receipt.customer_name,
    customerEmail: receipt.customer_email,
    quoteRef: receipt.quote_ref,
    receiptNumber: receipt.receipt_number,
    verificationId: receipt.verification_id,
    verificationUrl: buildVerificationUrl(receipt.verification_id),
    amountReceivedInr: receipt.amount_received_inr,
    paymentDate: receipt.payment_date,
    pdfBuffer,
  });

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.profile.id,
    eventType: "verified_payment_receipt_emailed",
    resourceType: "payment_receipts",
    resourceId: receipt.id,
    actionStatus: emailOutcome.status === "sent" ? "completed" : "failed",
    summary: `Admin dispatched verified receipt ${receipt.receipt_number} to ${receipt.customer_email}: ${emailOutcome.status}`,
  });

  return NextResponse.json({
    ok: emailOutcome.status === "sent",
    emailStatus: emailOutcome.status,
    emailError: emailOutcome.error ?? null,
    message:
      emailOutcome.status === "sent"
        ? `Verified payment receipt accepted by email provider for ${receipt.customer_email}.`
        : `Email provider rejected or skipped delivery (${emailOutcome.error || emailOutcome.status}).`,
  });
}
