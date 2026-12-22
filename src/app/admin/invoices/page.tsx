import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { formatInr } from "@/lib/billing/status";
import { matchesSearchTerms, paginateItems } from "@/lib/admin/filters";
import { matchesPaymentMethodFilter } from "@/lib/admin/queries";
import { maskPaymentReference } from "@/lib/payments/state-machine";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";
import { AdminResendReceiptButton } from "@/components/admin/AdminResendReceiptButton";

export const metadata: Metadata = {
  title: "Admin Paid Invoices",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 20;

export default async function AdminInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const qSearch = typeof params.q === "string" ? params.q.trim() : "";
  const methodFilter =
    typeof params.method === "string" ? params.method.trim().toLowerCase() : "all";
  const dateFilter = typeof params.date === "string" ? params.date.trim() : "";
  const pageNum = Math.max(1, Number(typeof params.page === "string" ? params.page : "1") || 1);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ lang, locale, t }, invRes] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("invoices")
      .select("*")
      .order("issued_at", { ascending: false })
      .limit(500),
  ]);

  const isFr = lang === "fr";
  const invoices = invRes.data ?? [];

  const filtered = invoices.filter((inv) => {
    const snap = (inv.client_snapshot_json ?? {}) as {
      contact?: { full_name?: string; email?: string };
    };

    if (!matchesPaymentMethodFilter(inv.payment_method, methodFilter)) {
      return false;
    }

    if (dateFilter && !String(inv.payment_date || "").startsWith(dateFilter)) {
      return false;
    }

    return matchesSearchTerms(
      [
        inv.billing_id,
        inv.quote_ref,
        inv.payment_reference,
        snap.contact?.full_name,
        snap.contact?.email,
      ],
      qSearch
    );
  });

  const { items: pageItems, totalItems, totalPages, safePage } = paginateItems(
    filtered,
    pageNum,
    PAGE_SIZE
  );

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (qSearch) sp.set("q", qSearch);
    if (methodFilter !== "all") sp.set("method", methodFilter);
    if (dateFilter) sp.set("date", dateFilter);
    sp.set("page", String(targetPage));
    return `/admin/invoices?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <h1 className="font-display text-2xl font-bold text-[#111018]">
          {t("admin.invoicesHeading")} ({totalItems})
        </h1>
        <p className="text-xs text-[#4A4958]">{t("admin.invoicesSubtitle")}</p>
      </div>

      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          name="q"
          defaultValue={qSearch}
          placeholder={t("admin.invoicesSearchPlaceholder")}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs lg:col-span-2"
        />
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

      {invRes.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {isFr
                ? "Impossible de charger les factures depuis Supabase."
                : "Unable to load invoices from Supabase."}
            </p>
            <p className="mt-0.5 text-[11px]">
              {sanitizeApiErrorMessage(invRes.error, "Verify table permissions and migrations.")}
            </p>
          </div>
        </div>
      ) : null}

      {pageItems.length > 0 ? (
        <div className="space-y-3">
          {pageItems.map((inv) => {
            const snap = (inv.client_snapshot_json ?? {}) as {
              contact?: { full_name?: string; email?: string };
            };
            const invStatus = String(inv.status || "paid").toLowerCase();
            return (
              <article
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white p-5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={`font-mono text-xs font-bold ${
                        invStatus === "refunded" || invStatus === "cancelled"
                          ? "text-slate-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {inv.billing_id} · {inv.quote_ref}
                    </p>
                    {invStatus !== "paid" ? (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-800">
                        {invStatus}
                      </span>
                    ) : null}
                  </div>
                  <p className="font-semibold text-sm text-[#111018]">
                    {snap.contact?.full_name || (isFr ? "Client" : "Customer")} ({snap.contact?.email || "—"})
                  </p>
                  <p className="text-xs text-[#4A4958]">
                    {t("admin.thAmountReceived")}:{" "}
                    <strong>{formatInr(inv.amount_received_inr, locale)}</strong> · Date:{" "}
                    {new Date(inv.payment_date).toLocaleDateString(locale)} · {t("admin.thMethod")}:{" "}
                    {inv.payment_method}
                    {inv.payment_reference
                      ? ` · ${t("admin.thReference")}: ${maskPaymentReference(inv.payment_reference)}`
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-start gap-2">
                  <AdminResendReceiptButton
                    invoiceId={inv.id}
                    billingId={inv.billing_id}
                    customerEmail={snap.contact?.email}
                  />
                  <Link
                    href={`/admin/quotations/${inv.quotation_id}`}
                    className="rounded-full border border-[#D1CCE6] px-4 py-2 text-xs font-semibold text-[#111018]"
                  >
                    {t("admin.quotationLink")}
                  </Link>
                  <a
                    href={`/api/portal/invoices/${inv.id}/pdf`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t("admin.receiptPdf")}</span>
                  </a>
                </div>
              </article>
            );
          })}

          {totalPages > 1 ? (
            <div className="flex items-center justify-between rounded-2xl border border-[#E6E4F0] bg-white px-5 py-3 text-xs">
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
          {t("admin.noInvoicesMatch")}
        </div>
      )}
    </div>
  );
}
