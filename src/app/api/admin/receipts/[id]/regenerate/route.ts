import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  generateAndStoreReceiptPdf,
  type PaymentReceiptRecord,
} from "@/lib/payments/receipt-service";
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
  const pdfResult = await generateAndStoreReceiptPdf({
    supabase: auth.supabase,
    receipt,
  });

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.profile.id,
    eventType: "payment_receipt_pdf_regenerated",
    resourceType: "payment_receipts",
    resourceId: receipt.id,
    actionStatus: pdfResult.ok ? "completed" : "failed",
    summary: `Admin regenerated PDF for receipt ${receipt.receipt_number} (${receipt.verification_id}): ${pdfResult.ok ? "generated" : "failed"}`,
  });

  if (!pdfResult.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: pdfResult.error || "Unable to regenerate receipt PDF.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    receiptNumber: receipt.receipt_number,
    verificationId: receipt.verification_id,
    pdfStoragePath: pdfResult.storagePath,
    message: "Receipt PDF regenerated cleanly using existing verification ID.",
  });
}
