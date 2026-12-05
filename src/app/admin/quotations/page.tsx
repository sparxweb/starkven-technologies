import type { Metadata } from "next";
import Link from "next/link";
import { FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";

export const metadata: Metadata = {
  title: "Admin Quotations",
  robots: { index: false, follow: false },
};

export default async function AdminQuotationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const qSearch = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";
  const statusFilter =
    typeof params.status === "string" ? params.status.trim().toLowerCase() : "all";
  const dateFilter = typeof params.date === "string" ? params.date.trim() : "";

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ data: quotations }, { data: invoices }] = await Promise.all([
    supabase
      .from("quotation_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("invoices").select("id, quotation_id, billing_id, amount_received_inr"),
  ]);

  const allQuotes = quotations ?? [];
  const invoiceByQuoteId = new Map((invoices ?? []).map((i) => [i.quotation_id, i]));

  const unpaidCount = allQuotes.filter(
    (q) => q.payment_status === "unpaid" && q.status !== "cancelled"
  ).length;
  const paidCount = allQuotes.filter(
    (q) => q.payment_status === "paid" || q.payment_status === "verified_paid"
  ).length;
  const cancelledCount = allQuotes.filter((q) => q.status === "cancelled").length;
  const confirmedRevenue = (invoices ?? []).reduce(
    (sum, i) => sum + Number(i.amount_received_inr || 0),
    0
  );
  const pendingAmount = allQuotes
    .filter((q) => q.payment_status === "unpaid" && q.status !== "cancelled")
    .reduce((sum, q) => sum + Number(q.first_month_total_inr || 0), 0);

  const filtered = allQuotes.filter((q) => {
    const contact = (q.contact_json ?? {}) as { full_name?: string; email?: string };
    const inv = invoiceByQuoteId.get(q.id);
    const statusInfo = getPaymentStatusDisplay(q.status, q.payment_status);

    if (statusFilter !== "all") {
      if (statusFilter === "unpaid" && statusInfo.tone !== "unpaid") return false;
      if (statusFilter === "instructions" && statusInfo.tone !== "instructions") return false;
      if (statusFilter === "paid" && statusInfo.tone !== "paid") return false;
      if (statusFilter === "cancelled" && statusInfo.tone !== "cancelled") return false;
    }

    if (dateFilter && !String(q.created_at).startsWith(dateFilter)) {
      return false;
    }

    if (qSearch) {
      const hay = [
        q.quote_ref,
        contact.full_name,
        contact.email,
        inv?.billing_id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">Total Quotations</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#111018]">
            {allQuotes.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">Unpaid / Pending</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-700">
            {unpaidCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">Paid Quotations</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-700">
            {paidCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">Cancelled</p>
          <p className="mt-1 font-display text-2xl font-bold text-red-700">
            {cancelledCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">Confirmed Revenue / Pending</p>
          <p className="mt-1 font-display text-lg font-bold text-[#111018]">
            {formatInr(confirmedRevenue)}
          </p>
          <p className="text-[11px] text-[#4A4958]">
            Pending: {formatInr(pendingAmount)}
          </p>
        </div>
      </div>

      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-4">
        <input
          type="search"
          name="q"
          defaultValue={typeof params.q === "string" ? params.q : ""}
          placeholder="Search ref, name, email, billing ID..."
          className="rounded-xl border border-[#D1CCE6] px-3.5 py-2 text-xs text-[#111018]"
        />
        <select
          name="status"
          defaultValue={statusFilter}
          className="rounded-xl border border-[#D1CCE6] px-3.5 py-2 text-xs text-[#111018]"
        >
          <option value="all">All Statuses</option>
          <option value="unpaid">UNPAID</option>
          <option value="instructions">PAYMENT INSTRUCTIONS SENT</option>
          <option value="paid">PAID</option>
          <option value="cancelled">CANCELLED</option>
        </select>
        <input
          type="date"
          name="date"
          defaultValue={dateFilter}
          className="rounded-xl border border-[#D1CCE6] px-3.5 py-2 text-xs text-[#111018]"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
        >
          Apply Filters
        </button>
      </form>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
            No quotations match your current filters.
          </div>
        ) : (
          filtered.map((q) => {
            const contact = (q.contact_json ?? {}) as { full_name?: string; email?: string };
            const project = (q.project_json ?? {}) as { package_name?: string };
            const inv = invoiceByQuoteId.get(q.id);
            const statusInfo = getPaymentStatusDisplay(q.status, q.payment_status);

            return (
              <article
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white p-5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#6D28D9]">
                      {q.quote_ref}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${getStatusBadgeClasses(
                        statusInfo.tone
                      )}`}
                    >
                      {statusInfo.label}
                    </span>
                    {inv ? (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                        Billing ID: {inv.billing_id}
                      </span>
                    ) : null}
                  </div>
                  <p className="font-semibold text-sm text-[#111018]">
                    {contact.full_name || "Customer"} ({contact.email || "No email"}) ·{" "}
                    {project.package_name || "Custom Scope"}
                  </p>
                  <p className="text-xs text-[#4A4958]">
                    First Payment: <strong>{formatInr(q.first_month_total_inr)}</strong> ·
                    Recurring: <strong>{formatInr(q.ongoing_monthly_total_inr)}/mo</strong> ·{" "}
                    {new Date(q.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/admin/quotations/${q.id}`}
                    className="rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                  >
                    Manage Quotation
                  </Link>
                  <a
                    href={`/api/portal/quotations/${q.id}/pdf`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] px-3.5 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PDF</span>
                  </a>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
