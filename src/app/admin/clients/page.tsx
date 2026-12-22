import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { formatInr } from "@/lib/billing/status";
import { matchesSearchTerms, paginateItems } from "@/lib/admin/filters";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";

export const metadata: Metadata = {
  title: "Admin Clients",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 15;

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const qSearch = typeof params.q === "string" ? params.q.trim() : "";
  const roleFilter =
    typeof params.role === "string" ? params.role.trim().toLowerCase() : "all";
  const activityFilter =
    typeof params.activity === "string" ? params.activity.trim().toLowerCase() : "all";
  const pageNum = Math.max(1, Number(typeof params.page === "string" ? params.page : "1") || 1);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ lang, locale, t }, profRes, quoteRes, invRes] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("profiles")
      .select("id, email, full_name, business_name, role, created_at")
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("quotation_requests")
      .select("id, customer_id, status, payment_status, first_month_total_inr, total_verified_paid_inr"),
    supabase.from("invoices").select("customer_id, amount_received_inr, status"),
  ]);

  const queryError = profRes.error || quoteRes.error || invRes.error;
  const profiles = profRes.data ?? [];
  const quotations = quoteRes.data ?? [];
  const invoices = invRes.data ?? [];

  const isFr = lang === "fr";
  const quotesByCustomer = new Map<string, typeof quotations>();
  for (const q of quotations) {
    if (!q.customer_id) continue;
    const list = quotesByCustomer.get(q.customer_id) ?? [];
    list.push(q);
    quotesByCustomer.set(q.customer_id, list);
  }

  const paidByCustomer = new Map<string, number>();
  for (const inv of invoices) {
    if (!inv.customer_id) continue;
    if ((inv as { status?: string }).status === "refunded") continue;
    paidByCustomer.set(
      inv.customer_id,
      (paidByCustomer.get(inv.customer_id) ?? 0) + Number(inv.amount_received_inr || 0)
    );
  }

  const filtered = profiles.filter((p) => {
    if (roleFilter !== "all" && String(p.role || "").toLowerCase() !== roleFilter) {
      return false;
    }

    const custQuotes = quotesByCustomer.get(p.id) ?? [];
    const activeCount = custQuotes.filter(
      (q) =>
        q.payment_status === "paid" ||
        q.payment_status === "verified_paid" ||
        q.payment_status === "partially_paid" ||
        q.status === "paid"
    ).length;
    const unpaidCount = custQuotes.filter(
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

    if (activityFilter === "with_projects" && custQuotes.length === 0) return false;
    if (activityFilter === "paid" && activeCount === 0) return false;
    if (activityFilter === "unpaid" && unpaidCount === 0) return false;

    return matchesSearchTerms([p.full_name, p.email, p.business_name], qSearch);
  });

  const { items: pageItems, totalItems, totalPages, safePage } = paginateItems(
    filtered,
    pageNum,
    PAGE_SIZE
  );

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (qSearch) sp.set("q", qSearch);
    if (roleFilter !== "all") sp.set("role", roleFilter);
    if (activityFilter !== "all") sp.set("activity", activityFilter);
    sp.set("page", String(targetPage));
    return `/admin/clients?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          {t("admin.clientsEyebrow")}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          {t("admin.clientsHeading")} ({totalItems})
        </h1>
      </div>

      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          name="q"
          defaultValue={qSearch}
          placeholder={t("admin.clientsSearchPlaceholder")}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs lg:col-span-2"
        />
        <select
          name="role"
          defaultValue={roleFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allRoles")}</option>
          <option value="customer">{t("admin.roleCustomers")}</option>
          <option value="admin">{t("admin.roleAdmins")}</option>
        </select>
        <select
          name="activity"
          defaultValue={activityFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allActivity")}</option>
          <option value="with_projects">{t("admin.activityWithQuotes")}</option>
          <option value="paid">{t("admin.activityPaid")}</option>
          <option value="unpaid">{t("admin.activityUnpaid")}</option>
        </select>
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
                ? "Impossible de charger la liste des clients depuis Supabase."
                : "Unable to load client records from Supabase."}
            </p>
            <p className="mt-0.5 text-[11px]">
              {sanitizeApiErrorMessage(queryError, "Verify table permissions and migrations.")}
            </p>
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
        {pageItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#4A4958]">
            {t("admin.noClientsMatch")}
          </p>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">{t("admin.thClient")}</th>
                <th className="py-2 px-3">{t("admin.thBusiness")}</th>
                <th className="py-2 px-3">{t("admin.thRegistered")}</th>
                <th className="py-2 px-3">{t("admin.thQuotations")}</th>
                <th className="py-2 px-3">{t("admin.thActiveProjects")}</th>
                <th className="py-2 px-3">{t("admin.thPaidTotal")}</th>
                <th className="py-2 px-3">{t("admin.thUnpaidTotal")}</th>
                <th className="py-2 pl-3 text-right">{t("admin.thActions")}</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((p) => {
                const custQuotes = quotesByCustomer.get(p.id) ?? [];
                const activeCount = custQuotes.filter(
                  (q) =>
                    q.payment_status === "paid" ||
                    q.payment_status === "verified_paid" ||
                    q.status === "paid"
                ).length;
                const unpaidSum = custQuotes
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
                  .reduce((s, q) => {
                    const verified = Number((q as { total_verified_paid_inr?: number }).total_verified_paid_inr || 0);
                    return s + Math.max(0, Number(q.first_month_total_inr || 0) - verified);
                  }, 0);
                const paidSum = paidByCustomer.get(p.id) ?? 0;

                return (
                  <tr key={p.id} className="border-b border-[#E6E4F0]/60">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#111018]">
                        {p.full_name || (isFr ? "Client" : "Customer")}
                        {p.role === "admin" ? (
                          <span className="ml-1.5 rounded bg-[#F4F0FF] px-1.5 py-0.5 font-mono text-[10px] text-[#6D28D9]">
                            ADMIN
                          </span>
                        ) : null}
                      </p>
                      <p className="text-[11px] text-[#4A4958]">{p.email}</p>
                    </td>
                    <td className="py-3 px-3">{p.business_name || "—"}</td>
                    <td className="py-3 px-3">
                      {new Date(p.created_at).toLocaleDateString(locale)}
                    </td>
                    <td className="py-3 px-3 font-semibold">{custQuotes.length}</td>
                    <td className="py-3 px-3 font-semibold text-[#6D28D9]">{activeCount}</td>
                    <td className="py-3 px-3 font-semibold text-emerald-700">
                      {formatInr(paidSum, locale)}
                    </td>
                    <td className="py-3 px-3 font-semibold text-amber-700">
                      {formatInr(unpaidSum, locale)}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <Link
                        href={`/admin/clients/${p.id}`}
                        className="font-semibold text-[#6D28D9] hover:underline"
                      >
                        {t("common.details")}
                      </Link>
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
    </div>
  );
}
