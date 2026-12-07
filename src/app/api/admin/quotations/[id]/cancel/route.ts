import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  lookupCustomerPreferredLanguage,
  sendCancellationEmail,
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
  const body = (await request.json().catch(() => ({}))) as { reason?: string };
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 1000) : "";

  if (reason.length < 3) {
    return NextResponse.json(
      { ok: false, message: "Cancellation reason is required (at least 3 characters)." },
      { status: 400 }
    );
  }

  const { data: rpcData, error: rpcError } = await auth.supabase.rpc(
    "admin_cancel_quotation",
    {
      p_quotation_id: id,
      p_reason: reason,
    }
  );

  if (rpcError || !rpcData) {
    return NextResponse.json(
      { ok: false, message: rpcError?.message || "Unable to cancel quotation." },
      { status: 400 }
    );
  }

  const quotation = (rpcData as { quotation?: Record<string, unknown> }).quotation as
    | {
        id: string;
        customer_id?: string | null;
        quote_ref: string;
        contact_json?: { full_name?: string; email?: string };
      }
    | undefined;

  let emailOutcome = null;
  const lang = await lookupCustomerPreferredLanguage(auth.supabase, quotation?.customer_id);
  if (quotation?.contact_json?.email) {
    emailOutcome = await sendCancellationEmail({
      supabase: auth.supabase,
      quotationId: quotation.id,
      quoteRef: quotation.quote_ref,
      customerName: quotation.contact_json.full_name || "Customer",
      customerEmail: quotation.contact_json.email,
      reason,
      lang,
    });
  }

  if (quotation?.customer_id) {
    await createCustomerNotification(
      {
        customerId: quotation.customer_id,
        eventType: "quotation_cancelled",
        title: `Quotation cancelled (${quotation.quote_ref})`,
        body: reason,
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
