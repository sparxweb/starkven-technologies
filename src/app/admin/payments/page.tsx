import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatInr } from "@/lib/billing/status";

export const metadata: Metadata = {
  title: "Admin Payments",
  robots: { index: false, follow: false },
};

export default async function AdminPaymentsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: payments } = await supabase
    .from("payment_records")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  const totalConfirmed = (payments ?? []).reduce(
    (sum, p) => sum + Number(p.amount_received_inr || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111018]">
            Verified Payment Records
          </h1>
          <p className="text-xs text-[#4A4958]">
            Manual payments verified by STARKVEN managers.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#4A4958]">Total Confirmed Revenue</p>
          <p className="font-display text-2xl font-bold text-emerald-700">
            {formatInr(totalConfirmed)}
          </p>
        </div>
      </div>

      {payments && payments.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">Payment Date</th>
                <th className="py-2 px-3">Amount Received</th>
                <th className="py-2 px-3">Method</th>
                <th className="py-2 px-3">Reference</th>
                <th className="py-2 pl-3 text-right">Quotation</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-[#E6E4F0]/60">
                  <td className="py-2.5 pr-3">{p.payment_date}</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-700">
                    {formatInr(p.amount_received_inr)}
                  </td>
                  <td className="py-2.5 px-3">{p.payment_method}</td>
                  <td className="py-2.5 px-3 font-mono">{p.payment_reference || "—"}</td>
                  <td className="py-2.5 pl-3 text-right">
                    <Link
                      href={`/admin/quotations/${p.quotation_id}`}
                      className="font-semibold text-[#6D28D9] hover:underline"
                    >
                      View Quotation
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          No confirmed payments recorded yet.
        </div>
      )}
    </div>
  );
}
