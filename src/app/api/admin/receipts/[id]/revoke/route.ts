import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { type PaymentReceiptRecord } from "@/lib/payments/receipt-service";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import { isValidUuid, sanitizeApiErrorMessage, verifySameOriginRequest } from "@/lib/security/api-guards";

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

  const body = (await request.json().catch(() => ({}))) as { reason?: string };
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 400) : "";
  if (reason.length < 3) {
    return NextResponse.json(
      { ok: false, message: "Provide a revocation reason (at least 3 characters)." },
      { status: 400 }
    );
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
  if (receipt.receipt_status === "revoked") {
    return NextResponse.json(
      { ok: false, message: "This receipt is already revoked." },
      { status: 409 }
    );
  }

  const nowIso = new Date().toISOString();
  const { error: updErr } = await auth.supabase
    .from("payment_receipts")
    .update({
      receipt_status: "revoked",
      revoked_reason: reason,
      revoked_at: nowIso,
      revoked_by: auth.profile.id,
    })
    .eq("id", receipt.id);

  if (updErr) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(updErr, "Unable to revoke receipt.") },
      { status: 400 }
    );
  }

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.profile.id,
    eventType: "payment_receipt_revoked",
    resourceType: "payment_receipts",
    resourceId: receipt.id,
    actionStatus: "completed",
    summary: `Admin revoked receipt ${receipt.receipt_number} (${receipt.verification_id}): ${reason}`,
  });

  return NextResponse.json({
    ok: true,
    receiptStatus: "revoked",
    message: `Receipt ${receipt.receipt_number} revoked. Public verification will now display REVOKED.`,
  });
}
