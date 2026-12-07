import type { Metadata } from "next";
import Link from "next/link";
import { FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";
import { matchesSearchTerms, paginateItems } from "@/lib/admin/filters";

export const metadata: Metadata = {
  title: "Admin Payments",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 20;

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const qSearch = typeof params.q === "string" ? params.q.trim() : "";
  const statusFilter =
    typeof params.status === "string" ? params.status.trim().toLowerCase() : "all";
  const methodFilter =
    typeof params.method === "string" ? params.method.trim().toLowerCase() : "all";
  const dateFilter = typeof params.date === "string" ? params.date.trim() : "";
  const pageNum = Math.max(1, Number(typeof params.page === "string" ? params.page : "1") || 1);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ lang, locale, t }, { data: payments }, { data: quotations }, { data: invoices }] =
    await Promise.all([
      getServerTranslator(),
      supabase
        .from("payment_records")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase
        .from("quotation_requests")
        .select("id, quote_ref, status, payment_status, contact_json"),
      supabase.from("invoices").select("id, quotation_id, billing_id, status"),
    ]);

  const isFr = lang === "fr";
  const quoteById = new Map((quotations ?? []).map((q) => [q.id, q]));
  const invoiceByQuoteId = new Map((invoices ?? []).map((i) => [i.quotation_id, i]));

  const filtered = (payments ?? []).filter((p) => {
    const quote = quoteById.get(p.quotation_id);
    const inv = invoiceByQuoteId.get(p.quotation_id);
    const contact = (quote?.contact_json ?? {}) as { full_name?: string; email?: string };
    const statusInfo = quote
      ? getPaymentStatusDisplay(quote.status, quote.payment_status, lang)
      : { label: t("portal.statusPaid"), tone: "paid" as const };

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

  const totalConfirmed = filtered.reduce(
    (sum, p) => sum + Number(p.amount_received_inr || 0),
    0
  );

  const { items: pageItems, totalItems, totalPages, safePage } = paginateItems(
    filtered,
    pageNum,
    PAGE_SIZE
  );

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (qSearch) sp.set("q", qSearch);
    if (statusFilter !== "all") sp.set("status", statusFilter);
    if (methodFilter !== "all") sp.set("method", methodFilter);
    if (dateFilter) sp.set("date", dateFilter);
    sp.set("page", String(targetPage));
    return `/admin/payments?${sp.toString()}`;
  };

  const exportParams = new URLSearchParams();
  if (qSearch) exportParams.set("q", qSearch);
  if (statusFilter !== "all") exportParams.set("status", statusFilter);
  if (methodFilter !== "all") exportParams.set("method", methodFilter);
  if (dateFilter) exportParams.set("date", dateFilter);
  const exportHref = `/api/admin/payments/export${exportParams.toString() ? `?${exportParams.toString()}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111018]">
            {t("admin.paymentsHeading")} ({totalItems})
          </h1>
          <p className="text-xs text-[#4A4958]">{t("admin.paymentsSubtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={exportHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#6D28D9] bg-[#F4F0FF] px-4 py-2 text-xs font-semibold text-[#6D28D9] hover:bg-[#6D28D9] hover:text-white transition-colors"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("admin.exportCsvBtn")}</span>
          </a>
          <div className="text-end">
            <p className="text-xs text-[#4A4958]">{t("admin.filteredRevenue")}</p>
            <p className="font-display text-2xl font-bold text-emerald-700">
              {formatInr(totalConfirmed, locale)}
            </p>
          </div>
        </div>
      </div>

      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-6">
        <input
          type="search"
          name="q"
          defaultValue={qSearch}
          placeholder={t("admin.paymentsSearchPlaceholder")}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs lg:col-span-2"
        />
        <select
          name="status"
          defaultValue={statusFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allPaymentStatuses")}</option>
          <option value="paid">{t("portal.statusPaid")}</option>
          <option value="unpaid">{t("portal.statusUnpaid")}</option>
          <option value="cancelled">{t("portal.statusCancelled")}</option>
        </select>
        <select
          name="method"
          defaultValue={methodFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allMethods")}</option>
          <option value="bank_transfer">{isFr ? "Virement bancaire" : "Bank Transfer"}</option>
          <option value="upi">UPI</option>
          <option value="card">{isFr ? "Carte" : "Card"}</option>
          <option value="other">{isFr ? "Autre" : "Other"}</option>
        </select>
        <input
          type="date"
          name="date"
          defaultValue={dateFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
        >
          {t("common.filter")}
        </button>
      </form>

      {pageItems.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">{t("admin.thPaymentDate")}</th>
                <th className="py-2 px-3">{t("admin.thCustomer")}</th>
                <th className="py-2 px-3">{t("admin.thAmountReceived")}</th>
                <th className="py-2 px-3">{t("admin.thMethod")}</th>
                <th className="py-2 px-3">{t("admin.thReference")}</th>
                <th className="py-2 px-3">{t("admin.thStatus")}</th>
                <th className="py-2 pl-3 text-right">{t("admin.thActions")}</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((p) => {
                const quote = quoteById.get(p.quotation_id);
                const inv = invoiceByQuoteId.get(p.quotation_id);
                const contact = (quote?.contact_json ?? {}) as {
                  full_name?: string;
                  email?: string;
                };
                const statusInfo = quote
                  ? getPaymentStatusDisplay(quote.status, quote.payment_status, lang)
                  : { label: t("portal.statusPaid"), tone: "paid" as const };

                return (
                  <tr key={p.id} className="border-b border-[#E6E4F0]/60">
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      {new Date(p.payment_date).toLocaleDateString(locale)}
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-[#111018]">
                        {contact.full_name || (isFr ? "Client" : "Customer")}
                      </p>
                      <p className="text-[11px] text-[#4A4958]">
                        {quote?.quote_ref || "—"} {inv?.billing_id ? `· ${inv.billing_id}` : ""}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">
                      {formatInr(p.amount_received_inr, locale)}
                    </td>
                    <td className="py-2.5 px-3">{p.payment_method}</td>
                    <td className="py-2.5 px-3 font-mono">{p.payment_reference || "—"}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${getStatusBadgeClasses(
                          statusInfo.tone
                        )}`}
                      >
                        {statusInfo.label}
                      </span>
                    </td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap space-x-3">
                      <Link
                        href={`/admin/quotations/${p.quotation_id}`}
                        className="font-semibold text-[#6D28D9] hover:underline"
                      >
                        {t("admin.quotationLink")}
                      </Link>
                      {inv && inv.status === "paid" ? (
                        <a
                          href={`/api/portal/invoices/${inv.id}/pdf`}
                          className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                        >
                          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {t("admin.receiptPdf")} ({inv.billing_id})
                          </span>
                        </a>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {totalPages > 1 ? (
            <div className="mt-4 flex items-center justify-between border-t border-[#E6E4F0] pt-4 text-xs">
              <span className="text-[#4A4958]">
                {t("common.pageOf")
                  .replace("{page}", String(safePage))
                  .replace("{total}", String(totalPages))}
              </span>
              <div className="flex gap-2">
                {safePage > 1 ? (
                  <Link
                    href={buildPageHref(safePage - 1)}
                    className="rounded-lg border border-[#D1CCE6] px-3 py-1.5 font-semibold text-[#111018]"
                  >
                    {t("common.previous")}
                  </Link>
                ) : null}
                {safePage < totalPages ? (
                  <Link
                    href={buildPageHref(safePage + 1)}
                    className="rounded-lg border border-[#D1CCE6] px-3 py-1.5 font-semibold text-[#111018]"
                  >
                    {t("common.next")}
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          {t("admin.noPaymentsMatch")}
        </div>
      )}
    </div>
  );
}
