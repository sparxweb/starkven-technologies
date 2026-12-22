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
  title: "Admin Projects",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 15;

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const qSearch = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";
  const paymentFilter =
    typeof params.payment === "string" ? params.payment.trim().toLowerCase() : "all";
  const statusFilter =
    typeof params.status === "string" ? params.status.trim().toLowerCase() : "all";
  const pkgFilter =
    typeof params.package === "string" ? params.package.trim().toLowerCase() : "all";
  const sortOrder = typeof params.sort === "string" ? params.sort.trim() : "newest";
  const pageNum = Math.max(1, Number(typeof params.page === "string" ? params.page : "1") || 1);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ lang, locale, t }, quoteRes, invRes] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("quotation_requests")
      .select("*")
      .order("created_at", { ascending: sortOrder === "oldest" })
      .limit(500),
    supabase.from("invoices").select("id, quotation_id, billing_id"),
  ]);

  const queryError = quoteRes.error || invRes.error;
  const quotations = quoteRes.data ?? [];
  const invoices = invRes.data ?? [];

  const isFr = lang === "fr";
  const invoiceByQuote = new Map(invoices.map((i) => [i.quotation_id, i]));

  const filtered = quotations.filter((q) => {
    const contact = (q.contact_json ?? {}) as { full_name?: string; email?: string };
    const business = (q.business_json ?? {}) as { business_name?: string };
    const project = (q.project_json ?? {}) as { package_name?: string };
    const inv = invoiceByQuote.get(q.id);

    if (
      !matchesPaymentStatusFilter(
        {
          quotationStatus: q.status,
          paymentStatus: q.payment_status,
          totalVerifiedPaidInr: Number((q as { total_verified_paid_inr?: number }).total_verified_paid_inr || 0),
          firstMonthTotalInr: Number(q.first_month_total_inr || 0),
        },
        paymentFilter
      )
    ) {
      return false;
    }

    if (statusFilter !== "all" && String(q.status).toLowerCase() !== statusFilter) {
      return false;
    }

    if (pkgFilter !== "all") {
      const pkgName = (project.package_name || "").toLowerCase();
      if (!pkgName.includes(pkgFilter)) return false;
    }

    if (qSearch) {
      const hay = [
        q.quote_ref,
        contact.full_name,
        contact.email,
        business.business_name,
        inv?.billing_id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }

    return true;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(pageNum, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (typeof params.q === "string" && params.q.trim()) sp.set("q", params.q.trim());
    if (paymentFilter !== "all") sp.set("payment", paymentFilter);
    if (statusFilter !== "all") sp.set("status", statusFilter);
    if (pkgFilter !== "all") sp.set("package", pkgFilter);
    if (sortOrder !== "newest") sp.set("sort", sortOrder);
    sp.set("page", String(targetPage));
    return `/admin/projects?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
            {t("admin.projectsEyebrow")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
            {t("admin.allClientProjects")} ({totalItems})
          </h1>
        </div>
      </div>

      {/* Filters */}
      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-6">
        <input
          type="search"
          name="q"
          defaultValue={typeof params.q === "string" ? params.q : ""}
          placeholder={t("admin.searchRefEmailPlaceholder")}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs lg:col-span-2"
        />
        <select
          name="payment"
          defaultValue={paymentFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allPaymentStatuses")}</option>
          <option value="unpaid">{t("portal.statusUnpaid")}</option>
          <option value="instructions">{t("portal.statusInstructionsSent")}</option>
          <option value="awaiting">{isFr ? "En attente de vérif." : "Awaiting Verification"}</option>
          <option value="partially_paid">{isFr ? "Partiellement payé" : "Partially Paid"}</option>
          <option value="paid">{t("portal.statusPaid")}</option>
          <option value="refunded">{isFr ? "Remboursé" : "Refunded"}</option>
          <option value="cancelled">{t("portal.statusCancelled")}</option>
        </select>
        <select
          name="package"
          defaultValue={pkgFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allPackages")}</option>
          <option value="launch">STARKVEN Launch</option>
          <option value="growth">STARKVEN Growth</option>
          <option value="gold">STARKVEN Gold</option>
          <option value="custom">{isFr ? "Sur mesure" : "Custom Scope"}</option>
        </select>
        <select
          name="sort"
          defaultValue={sortOrder}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="newest">{t("admin.newestFirst")}</option>
          <option value="oldest">{t("admin.oldestFirst")}</option>
        </select>
        <button
          type="submit"
          className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
        >
          {t("common.filter")}
        </button>
      </form>

      {/* Projects Table */}
      {queryError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {isFr
                ? "Impossible de charger les projets depuis Supabase."
                : "Unable to load projects from Supabase."}
            </p>
            <p className="mt-0.5 text-[11px]">
              {sanitizeApiErrorMessage(queryError, "Verify table permissions and migrations.")}
            </p>
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
        {pageItems.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#4A4958]">
            {t("admin.noProjectsMatch")}
          </p>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2.5 pr-3">{t("admin.thQuotationRef")}</th>
                <th className="py-2.5 px-3">{t("admin.thCustomerBusiness")}</th>
                <th className="py-2.5 px-3">{t("admin.thPackage")}</th>
                <th className="py-2.5 px-3">{t("admin.thSubmitted")}</th>
                <th className="py-2.5 px-3">{t("admin.thFirstMonth")}</th>
                <th className="py-2.5 px-3">{t("admin.thRecurring")}</th>
                <th className="py-2.5 px-3">{t("admin.thPaymentStatus")}</th>
                <th className="py-2.5 px-3">{t("admin.thProjectStatus")}</th>
                <th className="py-2.5 pl-3 text-right">{t("admin.thActions")}</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((q) => {
                const contact = (q.contact_json ?? {}) as { full_name?: string; email?: string };
                const business = (q.business_json ?? {}) as { business_name?: string };
                const project = (q.project_json ?? {}) as { package_name?: string };
                const inv = invoiceByQuote.get(q.id);
                const payInfo = getPaymentStatusDisplay(q.status, q.payment_status, lang);

                return (
                  <tr key={q.id} className="border-b border-[#E6E4F0]/60">
                    <td className="py-3 pr-3 font-mono font-bold text-[#6D28D9]">
                      {q.quote_ref}
                      {inv ? (
                        <div className="text-[10px] text-emerald-700">
                          ID: {inv.billing_id}
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-[#111018]">
                        {contact.full_name || (isFr ? "Client" : "Customer")}
                      </p>
                      <p className="text-[11px] text-[#4A4958]">{contact.email}</p>
                      {business.business_name ? (
                        <p className="text-[11px] text-[#717082]">
                          {business.business_name}
                        </p>
                      ) : null}
                    </td>
                    <td className="py-3 px-3">
                      {project.package_name || (isFr ? "Sur mesure" : "Custom")}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {new Date(q.created_at).toLocaleDateString(locale)}
                    </td>
                    <td className="py-3 px-3 font-semibold">
                      {formatInr(q.first_month_total_inr, locale)}
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#6D28D9]">
                      {formatInr(q.ongoing_monthly_total_inr, locale)}
                      {t("common.perMonth")}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${getStatusBadgeClasses(
                          payInfo.tone
                        )}`}
                      >
                        {payInfo.label}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#4A4958]">
                      {q.status}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap space-x-2">
                      <Link
                        href={`/admin/projects/${q.id}`}
                        className="rounded-full bg-[#6D28D9] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#5B21B6]"
                      >
                        {t("common.open")}
                      </Link>
                      <a
                        href={`/api/portal/quotations/${q.id}/pdf`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] px-2.5 py-1 text-[11px] font-semibold text-[#111018]"
                      >
                        <FileDown className="h-3 w-3" aria-hidden="true" />
                        <span>PDF</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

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
                  className="rounded-full border border-[#D1CCE6] px-3 py-1 font-semibold"
                >
                  {t("common.previous")}
                </Link>
              ) : null}
              {safePage < totalPages ? (
                <Link
                  href={buildPageHref(safePage + 1)}
                  className="rounded-full border border-[#D1CCE6] px-3 py-1 font-semibold"
                >
                  {t("common.next")}
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
