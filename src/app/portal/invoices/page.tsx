import type { Metadata } from "next";
import Link from "next/link";
import { FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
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

  const { data: invoices } = await supabase
    .from("invoices")
    .select("*")
    .eq("customer_id", user.id)
    .order("issued_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          Verified Payments
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          Paid Invoices &amp; Receipts
        </h1>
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
                    PAID · {inv.billing_id}
                  </span>
                  <span className="font-mono text-xs text-[#4A4958]">
                    Ref: {inv.quote_ref}
                  </span>
                </div>
                <p className="font-display text-lg font-bold text-[#111018]">
                  Amount Received: {formatInr(inv.amount_received_inr)}
                </p>
                <p className="text-xs text-[#4A4958]">
                  Paid on {inv.payment_date} · Method: {inv.payment_method || "Manual"} ·
                  Next Recurring: {formatInr(inv.recurring_monthly_inr)}/mo
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={`/portal/invoices/${inv.id}`}
                  className="rounded-full border border-[#D1CCE6] px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
                >
                  View Receipt
                </Link>
                <a
                  href={`/api/portal/invoices/${inv.id}/pdf`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                >
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          No paid receipts yet. Receipts appear here once STARKVEN verifies your payment.
        </div>
      )}
    </div>
  );
}
