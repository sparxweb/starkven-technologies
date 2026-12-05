import type { Metadata } from "next";
import Link from "next/link";
import { FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatInr } from "@/lib/billing/status";

export const metadata: Metadata = {
  title: "Admin Paid Invoices",
  robots: { index: false, follow: false },
};

export default async function AdminInvoicesPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: invoices } = await supabase
    .from("invoices")
    .select("*")
    .order("issued_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <h1 className="font-display text-2xl font-bold text-[#111018]">
          Issued Paid Receipts &amp; Invoices
        </h1>
        <p className="text-xs text-[#4A4958]">
          Every paid receipt carries a unique 6-character Billing ID.
        </p>
      </div>

      {invoices && invoices.length > 0 ? (
        <div className="space-y-3">
          {invoices.map((inv) => {
            const snap = (inv.client_snapshot_json ?? {}) as {
              contact?: { full_name?: string; email?: string };
            };
            return (
              <article
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white p-5"
              >
                <div className="space-y-1">
                  <p className="font-mono text-xs font-bold text-emerald-700">
                    {inv.billing_id} · {inv.quote_ref}
                  </p>
                  <p className="font-semibold text-sm text-[#111018]">
                    {snap.contact?.full_name || "Customer"} ({snap.contact?.email || "—"})
                  </p>
                  <p className="text-xs text-[#4A4958]">
                    Received: <strong>{formatInr(inv.amount_received_inr)}</strong> · Date:{" "}
                    {inv.payment_date} · Method: {inv.payment_method}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/admin/quotations/${inv.quotation_id}`}
                    className="rounded-full border border-[#D1CCE6] px-4 py-2 text-xs font-semibold text-[#111018]"
                  >
                    Quotation
                  </Link>
                  <a
                    href={`/api/portal/invoices/${inv.id}/pdf`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Receipt PDF</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          No paid invoices issued yet.
        </div>
      )}
    </div>
  );
}
