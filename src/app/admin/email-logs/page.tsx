import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import {
  getMaxEmailRetries,
  validateResendSenderConfig,
} from "@/lib/email/config-validator";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";
import {
  AdminEmailLogTable,
  type EmailLogRow,
} from "@/components/admin/AdminEmailLogTable";

export const metadata: Metadata = {
  title: "Admin Email Logs",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 25;

const ALLOWED_EMAIL_STATUSES = [
  "queued",
  "sending",
  "sent",
  "delivered",
  "delivery_delayed",
  "bounced",
  "failed",
  "retry_pending",
  "cancelled",
  "skipped_unconfigured",
] as const;

function buildEmailLogsUrl(params: {
  q?: string;
  status?: string;
  page?: number;
}): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.status && params.status !== "all") sp.set("status", params.status);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return qs ? `/admin/email-logs?${qs}` : "/admin/email-logs";
}

export default async function AdminEmailLogsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawStatus =
    typeof params.status === "string" ? params.status.trim().toLowerCase() : "all";
  const statusFilter =
    rawStatus === "all" ||
    (ALLOWED_EMAIL_STATUSES as readonly string[]).includes(rawStatus)
      ? rawStatus
      : "all";
  const qRaw = typeof params.q === "string" ? params.q.trim() : "";
  const safeSearch = qRaw.replace(/[,()*%]/g, " ").trim();
  const parsedPage = Number.parseInt(
    typeof params.page === "string" ? params.page : "1",
    10
  );
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("email_delivery_logs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }
  if (safeSearch.length > 0) {
    query = query.or(
      `email_type.ilike.%${safeSearch}%,recipient_email.ilike.%${safeSearch}%,provider_message_id.ilike.%${safeSearch}%,error_message.ilike.%${safeSearch}%`
    );
  }

  const [{ lang, locale, t }, logsRes] = await Promise.all([
    getServerTranslator(),
    query.range(from, to),
  ]);

  const isFr = lang === "fr";
  const senderDiagnostics = validateResendSenderConfig();
  const maxRetries = getMaxEmailRetries();
  const logs = (logsRes.data ?? []) as EmailLogRow[];
  const totalCount = logsRes.count ?? logs.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111018]">
            {t("admin.emailLogsHeading")}
          </h1>
          <p className="text-xs text-[#4A4958]">{t("admin.emailLogsSubtitle")}</p>
        </div>
        <Link
          href="/admin/settings"
          className="rounded-full border border-[#D1CCE6] px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
        >
          {isFr ? "Paramètres e-mail" : "Email Settings"}
        </Link>
      </div>

      {!senderDiagnostics.canSendToExternalCustomers ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-1">
          <p className="font-semibold">{senderDiagnostics.summary}</p>
          {senderDiagnostics.actionRequired ? (
            <p className="text-[11px]">{senderDiagnostics.actionRequired}</p>
          ) : null}
        </div>
      ) : null}

      <form className="grid gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-5 sm:grid-cols-3">
        <input
          type="search"
          name="q"
          defaultValue={qRaw}
          placeholder={t("admin.emailLogsSearchPlaceholder")}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        />
        <select
          name="status"
          defaultValue={statusFilter}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allStatuses")}</option>
          {ALLOWED_EMAIL_STATUSES.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {statusOption}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
        >
          {t("common.filter")}
        </button>
      </form>

      {logsRes.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">
              {isFr
                ? "Impossible de charger les journaux d’e-mails depuis Supabase."
                : "Unable to load email delivery logs from Supabase."}
            </p>
            <p className="text-[11px]">
              {sanitizeApiErrorMessage(
                logsRes.error,
                "Check Supabase table permissions and migrations."
              )}
            </p>
          </div>
        </div>
      ) : logs.length > 0 ? (
        <div className="space-y-4">
          <AdminEmailLogTable
            logs={logs}
            locale={locale}
            maxRetries={maxRetries}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E4F0] bg-white px-5 py-3 text-xs text-[#4A4958]">
            <span>
              {isFr
                ? `Page ${currentPage} sur ${totalPages} · ${totalCount} résultat(s)`
                : `Page ${currentPage} of ${totalPages} · ${totalCount} total log(s)`}
            </span>
            <div className="flex items-center gap-2">
              {currentPage > 1 ? (
                <Link
                  href={buildEmailLogsUrl({
                    q: qRaw,
                    status: statusFilter,
                    page: currentPage - 1,
                  })}
                  className="rounded-full border border-[#D1CCE6] px-3 py-1 font-semibold text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
                >
                  {isFr ? "Précédent" : "Previous"}
                </Link>
              ) : null}
              {currentPage < totalPages ? (
                <Link
                  href={buildEmailLogsUrl({
                    q: qRaw,
                    status: statusFilter,
                    page: currentPage + 1,
                  })}
                  className="rounded-full border border-[#D1CCE6] px-3 py-1 font-semibold text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
                >
                  {isFr ? "Suivant" : "Next"}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          {t("admin.noEmailLogsMatch")}
        </div>
      )}
    </div>
  );
}
