import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  lookupCustomerPreferredLanguage,
  sendPaidReceiptEmail,
} from "@/lib/email/quotations";
import { createAdminNotification } from "@/lib/notifications/service";
import { isValidUuid, verifySameOriginRequest } from "@/lib/security/api-guards";

const RESEND_COOLDOWN_MS = 30_000;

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
      { ok: false, code: "INVALID_ID", message: "Invalid invoice identifier." },
      { status: 400 }
    );
  }

  const { data: invoice, error: invError } = await auth.supabase
    .from("invoices")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (invError || !invoice) {
    return NextResponse.json(
      { ok: false, code: "INVOICE_NOT_FOUND", message: "Invoice record not found." },
      { status: 404 }
    );
  }

  if (invoice.status !== "paid") {
    return NextResponse.json(
      {
        ok: false,
        code: "INVOICE_NOT_PAID",
        message: "Only verified paid invoices can have receipts resent.",
      },
      { status: 400 }
    );
  }

  // Verify customer relationship & recipient email server-side
  const snapshot = (invoice.client_snapshot_json ?? {}) as {
    contact?: { full_name?: string; email?: string };
  };
  let customerName = snapshot.contact?.full_name || "Customer";
  let customerEmail = snapshot.contact?.email || "";

  if (invoice.customer_id) {
    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", invoice.customer_id)
      .maybeSingle();
    if (profile?.email) {
      customerEmail = profile.email;
    }
    if (profile?.full_name) {
      customerName = profile.full_name;
    }
  }

  if (!customerEmail) {
    return NextResponse.json(
      {
        ok: false,
        code: "RECIPIENT_MISSING",
        message: "Customer email address is missing on this invoice.",
      },
      { status: 400 }
    );
  }

  // Duplicate-submission protection: reject rapid resends for the same quotation receipt
  const { data: recentLogs } = await auth.supabase
    .from("email_delivery_logs")
    .select("created_at, status")
    .eq("quotation_id", invoice.quotation_id)
    .eq("email_type", "paid_receipt_resend")
    .order("created_at", { ascending: false })
    .limit(1);

  const lastLog = recentLogs?.[0];
  if (lastLog?.created_at && lastLog.status === "sent") {
    const elapsedMs = Date.now() - new Date(lastLog.created_at).getTime();
    if (Number.isFinite(elapsedMs) && elapsedMs < RESEND_COOLDOWN_MS) {
      return NextResponse.json(
        {
          ok: false,
          code: "DUPLICATE_RESEND_COOLDOWN",
          message: "A copy of this receipt was just sent. Wait 30 seconds before sending again.",
        },
        { status: 429 }
      );
    }
  }

  const lang = await lookupCustomerPreferredLanguage(auth.supabase, invoice.customer_id);
  const outcome = await sendPaidReceiptEmail({
    supabase: auth.supabase,
    quotationId: invoice.quotation_id,
    invoiceId: invoice.id,
    billingId: invoice.billing_id,
    quoteRef: invoice.quote_ref,
    customerName,
    customerEmail,
    amountReceivedInr: Number(invoice.amount_received_inr || 0),
    recurringMonthlyInr: Number(invoice.recurring_monthly_inr || 0),
    paymentDate: String(invoice.payment_date || "").slice(0, 10),
    paymentMethod: invoice.payment_method || "Verified Manual Payment",
    paymentReference: invoice.payment_reference || "",
    isResendCopy: true,
    lang,
  });

  await createAdminNotification(
    {
      eventType: "receipt_resent",
      title: `Receipt Copy (${invoice.billing_id})`,
      body: `Delivery status: ${outcome.status} to ${customerEmail}`,
      entityType: "invoice",
      entityId: invoice.id,
      href: "/admin/invoices",
    },
    auth.supabase
  );

  return NextResponse.json({ ok: true, outcome });
}
