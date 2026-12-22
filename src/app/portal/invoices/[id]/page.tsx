import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatInr } from "@/lib/billing/status";
import { getServerTranslator } from "@/lib/i18n/server";
import { maskPaymentReference } from "@/lib/payments/state-machine";
import { BrandLogo } from "@/components/brand/BrandLogo";

export const metadata: Metadata = {
  title: "Paid Receipt",
  robots: { index: false, follow: false },
};

export default async function PortalInvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { locale, t } = await getServerTranslator();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: inv } = await supabase
    .from("invoices")
    .select("*, invoice_items(*)")
    .eq("id", id)
    .eq("customer_id", user.id)
    .maybeSingle();

  if (!inv) {
    notFound();
  }

  const snapshot = (inv.client_snapshot_json ?? {}) as {
    contact?: Record<string, string>;
    business?: Record<string, string>;
  };
  const items = Array.isArray(inv.invoice_items) ? inv.invoice_items : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/portal/invoices"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("portal.backToInvoices")}</span>
        </Link>
        <a
          href={`/api/portal/invoices/${inv.id}/pdf`}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("portal.downloadReceipt")}</span>
        </a>
      </div>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E4F0] pb-4">
          <div className="space-y-2">
            <BrandLogo size="xs" />
            <p className="font-mono text-xs font-bold text-emerald-700">
              {t("portal.billingIdPrefix")}: {inv.billing_id}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
              {t("portal.paidReceiptTitle")}
            </h1>
            <p className="text-xs text-[#4A4958]">
              {t("portal.quotationRefPrefix")}: {inv.quote_ref} · {t("portal.paymentDateLabel")}:{" "}
              {inv.payment_date}
            </p>
          </div>
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1 font-mono text-xs font-bold uppercase text-emerald-900">
            {t("portal.statusPaid")}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-xs">
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              {t("portal.billedToHeading")}
            </p>
            <p className="font-semibold text-[#111018]">
              {snapshot.contact?.full_name || t("admin.customerFallback")}
            </p>
            <p className="text-[#4A4958]">{snapshot.contact?.email}</p>
            {snapshot.business?.business_name ? (
              <p className="text-[#4A4958]">{snapshot.business.business_name}</p>
            ) : null}
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              {t("portal.paymentVerificationHeading")}
            </p>
            <p className="text-[#111018]">
              {t("portal.amountReceivedLabel")}:{" "}
              <strong>{formatInr(inv.amount_received_inr, locale)}</strong>
            </p>
            <p className="text-[#4A4958]">{t("portal.methodLabel")}: {inv.payment_method}</p>
            {inv.payment_reference ? (
              <p className="text-[#4A4958]">
                {t("portal.referenceLabel")}: {maskPaymentReference(inv.payment_reference)}
              </p>
            ) : null}
            <p className="text-[#4A4958]">
              {t("portal.futureRecurringMonthly")}:{" "}
              <strong>{formatInr(inv.recurring_monthly_inr, locale)}/mo</strong>
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">{t("portal.itemCol")}</th>
                <th className="py-2 px-3">{t("admin.billingCol")}</th>
                <th className="py-2 px-3">{t("admin.qtyCol")}</th>
                <th className="py-2 pl-3 text-right">{t("portal.amountCol")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map(
                (item: {
                  id: string;
                  item_name: string;
                  billing_type: string;
                  quantity: number;
                  line_total_inr: number;
                }) => (
                  <tr key={item.id} className="border-b border-[#E6E4F0]/60">
                    <td className="py-2.5 pr-3 font-medium text-[#111018]">
                      {item.item_name}
                    </td>
                    <td className="py-2.5 px-3 text-[#4A4958]">{item.billing_type}</td>
                    <td className="py-2.5 px-3">{item.quantity}</td>
                    <td className="py-2.5 pl-3 text-right font-semibold text-[#111018]">
                      {formatInr(item.line_total_inr, locale)}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
