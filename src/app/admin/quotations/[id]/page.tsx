import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminQuotationActions } from "@/components/admin/AdminQuotationActions";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";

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
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ data: quote }, { data: history }, { data: invoice }, { data: emailLogs }] =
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

  if (!quote) {
    notFound();
  }

  const contact = (quote.contact_json ?? {}) as Record<string, string>;
  const business = (quote.business_json ?? {}) as Record<string, string>;
  const project = (quote.project_json ?? {}) as Record<string, string>;
  const budget = (quote.budget_json ?? {}) as Record<string, number>;
  const items = Array.isArray(quote.quotation_items) ? quote.quotation_items : [];
  const statusInfo = getPaymentStatusDisplay(quote.status, quote.payment_status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/quotations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to All Quotations</span>
        </Link>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={`/api/portal/quotations/${quote.id}/pdf`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Quotation PDF</span>
          </a>
          {invoice ? (
            <a
              href={`/api/portal/invoices/${invoice.id}/pdf`}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Paid Receipt ({invoice.billing_id})</span>
            </a>
          ) : null}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E4F0] pb-4">
          <div>
            <p className="font-mono text-xs font-bold text-[#6D28D9]">{quote.quote_ref}</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
              {contact.full_name || "Customer"} — {project.package_name || "Custom Scope"}
            </h1>
            <p className="text-xs text-[#4A4958]">
              Submitted {new Date(quote.created_at).toLocaleString("en-IN")}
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
              Customer Info
            </p>
            <p className="font-semibold text-[#111018]">{contact.full_name}</p>
            <p>{contact.email}</p>
            <p>Business: {business.business_name || "N/A"}</p>
            <p>WhatsApp/Phone: {contact.phone || "N/A"}</p>
            {business.website_url ? <p>Website: {business.website_url}</p> : null}
            {project.notes ? <p className="pt-1">Notes: {project.notes}</p> : null}
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              Pricing Breakdown
            </p>
            <p>Package Setup: {formatInr(quote.one_time_subtotal_inr)}</p>
            <p>One-Time Add-Ons: {formatInr(quote.extras_one_time_inr)}</p>
            <p>Package Monthly: {formatInr(quote.monthly_subtotal_inr)}/mo</p>
            <p>Monthly Add-Ons: {formatInr(quote.extras_monthly_inr)}/mo</p>
            <p className="pt-1 font-bold text-[#111018]">
              First Payment: {formatInr(quote.first_month_total_inr)}
            </p>
            <p className="font-bold text-[#6D28D9]">
              Recurring Monthly: {formatInr(quote.ongoing_monthly_total_inr)}/mo
            </p>
            <p>Meta Ad Budget (Separate): {formatInr(budget.ad_budget_inr ?? 0)}/mo</p>
          </div>
        </div>

        {items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                  <th className="py-2 pr-3">Add-On</th>
                  <th className="py-2 px-3">Billing</th>
                  <th className="py-2 px-3">Qty</th>
                  <th className="py-2 px-3">Unit Price</th>
                  <th className="py-2 pl-3 text-right">Subtotal</th>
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
                      <td className="py-2 px-3">{formatInr(item.unit_price_inr)}</td>
                      <td className="py-2 pl-3 text-right font-semibold text-[#6D28D9]">
                        {formatInr(item.line_total_inr)}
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
        defaultAmountInr={quote.first_month_total_inr}
        currentStatus={quote.status}
        currentPaymentStatus={quote.payment_status}
        existingInstructions={quote.payment_instructions_json}
        emailLogs={emailLogs ?? []}
      />

      {history && history.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-2">
          <h3 className="font-display text-sm font-bold text-[#111018]">
            Audit History
          </h3>
          <ul className="space-y-1 text-xs text-[#4A4958]">
            {history.map((h) => (
              <li key={h.id}>
                <span className="font-mono font-semibold text-[#111018]">
                  [{h.actor_role}] {h.new_status}
                </span>{" "}
                — {h.note} ({new Date(h.created_at).toLocaleString("en-IN")})
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
