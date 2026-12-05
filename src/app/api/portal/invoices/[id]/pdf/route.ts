import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { buildInvoiceReceiptPdfBuffer } from "@/lib/pdf/documents";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Backend unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Authentication required." }, { status: 401 });
  }
  if (!isEmailVerifiedUser(user)) {
    return NextResponse.json({ ok: false, message: "Email verification required." }, { status: 403 });
  }

  const [{ data: invoice, error: invErr }, { data: profile }] = await Promise.all([
    supabase
      .from("invoices")
      .select("*, invoice_items(*)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
  ]);

  if (invErr || !invoice) {
    return NextResponse.json({ ok: false, message: "Paid receipt not found." }, { status: 404 });
  }

  const isAdmin = profile?.role === "admin";
  if (invoice.customer_id !== user.id && !isAdmin) {
    return NextResponse.json({ ok: false, message: "Forbidden." }, { status: 403 });
  }

  if (invoice.status !== "paid") {
    return NextResponse.json(
      { ok: false, message: "Paid receipt is unavailable until payment is confirmed." },
      { status: 409 }
    );
  }

  const snapshot = (invoice.client_snapshot_json ?? {}) as {
    contact?: Record<string, string>;
    business?: Record<string, string>;
    project?: Record<string, string>;
  };

  const rawItems = Array.isArray(invoice.invoice_items) ? invoice.invoice_items : [];
  const pdfBytes = await buildInvoiceReceiptPdfBuffer({
    billingId: invoice.billing_id,
    quoteRef: invoice.quote_ref,
    issuedAt: invoice.issued_at,
    paymentDate: invoice.payment_date,
    paymentMethod: invoice.payment_method,
    paymentReference: invoice.payment_reference,
    customerName: snapshot.contact?.full_name || "Customer",
    customerEmail: snapshot.contact?.email || user.email || "",
    businessName: snapshot.business?.business_name || "",
    phone: snapshot.contact?.phone || "",
    packageName: snapshot.project?.package_name || "STARKVEN Package",
    amountReceivedInr: Number(invoice.amount_received_inr || 0),
    oneTimeTotalInr: Number(invoice.one_time_total_inr || 0),
    recurringMonthlyInr: Number(invoice.recurring_monthly_inr || 0),
    taxInr: Number(invoice.tax_inr || 0),
    items: rawItems.map(
      (item: {
        item_name: string;
        item_description?: string;
        billing_type: string;
        quantity: number;
        unit_price_inr: number;
        line_total_inr: number;
      }) => ({
        name: item.item_name,
        description: item.item_description,
        billingType: item.billing_type,
        quantity: Number(item.quantity || 1),
        unitPriceInr: Number(item.unit_price_inr || 0),
        lineTotalInr: Number(item.line_total_inr || 0),
      })
    ),
  });

  const safeFileName = `STARKVEN-Receipt-${String(invoice.billing_id).replace(/[^A-Z0-9_-]/gi, "")}.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeFileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
