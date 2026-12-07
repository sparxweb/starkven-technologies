import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";
import { getServerTranslator } from "@/lib/i18n/server";
import { QuotationDecisionPanel } from "@/components/portal/QuotationDecisionPanel";

export const metadata: Metadata = {
  title: "Quotation Details",
  robots: { index: false, follow: false },
};

export default async function PortalQuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { lang, locale, t } = await getServerTranslator();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: quote }, { data: history }, { data: invoice }] = await Promise.all([
    supabase
      .from("quotation_requests")
      .select("*, quotation_items(*)")
      .eq("id", id)
      .eq("customer_id", user.id)
      .maybeSingle(),
    supabase
      .from("quotation_status_history")
      .select("*")
      .eq("quotation_id", id)
      .eq("is_internal", false)
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("*")
      .eq("quotation_id", id)
      .eq("customer_id", user.id)
      .maybeSingle(),
  ]);

  if (!quote) {
    notFound();
  }

  const contact = (quote.contact_json ?? {}) as Record<string, string>;
  const business = (quote.business_json ?? {}) as Record<string, string>;
  const project = (quote.project_json ?? {}) as Record<string, string>;
  const budget = (quote.budget_json ?? {}) as Record<string, number>;
  const instr = (quote.payment_instructions_json ?? {}) as {
    method?: string;
    instructions?: string;
    amount_payable_inr?: number;
    deadline?: string | null;
  };
  const items = Array.isArray(quote.quotation_items) ? quote.quotation_items : [];
  const statusInfo = getPaymentStatusDisplay(quote.status, quote.payment_status, lang);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/portal/requests"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("portal.backToQuotations")}</span>
        </Link>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={`/api/portal/quotations/${quote.id}/pdf`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("admin.downloadQuotationPdf")}</span>
          </a>
          {invoice ? (
            <Link
              href={`/portal/invoices/${invoice.id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <span>{t("portal.viewPaidReceipt")} ({invoice.billing_id})</span>
            </Link>
          ) : null}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E4F0] pb-4">
          <div>
            <p className="font-mono text-xs font-bold text-[#6D28D9]">{quote.quote_ref}</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
              {project.package_name || t("admin.customScope")}
            </h1>
            <p className="text-xs text-[#4A4958]">
              {t("portal.submittedOn")}{" "}
              {new Date(quote.created_at).toLocaleString(locale, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
          <span
            className={`rounded-full border px-3.5 py-1 font-mono text-xs font-bold uppercase ${getStatusBadgeClasses(
              statusInfo.tone
            )}`}
          >
            {statusInfo.label}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-xs">
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              {t("portal.clientInfoHeading")}
            </p>
            <p className="font-semibold text-[#111018]">
              {contact.full_name || t("admin.customerFallback")}
            </p>
            <p className="text-[#4A4958]">{contact.email}</p>
            {business.business_name ? <p className="text-[#4A4958]">{business.business_name}</p> : null}
            {contact.phone ? (
              <p className="text-[#4A4958]">
                {t("admin.phoneLabel")}: {contact.phone}
              </p>
            ) : null}
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              {t("portal.billingSummaryHeading")}
            </p>
            <p className="text-[#4A4958]">
              {t("admin.packageSetup")}: <strong>{formatInr(quote.one_time_subtotal_inr, locale)}</strong>
            </p>
            <p className="text-[#4A4958]">
              {t("admin.oneTimeAddons")}: <strong>{formatInr(quote.extras_one_time_inr, locale)}</strong>
            </p>
            <p className="text-[#4A4958]">
              {t("admin.packageMonthly")}: <strong>{formatInr(quote.monthly_subtotal_inr, locale)}/mo</strong>
            </p>
            <p className="text-[#4A4958]">
              {t("configurator.recurringAddons")}:{" "}
              <strong>{formatInr(quote.extras_monthly_inr, locale)}/mo</strong>
            </p>
          </div>
        </div>

        {instr.instructions ? (
          <div className="rounded-xl border border-[#C4B5FD] bg-[#F4F0FF] p-4 text-xs space-y-1.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
              {t("portal.paymentInstructionsHeading")} ({instr.method || t("portal.manualPaymentFallback")})
            </p>
            <p className="font-semibold text-[#111018]">
              {t("portal.amountPayable")}: {formatInr(instr.amount_payable_inr ?? quote.first_month_total_inr, locale)}
              {instr.deadline ? ` · ${t("portal.deadlineLabel")}: ${instr.deadline}` : ""}
            </p>
            <p className="whitespace-pre-line text-[#111018]">{instr.instructions}</p>
          </div>
        ) : null}

        {quote.status === "cancelled" && quote.cancelled_reason ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
            <strong>{t("portal.cancellationReasonLabel")}:</strong> {quote.cancelled_reason}
          </div>
        ) : null}

        <div>
          <h2 className="font-display text-base font-bold text-[#111018]">
            {t("portal.itemizedAddonsHeading")}
          </h2>
          {items.length === 0 ? (
            <p className="mt-1 text-xs text-[#4A4958]">{t("portal.noExtraAddons")}</p>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                    <th className="py-2 pr-3">{t("portal.serviceCol")}</th>
                    <th className="py-2 px-3">{t("admin.billingCol")}</th>
                    <th className="py-2 px-3">{t("admin.qtyCol")}</th>
                    <th className="py-2 px-3">{t("admin.unitPriceCol")}</th>
                    <th className="py-2 pl-3 text-right">{t("portal.lineTotalCol")}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(
                    (item: {
                      id: string;
                      service_name: string;
                      billing_type: string;
                      quantity: number;
                      unit_price_inr: number;
                      line_total_inr: number;
                    }) => (
                      <tr key={item.id} className="border-b border-[#E6E4F0]/60">
                        <td className="py-2.5 pr-3 font-medium text-[#111018]">
                          {item.service_name}
                        </td>
                        <td className="py-2.5 px-3 text-[#4A4958]">{item.billing_type}</td>
                        <td className="py-2.5 px-3">{item.quantity}</td>
                        <td className="py-2.5 px-3">{formatInr(item.unit_price_inr, locale)}</td>
                        <td className="py-2.5 pl-3 text-right font-semibold text-[#6D28D9]">
                          {item.billing_type === "custom_quote"
                            ? t("portal.asQuoted")
                            : formatInr(item.line_total_inr, locale)}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">{t("portal.firstPaymentStarkven")}</p>
            <p className="mt-1 font-display text-xl font-bold text-[#111018]">
              {formatInr(quote.first_month_total_inr, locale)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">{t("admin.recurringMonthlyLabel")}</p>
            <p className="mt-1 font-display text-xl font-bold text-[#6D28D9]">
              {formatInr(quote.ongoing_monthly_total_inr, locale)}/mo
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">{t("admin.adBudgetSeparate")}</p>
            <p className="mt-1 font-display text-xl font-bold text-[#111018]">
              {formatInr(budget.ad_budget_inr ?? 0, locale)}/mo
            </p>
          </div>
        </div>

        {history && history.length > 0 ? (
          <div className="border-t border-[#E6E4F0] pt-4">
            <h2 className="font-display text-sm font-bold text-[#111018]">
              {t("portal.statusHistoryHeading")}
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs text-[#4A4958]">
              {history.map((h) => (
                <li key={h.id}>
                  <span className="font-mono font-semibold text-[#111018]">
                    {h.new_status}
                  </span>{" "}
                  — {h.note} ({new Date(h.created_at).toLocaleString(locale)})
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <QuotationDecisionPanel
        quotationId={quote.id}
        currentStatus={quote.status}
        paymentStatus={quote.payment_status}
        quoteValidUntil={(quote as { quote_valid_until?: string | null }).quote_valid_until}
        customerDecision={(quote as { customer_decision?: string | null }).customer_decision}
        customerDecisionNote={(quote as { customer_decision_note?: string | null }).customer_decision_note}
      />
    </div>
  );
}
