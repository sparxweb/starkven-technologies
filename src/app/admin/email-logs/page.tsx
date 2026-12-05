import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Email Logs",
  robots: { index: false, follow: false },
};

export default async function AdminEmailLogsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: logs } = await supabase
    .from("email_delivery_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <h1 className="font-display text-2xl font-bold text-[#111018]">
          Transactional Email Delivery Logs
        </h1>
        <p className="text-xs text-[#4A4958]">
          Persistent audit trail of sent, failed, and unconfigured Resend deliveries.
        </p>
      </div>

      {logs && logs.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 px-3">Type</th>
                <th className="py-2 px-3">Recipient</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Details / Error</th>
                <th className="py-2 pl-3 text-right">Quotation</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-[#E6E4F0]/60">
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString("en-IN")}
                  </td>
                  <td className="py-2.5 px-3 font-mono">{log.email_type}</td>
                  <td className="py-2.5 px-3">{log.recipient_email}</td>
                  <td className="py-2.5 px-3 font-semibold">{log.status}</td>
                  <td className="py-2.5 px-3 text-[#4A4958]">
                    {log.provider_message_id || log.error_message || "—"}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    {log.quotation_id ? (
                      <Link
                        href={`/admin/quotations/${log.quotation_id}`}
                        className="font-semibold text-[#6D28D9] hover:underline"
                      >
                        Open
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          No email logs recorded yet.
        </div>
      )}
    </div>
  );
}
