import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { getConfiguredGooglePaymentFormUrl } from "@/lib/payments/google-form";
import {
  AdminQuotationActions,
  type PaymentLedgerRecordView,
  type PaymentSubmissionAdminView,
} from "@/components/admin/AdminQuotationActions";
import {
  AdminMilestonesManager,
  type ActivityLogRecordView,
  type InternalNoteRecordView,
  type ProjectRecordView,
} from "@/components/admin/AdminMilestonesManager";
import type { MilestoneItemRecord, MilestoneRecord } from "@/lib/projects/milestones";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";
import { getServerTranslator } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Admin Quotation Detail",
  robots: { index: false, follow: false },
};

export default async function AdminQuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { lang, locale, t } = await getServerTranslator();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ data: quote, error: quoteErr }, histRes, invRes, logRes] =
    await Promise.all([
      supabase
        .from("quotation_requests")
        .select("*, quotation_items(*)")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("quotation_status_history")
        .select("*")
        .eq("quotation_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("invoices")
        .select("*")
        .eq("quotation_id", id)
        .maybeSingle(),
      supabase
        .from("email_delivery_logs")
        .select("*")
        .eq("quotation_id", id)
        .order("created_at", { ascending: false }),
    ]);

  if (quoteErr) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
        Unable to load quotation record from database. Please refresh or verify Supabase connectivity.
      </div>
    );
  }

  if (!quote) {
    notFound();
  }

  const history = histRes.data ?? [];
  const invoice = invRes.data ?? null;
  const emailLogs = logRes.data ?? [];
  const nonSchemaErrors = [histRes.error, invRes.error, logRes.error].filter(
    (e) => e && !isMissingSchemaError(e)
  );

  // Load Delivery Project, Milestones, Internal Notes, and Activity Logs cleanly (pre-010 tolerant)
  const { data: projectRow, error: projErr } = await supabase
    .from("projects")
    .select("*")
    .eq("quotation_id", quote.id)
    .maybeSingle();

  const migrationRequired = isMissingSchemaError(projErr);
  let initialProject: ProjectRecordView | null = null;
  let initialMilestones: Array<MilestoneRecord & { items: MilestoneItemRecord[] }> = [];
  let initialInternalNotes: InternalNoteRecordView[] = [];
  let initialActivityLogs: ActivityLogRecordView[] = [];

  if (!migrationRequired && projectRow) {
    initialProject = projectRow as ProjectRecordView;
    const [{ data: msRows }, { data: itemRows }, { data: noteRows }, { data: logRows }] =
      await Promise.all([
        supabase
          .from("project_milestones")
          .select("*")
          .eq("project_id", projectRow.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("project_milestone_items")
          .select("*")
          .eq("project_id", projectRow.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("project_internal_notes")
          .select("id, note, created_at")
          .eq("project_id", projectRow.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("project_activity_logs")
          .select("id, actor_role, event_type, summary, is_internal, created_at")
          .eq("project_id", projectRow.id)
          .order("created_at", { ascending: false })
          .limit(50),
      ]);

    const itemsByMs = new Map<string, MilestoneItemRecord[]>();
    for (const item of (itemRows ?? []) as MilestoneItemRecord[]) {
      const list = itemsByMs.get(item.milestone_id) ?? [];
      list.push(item);
      itemsByMs.set(item.milestone_id, list);
    }

    initialMilestones = ((msRows ?? []) as MilestoneRecord[]).map((m) => ({
      ...m,
      items: itemsByMs.get(m.id) ?? [],
    }));
    initialInternalNotes = (noteRows ?? []) as InternalNoteRecordView[];
    initialActivityLogs = (logRows ?? []) as ActivityLogRecordView[];
  }

  // Load historical payment submissions, verified payment ledger, and verified payment receipts
  const [subRes, recRes, receiptRes] = await Promise.all([
    supabase
      .from("payment_submissions")
      .select("*")
      .eq("quotation_id", quote.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("payment_records")
      .select("*")
      .eq("quotation_id", quote.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("payment_receipts")
      .select("id, receipt_number, verification_id, amount_received_inr, payment_date, payment_method, payment_reference, pdf_status, pdf_error, receipt_status, revoked_reason, generated_at, created_at")
      .eq("quotation_id", quote.id)
      .order("created_at", { ascending: false }),
  ]);

  if (subRes.error && !isMissingSchemaError(subRes.error)) nonSchemaErrors.push(subRes.error);
  if (recRes.error && !isMissingSchemaError(recRes.error)) nonSchemaErrors.push(recRes.error);
  if (receiptRes.error && !isMissingSchemaError(receiptRes.error)) nonSchemaErrors.push(receiptRes.error);
  const hasSecondaryQueryErrors = nonSchemaErrors.length > 0;

  const paymentSubmissions: PaymentSubmissionAdminView[] = isMissingSchemaError(subRes.error)
    ? []
    : ((subRes.data ?? []) as PaymentSubmissionAdminView[]);
  const paymentRecords: PaymentLedgerRecordView[] = isMissingSchemaError(recRes.error)
    ? []
    : ((recRes.data ?? []) as PaymentLedgerRecordView[]);
  const paymentReceipts = isMissingSchemaError(receiptRes.error)
    ? []
    : (receiptRes.data ?? []);

  const initialInstrObj =
    quote.payment_instructions_json && typeof quote.payment_instructions_json === "object"
      ? (quote.payment_instructions_json as Record<string, unknown>)
      : null;
  const defaultGoogleFormUrl =
    ((quote as { google_form_url?: string | null }).google_form_url ||
      (initialInstrObj?.google_form_url as string | null) ||
      getConfiguredGooglePaymentFormUrl()) as string;
  const manualFormSentAt =
    ((quote as { manual_form_sent_at?: string | null }).manual_form_sent_at ||
      (initialInstrObj?.manual_sent_at as string | null) ||
      null) as string | null;
  const agreedInitialPaymentInr = Number(
    (quote as { agreed_initial_payment_inr?: number | null }).agreed_initial_payment_inr ??
      initialInstrObj?.agreed_initial_payment_inr ??
      quote.first_month_total_inr ??
      0
  );

  const contact = (quote.contact_json ?? {}) as Record<string, string>;
  const business = (quote.business_json ?? {}) as Record<string, string>;
  const project = (quote.project_json ?? {}) as Record<string, string>;
  const budget = (quote.budget_json ?? {}) as Record<string, number>;
  const items = Array.isArray(quote.quotation_items) ? quote.quotation_items : [];
  const statusInfo = getPaymentStatusDisplay(quote.status, quote.payment_status, lang);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/quotations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("admin.backToQuotations")}</span>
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
              {contact.full_name || t("admin.customerFallback")} —{" "}
              {project.package_name || t("admin.customScope")}
            </h1>
            <p className="text-xs text-[#4A4958]">
              {t("admin.submittedLabel")} {new Date(quote.created_at).toLocaleString(locale)}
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
              {t("admin.customerInfoHeading")}
            </p>
            <p className="font-semibold text-[#111018]">{contact.full_name}</p>
            <p>{contact.email}</p>
            <p>{t("admin.businessLabel")}: {business.business_name || "N/A"}</p>
            <p>{t("admin.phoneLabel")}: {contact.phone || "N/A"}</p>
            {business.website_url ? <p>{t("admin.websiteLabel")}: {business.website_url}</p> : null}
            {project.notes ? <p className="pt-1">{t("admin.notesLabel")}: {project.notes}</p> : null}
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              {t("admin.pricingBreakdownHeading")}
            </p>
            <p>{t("admin.packageSetup")}: {formatInr(quote.one_time_subtotal_inr, locale)}</p>
            <p>{t("admin.oneTimeAddons")}: {formatInr(quote.extras_one_time_inr, locale)}</p>
            <p>{t("admin.packageMonthly")}: {formatInr(quote.monthly_subtotal_inr, locale)}/mo</p>
            <p>{t("admin.monthlyAddons")}: {formatInr(quote.extras_monthly_inr, locale)}/mo</p>
            <p className="pt-1 font-bold text-[#111018]">
              {t("admin.firstPaymentLabel")}: {formatInr(quote.first_month_total_inr, locale)}
            </p>
            <p className="font-bold text-[#6D28D9]">
              {t("admin.recurringMonthlyLabel")}: {formatInr(quote.ongoing_monthly_total_inr, locale)}/mo
            </p>
            <p>{t("admin.adBudgetSeparate")}: {formatInr(budget.ad_budget_inr ?? 0, locale)}/mo</p>
          </div>
        </div>

        {items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                  <th className="py-2 pr-3">{t("admin.addonCol")}</th>
                  <th className="py-2 px-3">{t("admin.billingCol")}</th>
                  <th className="py-2 px-3">{t("admin.qtyCol")}</th>
                  <th className="py-2 px-3">{t("admin.unitPriceCol")}</th>
                  <th className="py-2 pl-3 text-right">{t("admin.subtotalCol")}</th>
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
                      <td className="py-2 pr-3 font-medium">{item.service_name}</td>
                      <td className="py-2 px-3">{item.billing_type}</td>
                      <td className="py-2 px-3">{item.quantity}</td>
                      <td className="py-2 px-3">{formatInr(item.unit_price_inr, locale)}</td>
                      <td className="py-2 pl-3 text-right font-semibold text-[#6D28D9]">
                        {formatInr(item.line_total_inr, locale)}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <AdminQuotationActions
        quotationId={quote.id}
        quoteRef={quote.quote_ref}
        customerName={contact.full_name || "Customer"}
        customerEmail={contact.email || ""}
        defaultAmountInr={quote.first_month_total_inr}
        agreedInitialPaymentInr={agreedInitialPaymentInr}
        totalVerifiedPaidInr={Number((quote as { total_verified_paid_inr?: number }).total_verified_paid_inr || 0)}
        currentStatus={quote.status}
        currentPaymentStatus={quote.payment_status}
        defaultGoogleFormUrl={defaultGoogleFormUrl}
        manualFormSentAt={manualFormSentAt}
        existingInstructionsText={
          typeof initialInstrObj?.instructions === "string" ? initialInstrObj.instructions : ""
        }
        projectStatus={initialProject?.status ?? null}
        projectStartDate={
          typeof (initialProject as { start_date?: string | null } | null)?.start_date === "string"
            ? (initialProject as { start_date?: string | null }).start_date ?? null
            : null
        }
        emailLogs={emailLogs ?? []}
        paymentSubmissions={paymentSubmissions}
        paymentRecords={paymentRecords}
        paymentReceipts={paymentReceipts}
        loadWarning={
          hasSecondaryQueryErrors
            ? "One or more secondary quotation queries failed to load cleanly. Verify database permissions/connectivity."
            : null
        }
      />

      <AdminMilestonesManager
        quotationId={quote.id}
        quoteRef={quote.quote_ref}
        currentQuotationStatus={quote.status}
        currentPaymentStatus={quote.payment_status}
        migrationRequired={migrationRequired}
        initialProject={initialProject}
        initialMilestones={initialMilestones}
        initialInternalNotes={initialInternalNotes}
        initialActivityLogs={initialActivityLogs}
      />

      {history && history.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-2">
          <h3 className="font-display text-sm font-bold text-[#111018]">
            {t("admin.auditHistoryHeading")}
          </h3>
          <ul className="space-y-1 text-xs text-[#4A4958]">
            {history.map((h) => (
              <li key={h.id}>
                <span className="font-mono font-semibold text-[#111018]">
                  [{h.actor_role}] {h.new_status}
                </span>{" "}
                — {h.note} ({new Date(h.created_at).toLocaleString(locale)})
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
