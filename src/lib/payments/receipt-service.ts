import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  buildReceiptVerificationPageUrl,
  computeReceiptHmac,
  generateReceiptNumber,
  generateSecretVerificationToken,
  generateVerificationId,
  hashVerificationToken,
} from "@/lib/payments/receipt-authenticity";
import { buildVerifiedPaymentReceiptPdfBuffer } from "@/lib/pdf/documents";

export interface PaymentReceiptRecord {
  id: string;
  payment_record_id: string;
  quotation_id: string;
  invoice_id: string | null;
  customer_id: string | null;
  receipt_number: string;
  verification_id: string;
  amount_received_inr: number;
  previously_verified_inr?: number;
  total_quotation_inr?: number;
  total_verified_to_date_inr?: number;
  outstanding_balance_inr?: number;
  payment_status_snapshot?: string | null;
  payment_date: string;
  payment_method: string;
  payment_reference: string | null;
  payer_name: string | null;
  quote_ref: string;
  package_name: string | null;
  customer_name: string;
  customer_email: string | null;
  business_name: string | null;
  pdf_storage_path: string | null;
  pdf_status: "pending" | "generated" | "failed";
  pdf_error: string | null;
  receipt_status: "verified" | "revoked";
  revoked_reason: string | null;
  revoked_at: string | null;
  version: number;
  verified_at: string;
  generated_at: string | null;
  created_at: string;
}

