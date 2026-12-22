import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";
import { matchesPaymentStatusFilter } from "@/lib/admin/queries";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";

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

  const [{ lang, locale, t }, quoteRes, invRes] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("quotation_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("invoices").select("id, quotation_id, billing_id, amount_received_inr, status"),
  ]);

  const queryError = quoteRes.error || invRes.error;
  const isFr = lang === "fr";
  const allQuotes = quoteRes.data ?? [];
  const invoices = invRes.data ?? [];
  const invoiceByQuoteId = new Map(invoices.map((i) => [i.quotation_id, i]));

  const unpaidCount = allQuotes.filter(
    (q) =>
      q.status !== "cancelled" &&
      q.payment_status !== "cancelled" &&
      q.payment_status !== "refunded" &&
      q.status !== "REJECTED" &&
      q.status !== "EXPIRED" &&
      q.payment_status !== "paid" &&
      q.payment_status !== "verified_paid" &&
      q.status !== "paid"
  ).length;
  const paidCount = allQuotes.filter(
    (q) => q.payment_status === "paid" || q.payment_status === "verified_paid" || q.status === "paid"
  ).length;
  const cancelledCount = allQuotes.filter(
    (q) => q.status === "cancelled" || q.payment_status === "cancelled"
  ).length;
  const confirmedRevenue = invoices
    .filter((i) => (i as { status?: string }).status !== "refunded")
    .reduce((sum, i) => sum + Number(i.amount_received_inr || 0), 0);
  const pendingAmount = allQuotes
    .filter(
      (q) =>
        q.status !== "cancelled" &&
        q.payment_status !== "cancelled" &&
        q.payment_status !== "refunded" &&
        q.status !== "REJECTED" &&
        q.status !== "EXPIRED" &&
        q.payment_status !== "paid" &&
        q.payment_status !== "verified_paid" &&
        q.status !== "paid"
    )
    .reduce((sum, q) => {
      const verified = Number((q as { total_verified_paid_inr?: number }).total_verified_paid_inr || 0);
      return sum + Math.max(0, Number(q.first_month_total_inr || 0) - verified);
    }, 0);

  const filtered = allQuotes.filter((q) => {
    const contact = (q.contact_json ?? {}) as { full_name?: string; email?: string };
    const inv = invoiceByQuoteId.get(q.id);

    if (
      !matchesPaymentStatusFilter(
        {
          quotationStatus: q.status,
          paymentStatus: q.payment_status,
          totalVerifiedPaidInr: Number((q as { total_verified_paid_inr?: number }).total_verified_paid_inr || 0),
          firstMonthTotalInr: Number(q.first_month_total_inr || 0),
        },
        statusFilter
      )
    ) {
      return false;
    }

    if (dateFilter && !String(q.created_at).startsWith(dateFilter)) {
      return false;
    }

    if (qSearch) {
      const hay = [q.quote_ref, contact.full_name, contact.email, inv?.billing_id]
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
          <p className="text-xs text-[#4A4958]">{t("admin.kpiTotalQuotes")}</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#111018]">
            {allQuotes.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">{t("admin.kpiUnpaidProjects")}</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-700">
            {unpaidCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">{t("admin.kpiPaidProjects")}</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-700">
            {paidCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">{t("admin.kpiCancelledProjects")}</p>
          <p className="mt-1 font-display text-2xl font-bold text-red-700">
            {cancelledCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-4">
          <p className="text-xs text-[#4A4958]">{t("admin.kpiConfirmedPayments")}</p>
          <p className="mt-1 font-display text-lg font-bold text-[#111018]">
            {formatInr(confirmedRevenue, locale)}
          </p>
          <p className="text-[11px] text-[#4A4958]">
            {isFr ? "En attente :" : "Pending:"} {formatInr(pendingAmount, locale)}
          </p>
        </div>
      </div>

      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-4">
        <input
          type="search"
          name="q"
          defaultValue={typeof params.q === "string" ? params.q : ""}
          placeholder={t("admin.paymentsSearchPlaceholder")}
          className="rounded-xl border border-[#D1CCE6] px-3.5 py-2 text-xs text-[#111018]"
        />
        <select
          name="status"
          defaultValue={statusFilter}
          className="rounded-xl border border-[#D1CCE6] px-3.5 py-2 text-xs text-[#111018]"
        >
          <option value="all">{t("admin.allStatuses")}</option>
          <option value="unpaid">{t("portal.statusUnpaid")}</option>
          <option value="instructions">{t("portal.statusInstructionsSent")}</option>
          <option value="awaiting">{isFr ? "En attente de vérif." : "Awaiting Verification"}</option>
          <option value="partially_paid">{isFr ? "Partiellement payé" : "Partially Paid"}</option>
          <option value="paid">{t("portal.statusPaid")}</option>
          <option value="refunded">{isFr ? "Remboursé" : "Refunded"}</option>
          <option value="cancelled">{t("portal.statusCancelled")}</option>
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
          {t("common.filter")}
        </button>
      </form>

      {queryError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {isFr
                ? "Impossible de charger les devis depuis Supabase."
                : "Unable to load quotations from Supabase."}
            </p>
            <p className="mt-0.5 text-[11px]">
              {sanitizeApiErrorMessage(queryError, "Verify table permissions and migrations.")}
            </p>
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
            {t("admin.noProjectsMatch")}
          </div>
        ) : (
          filtered.map((q) => {
            const contact = (q.contact_json ?? {}) as { full_name?: string; email?: string };
            const project = (q.project_json ?? {}) as { package_name?: string };
            const inv = invoiceByQuoteId.get(q.id);
            const statusInfo = getPaymentStatusDisplay(q.status, q.payment_status, lang);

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
                    {contact.full_name || (isFr ? "Client" : "Customer")} ({contact.email || "—"}) ·{" "}
                    {project.package_name || (isFr ? "Périmètre sur mesure" : "Custom Scope")}
                  </p>
                  <p className="text-xs text-[#4A4958]">
                    {t("admin.thFirstMonth")}: <strong>{formatInr(q.first_month_total_inr, locale)}</strong> ·{" "}
                    {t("admin.thRecurring")}: <strong>{formatInr(q.ongoing_monthly_total_inr, locale)}{t("common.perMonth")}</strong> ·{" "}
                    {new Date(q.created_at).toLocaleString(locale, {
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
                    {t("common.open")}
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
