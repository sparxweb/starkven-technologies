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
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { resolveGooglePaymentFormUrl } from "@/lib/payments/google-form";
import { maskPaymentReference } from "@/lib/payments/state-machine";
import { PortalPaymentInstructionsCard } from "@/components/portal/PortalPaymentInstructionsCard";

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

  const [{ data: quote }, { data: history }, { data: invoice }, subRes] = await Promise.all([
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
    supabase
      .from("payment_submissions")
      .select("*")
      .eq("quotation_id", id)
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  interface HistoricalSubmissionRow {
    id: string;
    reported_amount_inr: number;
    payment_method: string;
    payment_date: string;
    utr_reference: string;
    verification_status: string;
    rejection_reason: string;
    created_at: string;
  }

  const submissions: HistoricalSubmissionRow[] = isMissingSchemaError(subRes.error)
    ? []
    : ((subRes.data ?? []) as HistoricalSubmissionRow[]);

  if (!quote) {
    notFound();
  }

  const contact = (quote.contact_json ?? {}) as Record<string, string>;
  const business = (quote.business_json ?? {}) as Record<string, string>;
  const project = (quote.project_json ?? {}) as Record<string, string>;
  const budget = (quote.budget_json ?? {}) as Record<string, number>;
  const instr = (quote.payment_instructions_json ?? {}) as {
    version?: number;
    method?: string;
    instructions?: string;
    amount_payable_inr?: number;
    agreed_initial_payment_inr?: number;
    google_form_url?: string | null;
    qr_image_url?: string | null;
    deadline?: string | null;
    sent_at?: string | null;
    details?: import("@/lib/email/quotations").StructuredPaymentDetails | null;
  };
  const resolvedAmountPayable = Number(
    (quote as { agreed_initial_payment_inr?: number | null }).agreed_initial_payment_inr ??
      instr.agreed_initial_payment_inr ??
      instr.amount_payable_inr ??
      Math.max(
        0,
        Number(quote.first_month_total_inr || 0) -
          Number((quote as { total_verified_paid_inr?: number }).total_verified_paid_inr || 0)
      )
  );
  const portalQrSrc =
    ((quote as { payment_qr_image_url?: string | null }).payment_qr_image_url ||
      instr.qr_image_url ||
      null) as string | null;
  const isApprovedOrIssued =
    Boolean(instr.instructions) ||
    Boolean((quote as { google_form_url?: string | null }).google_form_url) ||
    quote.status === "APPROVED" ||
    (quote as { customer_decision?: string | null }).customer_decision === "approved" ||
    quote.status === "payment_instructions_sent";
  const isLockedOrPaid =
    quote.status === "cancelled" ||
    quote.status === "REJECTED" ||
    quote.status === "EXPIRED" ||
    quote.payment_status === "paid" ||
    quote.payment_status === "verified_paid" ||
    quote.payment_status === "refunded";
  const mergedPaymentDetails = instr.details ?? null;
  const googleForm = resolveGooglePaymentFormUrl(
    {
      quoteRef: quote.quote_ref,
      customerName: contact.full_name,
      customerEmail: contact.email,
      businessName: business.business_name,
      amountDueInr: resolvedAmountPayable,
    },
    ((quote as { google_form_url?: string | null }).google_form_url ||
      instr.google_form_url ||
      null) as string | null
  );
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

        {isApprovedOrIssued && !isLockedOrPaid ? (
          <PortalPaymentInstructionsCard
            heading={t("portal.paymentInstructionsHeading")}
            amountLabel={t("portal.amountPayable")}
            deadlineLabel={t("portal.deadlineLabel")}
            fallbackMethodLabel={t("portal.manualPaymentFallback")}
            locale={locale}
            quoteRef={quote.quote_ref}
            customerName={contact.full_name || t("admin.customerFallback")}
            businessName={business.business_name}
            packageName={project.package_name || t("admin.customScope")}
            totalQuotationInr={Number(quote.first_month_total_inr || 0)}
            amountPayableInr={resolvedAmountPayable}
            method={instr.method || "Google Form + Manual Verification"}
            deadline={instr.deadline}
            version={instr.version}
            sentAt={instr.sent_at}
            instructions={
              instr.instructions ||
              `Complete your payment of ₹${resolvedAmountPayable.toLocaleString("en-IN")} using the STARKVEN instructions above and submit your transaction reference using the Submit Payment Details button below.`
            }
            details={mergedPaymentDetails}
            qrImageSrc={portalQrSrc}
            qrLabel={null}
            googleFormUrl={googleForm.prefilledUrl}
            googleFormConfigured={googleForm.configured}
            googleFormWarning={googleForm.reason}
            isPaid={Boolean(invoice)}
          />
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

      {submissions.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#111018]">
            Historical Payment Submissions ({submissions.length})
          </h2>
          <div className="space-y-2 text-xs">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-3.5 py-2.5"
              >
                <div>
                  <span className="font-semibold text-[#111018]">
                    {formatInr(sub.reported_amount_inr, locale)}
                  </span>{" "}
                  · {sub.payment_method} · {sub.payment_date} ·{" "}
                  <span className="font-mono">{maskPaymentReference(sub.utr_reference)}</span>
                  {sub.rejection_reason ? (
                    <p className="mt-1 text-rose-700">{sub.rejection_reason}</p>
                  ) : null}
                </div>
                <span className="rounded-full border border-[#D1CCE6] bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111018]">
                  {sub.verification_status}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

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
