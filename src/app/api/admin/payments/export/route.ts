import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { buildPaymentsCsv, getSafePaymentsCsvFilename } from "@/lib/admin/csv";
import { filterPaymentLedgerRows } from "@/lib/admin/queries";
import {
  getCanonicalPaymentStateLabel,
  normalizePaymentState,
} from "@/lib/payments/state-machine";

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

  const [payRes, quoteRes, invRes] = await Promise.all([
    auth.supabase
      .from("payment_records")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(2000),
    auth.supabase
      .from("quotation_requests")
      .select("id, quote_ref, status, payment_status, first_month_total_inr, total_verified_paid_inr, currency_code, contact_json"),
    auth.supabase.from("invoices").select("id, quotation_id, billing_id, status"),
  ]);

  if (payRes.error || quoteRes.error || invRes.error) {
    return NextResponse.json(
      { ok: false, message: "Unable to query payment records for export." },
      { status: 500 }
    );
  }

  const quoteById = new Map((quoteRes.data ?? []).map((q) => [q.id, q]));
  const invoiceByQuoteId = new Map((invRes.data ?? []).map((i) => [i.quotation_id, i]));

  const filtered = filterPaymentLedgerRows({
    payments: payRes.data ?? [],
    quoteById,
    invoiceByQuoteId,
    qSearch,
    statusFilter,
    methodFilter,
    dateFilter,
  });

  const csvRows = filtered.map((p) => {
    const quote = quoteById.get(p.quotation_id);
    const inv = invoiceByQuoteId.get(p.quotation_id);
    const contact = (quote?.contact_json ?? {}) as { full_name?: string; email?: string };
    const isRefund = (p as { record_type?: string }).record_type === "refund";
    const canonicalState = isRefund
      ? "refunded"
      : quote
        ? normalizePaymentState({
            quotationStatus: quote.status,
            paymentStatus: quote.payment_status,
            totalVerifiedPaidInr: Number(quote.total_verified_paid_inr || 0),
            firstMonthTotalInr: Number(quote.first_month_total_inr || 0),
          })
        : "paid";
    const statusLabel = getCanonicalPaymentStateLabel(canonicalState, "en").label;
    const rawAmount = Number(p.amount_received_inr || 0);

    return {
      paymentReference: p.payment_reference || "",
      billingId: inv?.billing_id || "",
      quotationRef: quote?.quote_ref || "",
      customerName: contact.full_name || "Customer",
      customerEmail: contact.email || "",
      amountInr: isRefund ? -Math.abs(rawAmount) : rawAmount,
      currency: quote?.currency_code || "INR",
      paymentMethod: p.payment_method || "",
      paymentStatus: statusLabel,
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
