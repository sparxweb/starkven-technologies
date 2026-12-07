import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { CustomerProjectRealtimeSync } from "@/components/portal/CustomerProjectRealtimeSync";
import {
  CustomerMilestonesView,
  type CustomerProjectCardData,
} from "@/components/portal/CustomerMilestonesView";
import {
  sanitizeCustomerProjectView,
  type MilestoneItemRecord,
  type MilestoneRecord,
} from "@/lib/projects/milestones";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";
import { getServerTranslator } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Project Details",
  robots: { index: false, follow: false },
};

export default async function PortalProjectDetailPage({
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

  const [{ data: quote }, { data: invoice }] = await Promise.all([
    supabase
      .from("quotation_requests")
      .select("*, quotation_items(*)")
      .eq("id", id)
      .eq("customer_id", user.id)
      .maybeSingle(),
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

  const { data: deliveryRow, error: delErr } = await supabase
    .from("projects")
    .select("id, project_ref, quotation_id, customer_id, title, package_name, status, start_date, target_end_date, customer_summary, created_at")
    .eq("quotation_id", quote.id)
    .eq("customer_id", user.id)
    .maybeSingle();

  let projectCards: CustomerProjectCardData[] = [];
  if (!isMissingSchemaError(delErr) && deliveryRow) {
    const [{ data: msRows }, { data: itemRows }, { data: logRows }] = await Promise.all([
      supabase
        .from("project_milestones")
        .select("*")
        .eq("project_id", deliveryRow.id)
        .eq("customer_id", user.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("project_milestone_items")
        .select("*")
        .eq("project_id", deliveryRow.id)
        .eq("customer_id", user.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("project_activity_logs")
        .select("id, summary, created_at")
        .eq("project_id", deliveryRow.id)
        .eq("customer_id", user.id)
        .eq("is_internal", false)
        .order("created_at", { ascending: false })
        .limit(40),
    ]);

    const itemsByMs = new Map<string, MilestoneItemRecord[]>();
    for (const item of (itemRows ?? []) as MilestoneItemRecord[]) {
      const list = itemsByMs.get(item.milestone_id) ?? [];
      list.push(item);
      itemsByMs.set(item.milestone_id, list);
    }

    const safe = sanitizeCustomerProjectView(deliveryRow);
    projectCards = [
      {
        id: String(safe.id),
        project_ref: String(safe.project_ref),
        quotation_id: String(safe.quotation_id),
        title: String(safe.title),
        package_name: String(safe.package_name || ""),
        status: String(safe.status),
        start_date: safe.start_date ? String(safe.start_date) : null,
        target_end_date: safe.target_end_date ? String(safe.target_end_date) : null,
        customer_summary: String(safe.customer_summary || ""),
        milestones: ((msRows ?? []) as MilestoneRecord[]).map((m) => ({
          ...m,
          items: itemsByMs.get(m.id) ?? [],
        })),
        activityLogs: logRows ?? [],
      },
    ];
  }

  const project = (quote.project_json ?? {}) as { package_name?: string; notes?: string };
  const budget = (quote.budget_json ?? {}) as { ad_budget_inr?: number };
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
      <CustomerProjectRealtimeSync quotationId={quote.id} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/portal/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("portal.backToProjects")}</span>
        </Link>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={`/api/portal/quotations/${quote.id}/pdf`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("admin.downloadQuotationPdf")}</span>
          </a>
          {invoice ? (
            <a
              href={`/api/portal/invoices/${invoice.id}/pdf`}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("admin.downloadPaidReceipt")} ({invoice.billing_id})</span>
            </a>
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
              {t("admin.submittedLabel")} {new Date(quote.created_at).toLocaleString(locale)} ·{" "}
              {t("portal.projectStatusLabel")}: <span className="font-mono">{quote.status}</span>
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

        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">{t("portal.firstMonthAmount")}</p>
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

        {instr.instructions && !invoice ? (
          <div className="rounded-xl border border-[#C4B5FD] bg-[#F4F0FF] p-4 text-xs space-y-1">
            <p className="font-mono font-bold uppercase text-[#6D28D9]">
              {t("portal.paymentInstructionsHeading")} ({instr.method || t("portal.manualPaymentFallback")})
            </p>
            <p className="font-semibold text-[#111018]">
              {t("portal.amountPayable")}: {formatInr(instr.amount_payable_inr ?? quote.first_month_total_inr, locale)}
              {instr.deadline ? ` · ${t("portal.deadlineLabel")}: ${instr.deadline}` : ""}
            </p>
            <p className="whitespace-pre-line">{instr.instructions}</p>
          </div>
        ) : null}

        {invoice ? (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-950 space-y-1">
            <p className="font-mono font-bold uppercase">
              {t("portal.paymentConfirmedPrefix")} · {t("portal.billingIdPrefix")}: {invoice.billing_id}
            </p>
            <p>
              {t("portal.verifiedAmountReceived")}:{" "}
              <strong>{formatInr(invoice.amount_received_inr, locale)}</strong> ({invoice.payment_date} ·{" "}
              {invoice.payment_method}
              {invoice.payment_reference ? ` · Ref: ${invoice.payment_reference}` : ""}).
            </p>
          </div>
        ) : null}

        <div>
          <h2 className="font-display text-base font-bold text-[#111018]">
            {t("portal.itemizedQuotationHeading")}
          </h2>
          {items.length === 0 ? (
            <p className="mt-1 text-xs text-[#4A4958]">{t("portal.basePackageOnly")}</p>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                    <th className="py-2 pr-3">{t("portal.serviceAddonCol")}</th>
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
                        <td className="py-2.5 pr-3 font-medium">{item.service_name}</td>
                        <td className="py-2.5 px-3">{item.billing_type}</td>
                        <td className="py-2.5 px-3">{item.quantity}</td>
                        <td className="py-2.5 px-3">{formatInr(item.unit_price_inr, locale)}</td>
                        <td className="py-2.5 pl-3 text-right font-semibold text-[#6D28D9]">
                          {formatInr(item.line_total_inr, locale)}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {projectCards.length > 0 ? (
        <CustomerMilestonesView projects={projectCards} />
      ) : null}
    </div>
  );
}
