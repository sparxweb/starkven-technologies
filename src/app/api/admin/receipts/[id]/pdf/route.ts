import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildVerificationUrl } from "@/lib/payments/receipt-authenticity";
import { type PaymentReceiptRecord } from "@/lib/payments/receipt-service";
import { buildVerifiedPaymentReceiptPdfBuffer } from "@/lib/pdf/documents";
import { isValidUuid } from "@/lib/security/api-guards";

export const runtime = "nodejs";

export async function GET(
  request: Request,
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
  let pdfBytes: Uint8Array | null = null;

  if (receipt.pdf_storage_path) {
    const storageClient = createSupabaseAdminClient() ?? auth.supabase;
    const dl = await storageClient.storage
      .from("payment-assets")
      .download(receipt.pdf_storage_path);
    if (dl.data) {
      pdfBytes = new Uint8Array(await dl.data.arrayBuffer());
    }
  }

  if (!pdfBytes) {
    pdfBytes = await buildVerifiedPaymentReceiptPdfBuffer({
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

  const isPreview = new URL(request.url).searchParams.get("preview") === "1";
  const safeFilename = `${receipt.receipt_number.replace(/[^A-Za-z0-9_-]/g, "")}.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${isPreview ? "inline" : "attachment"}; filename="${safeFilename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
