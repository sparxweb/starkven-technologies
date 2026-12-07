import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";

export const metadata: Metadata = {
  title: "Admin Overview",
  robots: { index: false, follow: false },
};

export default async function AdminOverviewPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ lang, locale, t }, { data: quotations }, { data: payments }, { data: invoices }] =
    await Promise.all([
      getServerTranslator(),
      supabase
        .from("quotation_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase
        .from("payment_records")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase.from("invoices").select("id, quotation_id, billing_id, amount_received_inr"),
    ]);

  const isFr = lang === "fr";
  const allQuotes = quotations ?? [];
  const allPayments = payments ?? [];
  const invoiceByQuote = new Map((invoices ?? []).map((i) => [i.quotation_id, i]));

  const totalQuotations = allQuotes.length;
  const paidProjects = allQuotes.filter(
    (q) => q.payment_status === "paid" || q.payment_status === "verified_paid" || q.status === "paid"
  ).length;
  const cancelledProjects = allQuotes.filter((q) => q.status === "cancelled").length;
  const unpaidProjects = allQuotes.filter(
    (q) =>
      q.status !== "cancelled" &&
      q.payment_status !== "paid" &&
      q.payment_status !== "verified_paid" &&
      q.status !== "paid"
  ).length;
  const activeProjects = paidProjects;

  const totalConfirmedPaymentsInr = allPayments.reduce(
    (sum, p) => sum + Number(p.amount_received_inr || 0),
    0
  );
  const outstandingUnpaidInr = allQuotes
    .filter(
      (q) =>
        q.status !== "cancelled" &&
        q.payment_status !== "paid" &&
        q.payment_status !== "verified_paid" &&
        q.status !== "paid"
    )
    .reduce((sum, q) => sum + Number(q.first_month_total_inr || 0), 0);

  const cards = [
    { label: t("admin.kpiTotalQuotes"), value: String(totalQuotations), accent: "text-[#111018]" },
    { label: t("admin.kpiActiveProjects"), value: String(activeProjects), accent: "text-[#6D28D9]" },
    { label: t("admin.kpiPaidProjects"), value: String(paidProjects), accent: "text-emerald-700" },
    { label: t("admin.kpiUnpaidProjects"), value: String(unpaidProjects), accent: "text-amber-700" },
    { label: t("admin.kpiCancelledProjects"), value: String(cancelledProjects), accent: "text-red-700" },
    { label: t("admin.kpiConfirmedPayments"), value: formatInr(totalConfirmedPaymentsInr, locale), accent: "text-emerald-700" },
    { label: t("admin.kpiOutstandingUnpaid"), value: formatInr(outstandingUnpaidInr, locale), accent: "text-amber-800" },
  ];

  const recentQuotes = allQuotes.slice(0, 8);
  const recentPayments = allPayments.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
            {t("admin.overviewEyebrow")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
            {t("admin.overviewTitle")}
          </h1>
        </div>
        <Link
          href="/admin/projects"
          className="rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
        >
          {t("admin.manageAllProjects")}
        </Link>
      </div>

      {/* 7 Real-Database KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-[#E6E4F0] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#4A4958]">{c.label}</p>
            <p className={`mt-2 font-display text-2xl font-bold ${c.accent}`}>
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Projects Table */}
        <section className="rounded-2xl border border-[#E6E4F0] bg-white p-5 xl:col-span-8">
          <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-3">
            <h2 className="font-display text-base font-bold text-[#111018]">
              {t("admin.recentProjectsHeading")}
            </h2>
            <Link
              href="/admin/projects"
              className="text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              {t("admin.viewAll")}
            </Link>
          </div>
          {recentQuotes.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#4A4958]">
              {t("admin.noProjectsMatch")}
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                    <th className="py-2 pr-3">{t("admin.thReference")}</th>
                    <th className="py-2 px-3">{t("admin.thCustomer")}</th>
                    <th className="py-2 px-3">{t("admin.thPackage")}</th>
                    <th className="py-2 px-3">{t("admin.thFirstMonth")}</th>
                    <th className="py-2 px-3">{t("admin.thPaymentStatus")}</th>
                    <th className="py-2 pl-3 text-right">{t("admin.thActions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentQuotes.map((q) => {
                    const contact = (q.contact_json ?? {}) as { full_name?: string; email?: string };
                    const project = (q.project_json ?? {}) as { package_name?: string };
                    const inv = invoiceByQuote.get(q.id);
                    const statusInfo = getPaymentStatusDisplay(q.status, q.payment_status, lang);

                    return (
                      <tr key={q.id} className="border-b border-[#E6E4F0]/60">
                        <td className="py-2.5 pr-3 font-mono font-semibold text-[#6D28D9]">
                          {q.quote_ref}
                          {inv ? (
                            <span className="ml-1.5 text-[10px] text-emerald-700">
                              ({inv.billing_id})
                            </span>
                          ) : null}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-[#111018]">
                            {contact.full_name || (isFr ? "Client" : "Customer")}
                          </p>
                          <p className="text-[11px] text-[#4A4958]">{contact.email}</p>
                        </td>
                        <td className="py-2.5 px-3">
                          {project.package_name || (isFr ? "Sur mesure" : "Custom")}
                        </td>
                        <td className="py-2.5 px-3 font-semibold">
                          {formatInr(q.first_month_total_inr, locale)}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${getStatusBadgeClasses(
                              statusInfo.tone
                            )}`}
                          >
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <Link
                            href={`/admin/projects/${q.id}`}
                            className="font-semibold text-[#6D28D9] hover:underline"
                          >
                            {t("common.open")}
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Payments */}
        <section className="rounded-2xl border border-[#E6E4F0] bg-white p-5 xl:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-3">
            <h2 className="font-display text-base font-bold text-[#111018]">
              {t("admin.recentPaymentsHeading")}
            </h2>
            <Link
              href="/admin/payments"
              className="text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              {t("common.all")}
            </Link>
          </div>
          {recentPayments.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#4A4958]">
              {t("admin.noPaymentsMatch")}
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-xs">
              {recentPayments.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-emerald-700">
                      {formatInr(p.amount_received_inr, locale)}
                    </p>
                    <p className="text-[11px] text-[#4A4958]">
                      {p.payment_method} · {new Date(p.payment_date).toLocaleDateString(locale)}
                    </p>
                  </div>
                  <Link
                    href={`/admin/projects/${p.quotation_id}`}
                    className="font-semibold text-[#6D28D9] hover:underline"
                  >
                    {t("admin.navProjects")}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
