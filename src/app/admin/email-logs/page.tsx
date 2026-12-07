import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EmailRetryButton } from "@/components/admin/EmailRetryButton";

export const metadata: Metadata = {
  title: "Admin Email Logs",
  robots: { index: false, follow: false },
};

export default async function AdminEmailLogsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const statusFilter =
    typeof params.status === "string" ? params.status.trim().toLowerCase() : "all";
  const qSearch = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: logs } = await supabase
    .from("email_delivery_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  const filtered = (logs ?? []).filter((log) => {
    if (statusFilter !== "all" && String(log.status).toLowerCase() !== statusFilter) {
      return false;
    }
    if (qSearch) {
      const hay = [
        log.email_type,
        log.recipient_email,
        log.provider_message_id,
        log.error_message,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }
    return true;
  });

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

      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-3">
        <input
          type="search"
          name="q"
          defaultValue={typeof params.q === "string" ? params.q : ""}
          placeholder="Recipient, email type, or error..."
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        />
        <select
          name="status"
          defaultValue={statusFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="sent">sent</option>
          <option value="failed">failed</option>
          <option value="skipped_unconfigured">skipped_unconfigured</option>
        </select>
        <button
          type="submit"
          className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
        >
          Filter
        </button>
      </form>

      {filtered.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 px-3">Type</th>
                <th className="py-2 px-3">Recipient</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Details / Error</th>
                <th className="py-2 px-3">Quotation</th>
                <th className="py-2 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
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
                  <td className="py-2.5 px-3">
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
                  <td className="py-2.5 pl-3 text-right">
                    <EmailRetryButton
                      logId={log.id}
                      status={String(log.status || "")}
                      retryCount={Number(log.retry_count || 0)}
                      hasQuotation={Boolean(log.quotation_id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          No email logs match the selected filters.
        </div>
      )}
    </div>
  );
}
