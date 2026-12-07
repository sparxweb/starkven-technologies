import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  lookupCustomerPreferredLanguage,
  sendPaymentInstructionsEmail,
} from "@/lib/email/quotations";
import { createCustomerNotification } from "@/lib/notifications/service";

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
    method?: string;
    instructions?: string;
    amountPayableInr?: number;
    deadline?: string;
  };

  const method = typeof body.method === "string" ? body.method.trim().slice(0, 120) : "";
  const instructions =
    typeof body.instructions === "string" ? body.instructions.trim().slice(0, 4000) : "";
  const deadline =
    typeof body.deadline === "string" ? body.deadline.trim().slice(0, 80) : "";
  const amountPayableInr =
    typeof body.amountPayableInr === "number" &&
    Number.isFinite(body.amountPayableInr) &&
    body.amountPayableInr >= 0
      ? Math.round(body.amountPayableInr)
      : 0;

  if (method.length < 2) {
    return NextResponse.json(
      { ok: false, message: "Payment method is required." },
      { status: 400 }
    );
  }
  if (instructions.length < 5) {
    return NextResponse.json(
      { ok: false, message: "Verified payment instructions are required." },
      { status: 400 }
    );
  }

  const { data: rpcData, error: rpcError } = await auth.supabase.rpc(
    "admin_send_payment_instructions",
    {
      p_quotation_id: id,
      p_method: method,
      p_instructions: instructions,
      p_amount_payable_inr: amountPayableInr,
      p_deadline: deadline || null,
    }
  );

  if (rpcError || !rpcData) {
    return NextResponse.json(
      {
        ok: false,
        message: rpcError?.message || "Unable to save payment instructions (ensure migration 007 is applied).",
      },
      { status: 400 }
    );
  }

  const quotation = (rpcData as { quotation?: Record<string, unknown> }).quotation as
    | {
        id: string;
        customer_id?: string | null;
        quote_ref: string;
        first_month_total_inr: number;
        contact_json?: { full_name?: string; email?: string };
      }
    | undefined;

  let emailOutcome = null;
  const customerEmail = quotation?.contact_json?.email;
  const lang = await lookupCustomerPreferredLanguage(auth.supabase, quotation?.customer_id);
  if (quotation && customerEmail) {
    emailOutcome = await sendPaymentInstructionsEmail({
      supabase: auth.supabase,
      quotationId: quotation.id,
      quoteRef: quotation.quote_ref,
      customerName: quotation.contact_json?.full_name || "Customer",
      customerEmail,
      amountPayableInr: amountPayableInr || quotation.first_month_total_inr,
      method,
      instructions,
      deadline: deadline || null,
      lang,
    });
  }

  if (quotation?.customer_id) {
    await createCustomerNotification(
      {
        customerId: quotation.customer_id,
        eventType: "payment_instructions_sent",
        title: `Payment instructions ready (${quotation.quote_ref})`,
        body: `Verified ${method} instructions were issued for ₹${(amountPayableInr || quotation.first_month_total_inr).toLocaleString("en-IN")}.`,
        href: `/portal/requests/${quotation.id}`,
      },
      auth.supabase
    );
  }

  return NextResponse.json({
    ok: true,
    quotation,
    emailOutcome,
  });
}
