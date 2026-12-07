import type { Metadata } from "next";
import Link from "next/link";
import { FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { formatInr } from "@/lib/billing/status";

export const metadata: Metadata = {
  title: "Paid Invoices & Receipts",
  robots: { index: false, follow: false },
};

export default async function PortalInvoicesPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ lang, locale, t }, { data: invoices }] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("invoices")
      .select("*")
      .eq("customer_id", user.id)
      .order("issued_at", { ascending: false }),
  ]);

  const isFr = lang === "fr";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          {t("portal.invoices")}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          {t("portal.invoicesTitle")}
        </h1>
        <p className="mt-1 text-xs text-[#4A4958]">{t("portal.invoicesDesc")}</p>
      </div>

      {invoices && invoices.length > 0 ? (
        <div className="space-y-4">
          {invoices.map((inv) => (
            <article
              key={inv.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white p-6"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-900">
                    {t("portal.statusPaid")} · {inv.billing_id}
                  </span>
                  <span className="font-mono text-xs text-[#4A4958]">
                    {isFr ? "Réf" : "Ref"}: {inv.quote_ref}
                  </span>
                </div>
                <p className="font-display text-lg font-bold text-[#111018]">
                  {t("admin.thAmountReceived")}: {formatInr(inv.amount_received_inr, locale)}
                </p>
                <p className="text-xs text-[#4A4958]">
                  {isFr ? "Payé le" : "Paid on"} {new Date(inv.payment_date).toLocaleDateString(locale)} ·{" "}
                  {t("admin.thMethod")}: {inv.payment_method || (isFr ? "Manuel" : "Manual")} ·{" "}
                  {t("admin.thRecurring")}: {formatInr(inv.recurring_monthly_inr, locale)}
                  {t("common.perMonth")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={`/portal/invoices/${inv.id}`}
                  className="rounded-full border border-[#D1CCE6] px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
                >
                  {isFr ? "Voir le reçu" : "View Receipt"}
                </Link>
                <a
                  href={`/api/portal/invoices/${inv.id}/pdf`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                >
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("portal.downloadReceipt")}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          {t("portal.noInvoices")}
        </div>
      )}
    </div>
  );
}
