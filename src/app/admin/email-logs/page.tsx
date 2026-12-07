import type { Metadata } from "next";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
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

  const [{ locale, t }, { data: logs }] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("email_delivery_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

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
          {t("admin.emailLogsHeading")}
        </h1>
        <p className="text-xs text-[#4A4958]">{t("admin.emailLogsSubtitle")}</p>
      </div>

      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-3">
        <input
          type="search"
          name="q"
          defaultValue={typeof params.q === "string" ? params.q : ""}
          placeholder={t("admin.emailLogsSearchPlaceholder")}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        />
        <select
          name="status"
          defaultValue={statusFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allStatuses")}</option>
          <option value="sent">sent</option>
          <option value="failed">failed</option>
          <option value="skipped_unconfigured">skipped_unconfigured</option>
        </select>
        <button
          type="submit"
          className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
        >
          {t("common.filter")}
        </button>
      </form>

      {filtered.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">{t("admin.thTime")}</th>
                <th className="py-2 px-3">{t("admin.thType")}</th>
                <th className="py-2 px-3">{t("admin.thRecipient")}</th>
                <th className="py-2 px-3">{t("admin.thStatus")}</th>
                <th className="py-2 px-3">{t("admin.thDetailsError")}</th>
                <th className="py-2 px-3">{t("admin.thQuotation")}</th>
                <th className="py-2 pl-3 text-right">{t("admin.thActions")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr key={log.id} className="border-b border-[#E6E4F0]/60">
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString(locale)}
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
                        {t("common.open")}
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
          {t("admin.noEmailLogsMatch")}
        </div>
      )}
    </div>
  );
}
