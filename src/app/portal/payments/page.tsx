import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { formatInr } from "@/lib/billing/status";
import { maskPaymentReference } from "@/lib/payments/state-machine";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";

export const metadata: Metadata = {
  title: "My Payments",
  robots: { index: false, follow: false },
};

export default async function PortalPaymentsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ lang, locale, t }, payRes] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("payment_records")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const isFr = lang === "fr";
  const payments = payRes.data ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          {t("portal.paymentsTitle")}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          {t("portal.paymentsTitle")}
        </h1>
        <p className="mt-1 text-xs text-[#4A4958]">{t("portal.paymentsDesc")}</p>
      </div>

      {payRes.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {isFr
                ? "Impossible de charger votre historique de paiements."
                : "Unable to load your payment records."}
            </p>
            <p className="mt-0.5 text-[11px]">
              {sanitizeApiErrorMessage(payRes.error, "Please try again shortly.")}
            </p>
          </div>
        </div>
      ) : payments.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">{t("admin.thPaymentDate")}</th>
                <th className="py-2 px-3">{t("admin.thAmountReceived")}</th>
                <th className="py-2 px-3">{t("admin.thMethod")}</th>
                <th className="py-2 px-3">{t("admin.thReference")}</th>
                <th className="py-2 pl-3 text-right">{t("portal.projects")}</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => {
                const isRefund = (p as { record_type?: string }).record_type === "refund";
                return (
                  <tr key={p.id} className="border-b border-[#E6E4F0]/60">
                    <td className="py-2.5 pr-3">
                      {new Date(p.payment_date).toLocaleDateString(locale)}
                    </td>
                    <td
                      className={`py-2.5 px-3 font-bold ${
                        isRefund ? "text-slate-700" : "text-emerald-700"
                      }`}
                    >
                      {isRefund
                        ? `-${formatInr(p.amount_received_inr, locale)}`
                        : formatInr(p.amount_received_inr, locale)}
                    </td>
                    <td className="py-2.5 px-3">
                      {isRefund ? `REFUND · ${p.payment_method}` : p.payment_method}
                    </td>
                    <td className="py-2.5 px-3 font-mono">
                      {p.payment_reference ? maskPaymentReference(p.payment_reference) : "—"}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <Link
                        href={`/portal/projects/${p.quotation_id}`}
                        className="font-semibold text-[#6D28D9] hover:underline"
                      >
                        {isFr ? "Voir le projet" : "View Project"}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          {t("portal.noPayments")}
        </div>
      )}
    </div>
  );
}
