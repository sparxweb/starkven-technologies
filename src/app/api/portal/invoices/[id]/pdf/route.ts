import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { buildInvoiceReceiptPdfBuffer } from "@/lib/pdf/documents";
import { evaluateInvoicePdfAccess } from "@/lib/billing/invoice-access";
import { lookupCustomerPreferredLanguage } from "@/lib/email/quotations";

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
    const denied = evaluateInvoicePdfAccess({
      hasUser: false,
      emailVerified: false,
      invoiceFound: false,
      invoiceCustomerId: null,
      userId: null,
      isAdmin: false,
      invoiceStatus: null,
    });
    return NextResponse.json({ ok: false, message: denied.allowed ? "" : denied.message }, { status: denied.status });
  }

  const emailVerified = isEmailVerifiedUser(user);
  if (!emailVerified) {
    const denied = evaluateInvoicePdfAccess({
      hasUser: true,
      emailVerified: false,
      invoiceFound: false,
      invoiceCustomerId: null,
      userId: user.id,
      isAdmin: false,
      invoiceStatus: null,
    });
    return NextResponse.json({ ok: false, message: denied.allowed ? "" : denied.message }, { status: denied.status });
  }

  const [{ data: invoice, error: invErr }, { data: profile }] = await Promise.all([
    supabase
      .from("invoices")
      .select("*, invoice_items(*)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
  ]);

  const access = evaluateInvoicePdfAccess({
    hasUser: true,
    emailVerified: true,
    invoiceFound: Boolean(!invErr && invoice),
    invoiceCustomerId: invoice?.customer_id,
    userId: user.id,
    isAdmin: profile?.role === "admin",
    invoiceStatus: invoice?.status,
  });

  if (!access.allowed || !invoice) {
    return NextResponse.json(
      { ok: false, message: access.allowed ? "Paid receipt not found." : access.message },
      { status: access.allowed ? 404 : access.status }
    );
  }

  const snapshot = (invoice.client_snapshot_json ?? {}) as {
    contact?: Record<string, string>;
    business?: Record<string, string>;
    project?: Record<string, string>;
  };

  const url = new URL(_request.url);
  const queryLang = url.searchParams.get("lang");
  const resolvedLang =
    queryLang === "fr"
      ? "fr"
      : queryLang === "en"
        ? "en"
        : await lookupCustomerPreferredLanguage(supabase, invoice.customer_id);

  const rawItems = Array.isArray(invoice.invoice_items) ? invoice.invoice_items : [];
  const pdfBytes = await buildInvoiceReceiptPdfBuffer({
    lang: resolvedLang,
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
