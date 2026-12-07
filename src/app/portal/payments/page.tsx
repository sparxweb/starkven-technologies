import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { formatInr } from "@/lib/billing/status";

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

  const [{ lang, locale, t }, { data: payments }] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("payment_records")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const isFr = lang === "fr";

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

      {payments && payments.length > 0 ? (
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
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-[#E6E4F0]/60">
                  <td className="py-2.5 pr-3">
                    {new Date(p.payment_date).toLocaleDateString(locale)}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-emerald-700">
                    {formatInr(p.amount_received_inr, locale)}
                  </td>
                  <td className="py-2.5 px-3">{p.payment_method}</td>
                  <td className="py-2.5 px-3 font-mono">{p.payment_reference || "—"}</td>
                  <td className="py-2.5 pl-3 text-right">
                    <Link
                      href={`/portal/projects/${p.quotation_id}`}
                      className="font-semibold text-[#6D28D9] hover:underline"
                    >
                      {isFr ? "Voir le projet" : "View Project"}
                    </Link>
                  </td>
                </tr>
              ))}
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