export async function generateAndStoreReceiptPdf(params: {
  supabase: SupabaseClient;
  receipt: PaymentReceiptRecord;
  secretVerificationToken?: string | null;
}): Promise<{ ok: boolean; storagePath: string | null; error: string | null }> {
  const { supabase, receipt } = params;
  const storageClient = createSupabaseAdminClient() ?? supabase;
  const storagePath = `receipts/${receipt.quotation_id}/${receipt.receipt_number}.pdf`;
  const nowIso = new Date().toISOString();

  try {
    const pdfBytes = await buildVerifiedPaymentReceiptPdfBuffer({
      receiptNumber: receipt.receipt_number,
      verificationId: receipt.verification_id,
      secretVerificationToken: params.secretVerificationToken ?? null,
      verificationUrl: buildReceiptVerificationPageUrl(receipt.receipt_number),
      quoteRef: receipt.quote_ref,
      packageName: receipt.package_name,
      generatedAtIso: nowIso,
      verifiedAtIso: receipt.verified_at,
      customerName: receipt.customer_name,
      businessName: receipt.business_name,
      customerEmail: receipt.customer_email,
      amountReceivedInr: receipt.amount_received_inr,
      previouslyVerifiedInr: receipt.previously_verified_inr ?? 0,
      totalQuotationInr: receipt.total_quotation_inr ?? receipt.amount_received_inr,
      totalVerifiedToDateInr: receipt.total_verified_to_date_inr ?? receipt.amount_received_inr,
      outstandingBalanceInr: receipt.outstanding_balance_inr ?? 0,
      paymentStatusLabel: receipt.payment_status_snapshot ?? undefined,
      paymentDate: receipt.payment_date,
      paymentMethod: receipt.payment_method,
      paymentReference: receipt.payment_reference,
      payerName: receipt.payer_name,
    });

    const uploadRes = await storageClient.storage
      .from("payment-assets")
      .upload(storagePath, Buffer.from(pdfBytes), {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadRes.error) {
      const msg = uploadRes.error.message || "Storage upload failed.";
      await supabase
        .from("payment_receipts")
        .update({ pdf_status: "failed", pdf_error: msg.slice(0, 240) })
        .eq("id", receipt.id);
      return { ok: false, storagePath: null, error: msg };
    }

    await supabase
      .from("payment_receipts")
      .update({
        pdf_storage_path: storagePath,
        pdf_status: "generated",
        pdf_error: null,
        generated_at: nowIso,
      })
      .eq("id", receipt.id);

    return { ok: true, storagePath, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "PDF generation failed.";
    await supabase
      .from("payment_receipts")
      .update({ pdf_status: "failed", pdf_error: msg.slice(0, 240) })
      .eq("id", receipt.id);
    return { ok: false, storagePath: null, error: msg };
  }
}

export async function issueVerifiedPaymentReceipt(params: {
  supabase: SupabaseClient;
  paymentRecordId: string;
  quotationId: string;
  invoiceId?: string | null;
  customerId?: string | null;
  quoteRef: string;
  packageName?: string | null;
  customerName: string;
  customerEmail?: string | null;
  businessName?: string | null;
  amountReceivedInr: number;
  previouslyVerifiedInr?: number;
  totalQuotationInr?: number;
  totalVerifiedToDateInr?: number;
  outstandingBalanceInr?: number;
  paymentStatusLabel?: string;
  paymentDate: string;
  paymentMethod: string;
  paymentReference?: string | null;
  payerName?: string | null;
  verifiedByAdminId: string;
}): Promise<{ receipt: PaymentReceiptRecord | null; error: string | null }> {
  const { supabase } = params;

  // Idempotent guard: return existing receipt if already issued for this payment_record_id
  const { data: existing } = await supabase
    .from("payment_receipts")
    .select("*")
    .eq("payment_record_id", params.paymentRecordId)
    .maybeSingle();

  if (existing) {
    return { receipt: existing as PaymentReceiptRecord, error: null };
  }

  const verificationId = generateVerificationId();
  const receiptNumber = generateReceiptNumber();
  const secretToken = generateSecretVerificationToken();
  const tokenHash = hashVerificationToken(secretToken);
  const hmacSignature = computeReceiptHmac({
    verificationId,
    receiptNumber,
    quotationId: params.quotationId,
    amountReceivedInr: params.amountReceivedInr,
    paymentDate: params.paymentDate,
  });

  const baseInsert = {
    payment_record_id: params.paymentRecordId,
    quotation_id: params.quotationId,
    invoice_id: params.invoiceId ?? null,
    customer_id: params.customerId ?? null,
    receipt_number: receiptNumber,
    verification_id: verificationId,
    hmac_signature: hmacSignature,
    amount_received_inr: Math.round(params.amountReceivedInr),
    payment_date: params.paymentDate,
    payment_method: params.paymentMethod,
    payment_reference: params.paymentReference ?? null,
    payer_name: params.payerName ?? null,
    quote_ref: params.quoteRef,
    package_name: params.packageName ?? null,
    customer_name: params.customerName,
    customer_email: params.customerEmail ?? null,
    business_name: params.businessName ?? null,
    pdf_status: "pending",
    receipt_status: "verified",
    verified_by: params.verifiedByAdminId,
    verified_at: new Date().toISOString(),
  };

  let { data: inserted, error: insertErr } = await supabase
    .from("payment_receipts")
    .insert({
      ...baseInsert,
      verification_token_hash: tokenHash,
      currency: "INR",
      previously_verified_inr: Math.max(0, Math.round(params.previouslyVerifiedInr ?? 0)),
      total_quotation_inr: Math.max(0, Math.round(params.totalQuotationInr ?? params.amountReceivedInr)),
      total_verified_to_date_inr: Math.max(
        Math.round(params.amountReceivedInr),
        Math.round(params.totalVerifiedToDateInr ?? params.amountReceivedInr)
      ),
      outstanding_balance_inr: Math.max(0, Math.round(params.outstandingBalanceInr ?? 0)),
      payment_status_snapshot: params.paymentStatusLabel ?? null,
    })
    .select("*")
    .single();

  // Pre-015 schema fallback
  if (insertErr && ((insertErr.code ?? "") === "PGRST204" || (insertErr.code ?? "") === "42703")) {
    const retry = await supabase
      .from("payment_receipts")
      .insert(baseInsert)
      .select("*")
      .single();
    inserted = retry.data;
    insertErr = retry.error;
  }

  if (insertErr || !inserted) {
    return {
      receipt: null,
      error: insertErr?.message || "Unable to create payment receipt record.",
    };
  }

  const receipt = inserted as PaymentReceiptRecord;
  const pdfResult = await generateAndStoreReceiptPdf({
    supabase,
    receipt,
    secretVerificationToken: secretToken,
  });

  return {
    receipt: {
      ...receipt,
      pdf_storage_path: pdfResult.storagePath,
      pdf_status: pdfResult.ok ? "generated" : "failed",
      pdf_error: pdfResult.error,
      generated_at: pdfResult.ok ? new Date().toISOString() : null,
    },
    error: pdfResult.ok ? null : pdfResult.error,
  };
}
