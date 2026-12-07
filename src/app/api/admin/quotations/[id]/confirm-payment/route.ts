import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  lookupCustomerPreferredLanguage,
  sendPaidReceiptEmail,
} from "@/lib/email/quotations";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import {
  createAdminNotification,
  createCustomerNotification,
} from "@/lib/notifications/service";

export async function POST(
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
  const body = (await request.json().catch(() => ({}))) as {
    amountReceivedInr?: number;
    paymentDate?: string;
    paymentMethod?: string;
    paymentReference?: string;
    notes?: string;
    idempotencyKey?: string;
  };

  const amountReceivedInr =
    typeof body.amountReceivedInr === "number" &&
    Number.isFinite(body.amountReceivedInr) &&
    body.amountReceivedInr >= 0
      ? Math.round(body.amountReceivedInr)
      : -1;
  const paymentDate =
    typeof body.paymentDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.paymentDate.trim())
      ? body.paymentDate.trim()
      : "";
  const paymentMethod =
    typeof body.paymentMethod === "string" ? body.paymentMethod.trim().slice(0, 120) : "";
  const paymentReference =
    typeof body.paymentReference === "string" ? body.paymentReference.trim().slice(0, 160) : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : "";
  const idempotencyKey =
    typeof body.idempotencyKey === "string" ? body.idempotencyKey.trim().slice(0, 128) : null;

  if (amountReceivedInr < 0) {
    return NextResponse.json(
      { ok: false, message: "Enter a valid verified amount received (INR)." },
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

  const { data: rpcData, error: rpcError } = await auth.supabase.rpc(
    "admin_confirm_quotation_payment",
    {
      p_quotation_id: id,
      p_amount_received_inr: amountReceivedInr,
      p_payment_date: paymentDate,
      p_payment_method: paymentMethod,
      p_payment_reference: paymentReference,
      p_notes: notes,
      p_idempotency_key: idempotencyKey,
    }
  );

  if (rpcError || !rpcData) {
    return NextResponse.json(
      {
        ok: false,
        message: rpcError?.message || "Unable to confirm payment (ensure migration 007 is applied).",
      },
      { status: 400 }
    );
  }

  const resObj = rpcData as {
    duplicate?: boolean;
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
    };
    quotation?: Record<string, unknown>;
  };

  let emailOutcome = null;
  let createdProject: Record<string, unknown> | null = null;
  const inv = resObj.invoice;
  const quoteObj = (resObj.quotation ?? {}) as { customer_id?: string | null };
  const contact = inv?.client_snapshot_json?.contact;

  if (inv && !resObj.duplicate) {
    const lang = await lookupCustomerPreferredLanguage(auth.supabase, quoteObj.customer_id);

    if (contact?.email) {
      emailOutcome = await sendPaidReceiptEmail({
        supabase: auth.supabase,
        quotationId: id,
        invoiceId: inv.id,
        billingId: inv.billing_id,
        quoteRef: inv.quote_ref,
        customerName: contact.full_name || "Customer",
        customerEmail: contact.email,
        amountReceivedInr: inv.amount_received_inr,
        recurringMonthlyInr: inv.recurring_monthly_inr,
        paymentDate: inv.payment_date,
        paymentMethod: inv.payment_method,
        paymentReference: inv.payment_reference,
        lang,
      });
    }

    // Automatically create delivery project cleanly when migration 010 is present
    const { data: projRpcData, error: projRpcErr } = await auth.supabase.rpc(
      "admin_create_project_from_quotation",
      { p_quotation_id: id }
    );
    if (!projRpcErr && projRpcData) {
      createdProject = (projRpcData as { project?: Record<string, unknown> }).project ?? null;
    } else if (projRpcErr && !isMissingSchemaError(projRpcErr)) {
      console.error("[confirm-payment auto-create project]", projRpcErr.message);
    }

    await Promise.all([
      createAdminNotification(
        {
          eventType: "payment_confirmed",
          title: `Payment Confirmed (${inv.quote_ref})`,
          body: `Billing ID ${inv.billing_id} issued for ₹${inv.amount_received_inr.toLocaleString("en-IN")}.`,
          entityType: "invoice",
          entityId: inv.id,
          href: `/admin/quotations/${id}`,
        },
        auth.supabase
      ),
      quoteObj.customer_id
        ? createCustomerNotification(
            {
              customerId: quoteObj.customer_id,
              eventType: "payment_confirmed",
              title: `Payment confirmed — Receipt ${inv.billing_id}`,
              body: `Your payment of ₹${inv.amount_received_inr.toLocaleString("en-IN")} for ${inv.quote_ref} is confirmed and your official PDF receipt is available.`,
              href: `/portal/invoices/${inv.id}`,
            },
            auth.supabase
          )
        : Promise.resolve(),
    ]);
  }

  return NextResponse.json({
    ok: true,
    duplicate: Boolean(resObj.duplicate),
    invoice: inv,
    quotation: resObj.quotation,
    project: createdProject,
    emailOutcome,
  });
}
