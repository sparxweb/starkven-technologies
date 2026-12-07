import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { matchesSearchTerms } from "@/lib/admin/filters";
import { buildPaymentsCsv, getSafePaymentsCsvFilename } from "@/lib/admin/csv";
import { getPaymentStatusDisplay } from "@/lib/billing/status";

export async function GET(request: Request) {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const { searchParams } = new URL(request.url);
  const qSearch = (searchParams.get("q") ?? "").trim();
  const statusFilter = (searchParams.get("status") ?? "all").trim().toLowerCase();
  const methodFilter = (searchParams.get("method") ?? "all").trim().toLowerCase();
  const dateFilter = (searchParams.get("date") ?? "").trim();

  const [{ data: payments, error: payErr }, { data: quotations }, { data: invoices }] =
    await Promise.all([
      auth.supabase
        .from("payment_records")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(2000),
      auth.supabase
        .from("quotation_requests")
        .select("id, quote_ref, status, payment_status, currency_code, contact_json"),
      auth.supabase.from("invoices").select("id, quotation_id, billing_id, status"),
    ]);

  if (payErr) {
    return NextResponse.json(
      { ok: false, message: "Unable to query payment records for export." },
      { status: 500 }
    );
  }

  const quoteById = new Map((quotations ?? []).map((q) => [q.id, q]));
  const invoiceByQuoteId = new Map((invoices ?? []).map((i) => [i.quotation_id, i]));

  const filtered = (payments ?? []).filter((p) => {
    const quote = quoteById.get(p.quotation_id);
    const inv = invoiceByQuoteId.get(p.quotation_id);
    const contact = (quote?.contact_json ?? {}) as { full_name?: string; email?: string };
    const statusInfo = quote
      ? getPaymentStatusDisplay(quote.status, quote.payment_status, "en")
      : { label: "PAID", tone: "paid" as const };

    if (statusFilter !== "all" && statusInfo.tone !== statusFilter) {
      return false;
    }

    if (
      methodFilter !== "all" &&
      String(p.payment_method || "").toLowerCase() !== methodFilter
    ) {
      return false;
    }

    if (dateFilter && !String(p.payment_date || "").startsWith(dateFilter)) {
      return false;
    }

    return matchesSearchTerms(
      [
        contact.full_name,
        contact.email,
        quote?.quote_ref,
        inv?.billing_id,
        p.payment_reference,
      ],
      qSearch
    );
  });

  const csvRows = filtered.map((p) => {
    const quote = quoteById.get(p.quotation_id);
    const inv = invoiceByQuoteId.get(p.quotation_id);
    const contact = (quote?.contact_json ?? {}) as { full_name?: string; email?: string };
    const statusInfo = quote
      ? getPaymentStatusDisplay(quote.status, quote.payment_status, "en")
      : { label: "PAID", tone: "paid" as const };

    return {
      paymentReference: p.payment_reference || "",
      billingId: inv?.billing_id || "",
      quotationRef: quote?.quote_ref || "",
      customerName: contact.full_name || "Customer",
      customerEmail: contact.email || "",
      amountInr: Number(p.amount_received_inr || 0),
      currency: quote?.currency_code || "INR",
      paymentMethod: p.payment_method || "",
      paymentStatus: statusInfo.label,
      paymentDate: String(p.payment_date || "").slice(0, 10),
    };
  });

  const csvContent = buildPaymentsCsv(csvRows);
  const filename = getSafePaymentsCsvFilename();

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-Export-Row-Count": String(csvRows.length),
    },
  });
}
