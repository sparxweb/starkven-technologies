import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { Button } from "@/components/ui/Button";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";

export const metadata: Metadata = {
  title: "My Quotations & Requests",
  robots: { index: false, follow: false },
};

export default async function PortalRequestsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ lang, locale, t }, { data: { user } }] = await Promise.all([
    getServerTranslator(),
    supabase.auth.getUser(),
  ]);
  if (!user) return null;

  const isFr = lang === "fr";

  const [{ data: quotations }, { data: invoices }, { data: drafts }] = await Promise.all([
    supabase
      .from("quotation_requests")
      .select("*, quotation_items(*)")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("id, quotation_id, billing_id, amount_received_inr")
      .eq("customer_id", user.id),
    supabase
      .from("project_requests")
      .select("id, package_name, status, setup_fee_inr, monthly_fee_inr, created_at")
      .eq("customer_id", user.id)
      .eq("status", "draft")
      .order("created_at", { ascending: false }),
  ]);

  const invoiceByQuoteId = new Map(
    (invoices ?? []).map((inv) => [inv.quotation_id, inv])
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
            {t("portal.myRequests")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
            {t("portal.requestsTitle")}
          </h1>
          <p className="mt-1 text-xs text-[#4A4958]">{t("portal.requestsDesc")}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button href="/portal/invoices" variant="outline" size="sm">
            {t("portal.invoices")}
          </Button>
          <Button href="/portal/request-project" size="sm">
            {t("portal.requestProject")}
          </Button>
        </div>
      </div>

      {quotations && quotations.length > 0 ? (
        <div className="space-y-4">
          {quotations.map((q) => {
            const items = Array.isArray(q.quotation_items) ? q.quotation_items : [];
            const project = (q.project_json ?? {}) as { package_name?: string };
            const budget = (q.budget_json ?? {}) as { ad_budget_inr?: number };
            const statusInfo = getPaymentStatusDisplay(q.status, q.payment_status, lang);
            const invoice = invoiceByQuoteId.get(q.id);

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E4F0] pb-4">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#6D28D9]">
                      {q.quote_ref}
                    </p>
                    <h2 className="mt-0.5 font-display text-lg font-bold text-[#111018]">
                      {project.package_name || (isFr ? "Périmètre sur mesure" : "Custom Scope")}
                    </h2>
                    <p className="text-xs text-[#4A4958]">
                      {t("admin.thSubmitted")}{" "}
                      {new Date(q.created_at).toLocaleDateString(locale, {
                        dateStyle: "medium",
                      })}
                      {invoice ? (
                        <>
                          {" · "}
                          {isFr ? "ID facturation" : "Billing ID"}:{" "}
                          <strong className="font-mono text-emerald-800">
                            {invoice.billing_id}
                          </strong>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase ${getStatusBadgeClasses(
                      statusInfo.tone
                    )}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                  <div className="rounded-xl bg-[#FAF9FE] p-3">
                    <p className="text-xs text-[#4A4958]">
                      {isFr ? "1er paiement (STARKVEN)" : "First Payment (STARKVEN)"}
                    </p>
                    <p className="font-bold text-[#111018]">
                      {formatInr(q.first_month_total_inr, locale)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9FE] p-3">
                    <p className="text-xs text-[#4A4958]">{t("admin.thRecurring")}</p>
                    <p className="font-bold text-[#6D28D9]">
                      {formatInr(q.ongoing_monthly_total_inr, locale)}
                      {t("common.perMonth")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9FE] p-3">
                    <p className="text-xs text-[#4A4958]">
                      {isFr ? "Budget pub (séparé)" : "Ad Budget (Separate)"}
                    </p>
                    <p className="font-bold text-[#111018]">
                      {formatInr(budget.ad_budget_inr ?? 0, locale)}
                      {t("common.perMonth")}
                    </p>
                  </div>
                </div>

                {items.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {items.map(
                      (item: {
                        id: string;
                        service_name: string;
                        quantity: number;
                        line_total_inr: number;
                      }) => (
                        <span
                          key={item.id}
                          className="rounded-full border border-[#E6E4F0] bg-[#FAF9FE] px-3 py-1 text-xs text-[#111018]"
                        >
                          {item.service_name} × {item.quantity} (
                          {formatInr(item.line_total_inr, locale)})
                        </span>
                      )
                    )}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={`/portal/requests/${q.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                  >
                    <span>{t("common.details")}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <a
                    href={`/api/portal/quotations/${q.id}/pdf`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isFr ? "Télécharger le devis PDF" : "Download Quotation PDF"}</span>
                  </a>
                  {invoice ? (
                    <a
                      href={`/api/portal/invoices/${invoice.id}/pdf`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                    >
                      <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {t("portal.downloadReceipt")} ({invoice.billing_id})
                      </span>
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center">
          <p className="text-sm text-[#4A4958]">{t("portal.noRequestsYet")}</p>
          <div className="mt-4">
            <Button href="/portal/request-project" size="sm">
              {t("portal.startProjectRequest")}
            </Button>
          </div>
        </div>
      )}

      {drafts && drafts.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#111018]">
            {isFr ? "Brouillons enregistrés" : "Saved Drafts"}
          </h2>
          <ul className="space-y-2 text-xs">
            {drafts.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-4 py-2.5"
              >
                <span className="font-medium text-[#111018]">
                  {d.package_name || (isFr ? "Périmètre sur mesure" : "Custom Scope")} (
                  {isFr ? "Brouillon" : "Draft"})
                </span>
                <span className="text-[#4A4958]">
                  {new Date(d.created_at).toLocaleDateString(locale)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
