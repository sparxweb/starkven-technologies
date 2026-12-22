"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, RotateCw, X } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { EmailRetryButton } from "@/components/admin/EmailRetryButton";

export interface EmailLogRow {
  id: string;
  quotation_id?: string | null;
  customer_id?: string | null;
  email_type: string;
  recipient_email: string;
  sender_email?: string | null;
  reply_to_email?: string | null;
  provider_message_id?: string | null;
  status: string;
  retry_count?: number | null;
  error_code?: string | null;
  error_message?: string | null;
  is_test?: boolean | null;
  idempotency_key?: string | null;
  superseded_by_log_id?: string | null;
  created_at: string;
  last_attempt_at?: string | null;
  delivered_at?: string | null;
  bounced_at?: string | null;
  attempt_history_json?: unknown;
}

interface AdminEmailLogTableProps {
  logs: EmailLogRow[];
  locale: string;
  maxRetries: number;
}

function getEmailLogBadgeClasses(status: string): string {
  const s = status.trim().toLowerCase();
  if (s === "delivered") return "bg-emerald-100 text-emerald-900";
  if (s === "sent") return "bg-sky-100 text-sky-900";
  if (s === "queued" || s === "sending" || s === "retry_pending") {
    return "bg-[#F4F0FF] text-[#6D28D9]";
  }
  if (s === "failed" || s === "bounced") return "bg-red-100 text-red-800";
  if (s === "cancelled") return "bg-slate-100 text-slate-700";
  return "bg-amber-100 text-amber-900";
}

export function AdminEmailLogTable({
  logs,
  locale,
  maxRetries,
}: AdminEmailLogTableProps) {
  const router = useRouter();
  const { language, t } = usePreferences();
  const isFr = language === "fr";
  const [selectedLog, setSelectedLog] = useState<EmailLogRow | null>(null);
  const [confirmForceResend, setConfirmForceResend] = useState(false);
  const [forceBusy, setForceBusy] = useState(false);
  const [forceFeedback, setForceFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedLog) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedLog(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedLog]);

  function openModal(log: EmailLogRow) {
    setSelectedLog(log);
    setConfirmForceResend(false);
    setForceFeedback(null);
  }

  async function handleForceResend(log: EmailLogRow) {
    if (forceBusy || !confirmForceResend) return;
    setForceBusy(true);
    setForceFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/email-logs/${encodeURIComponent(log.id)}/retry`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmResend: true }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        outcome?: { status?: string; error?: string };
      };
      if (!res.ok) {
        setForceFeedback({
          tone: "error",
          text:
            data.message ||
            `${isFr ? "Échec" : "Resend failed"} (${res.status})`,
        });
        return;
      }
      setForceFeedback({
        tone: data.outcome?.status === "sent" ? "success" : "error",
        text:
          data.outcome?.status === "sent"
            ? isFr
              ? "Copie acceptée par le fournisseur d’e-mail."
              : "Duplicate copy accepted by email provider."
            : data.outcome?.error ||
              `${isFr ? "Statut" : "Status"}: ${data.outcome?.status || "failed"}`,
      });
      router.refresh();
    } catch {
      setForceFeedback({
        tone: "error",
        text: isFr
          ? "Erreur réseau lors du renvoi."
          : "Network error while resending.",
      });
    } finally {
      setForceBusy(false);
    }
  }

  const attemptHistory = Array.isArray(selectedLog?.attempt_history_json)
    ? (selectedLog.attempt_history_json as Array<Record<string, unknown>>)
    : [];

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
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
            {logs.map((log) => {
              const status = String(log.status || "failed");
              const detailPreview =
                log.error_message ||
                log.provider_message_id ||
                log.error_code ||
                "—";

              return (
                <tr key={log.id} className="border-b border-[#E6E4F0]/60 align-top">
                  <td className="py-2.5 pr-3 whitespace-nowrap text-[#4A4958]">
                    {new Date(log.created_at).toLocaleString(locale)}
                  </td>
                  <td className="py-2.5 px-3 font-mono">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{log.email_type}</span>
                      {log.is_test ? (
                        <span className="rounded bg-[#F4F0FF] px-1.5 py-0.5 text-[10px] font-bold text-[#6D28D9]">
                          TEST
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 break-all">{log.recipient_email}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${getEmailLogBadgeClasses(
                        status
                      )}`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 max-w-[240px]">
                    <p className="truncate text-[#4A4958]" title={detailPreview}>
                      {detailPreview}
                    </p>
                    <button
                      type="button"
                      onClick={() => openModal(log)}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                    >
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      <span>{isFr ? "Inspecter" : "Inspect"}</span>
                    </button>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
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
                      status={status}
                      retryCount={Number(log.retry_count || 0)}
                      maxRetries={maxRetries}
                      hasQuotation={Boolean(log.quotation_id)}
                      errorCode={log.error_code}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {logs.map((log) => {
          const status = String(log.status || "failed");
          return (
            <div
              key={log.id}
              className="rounded-2xl border border-[#E6E4F0] bg-white p-4 space-y-2.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[#111018] break-all">
                  {log.email_type}
                  {log.is_test ? " [TEST]" : ""}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${getEmailLogBadgeClasses(
                    status
                  )}`}
                >
                  {status}
                </span>
              </div>

              <div className="space-y-1 text-[#4A4958]">
                <p className="break-all">
                  <strong className="text-[#111018]">{t("admin.thRecipient")}:</strong>{" "}
                  {log.recipient_email}
                </p>
                <p>
                  <strong className="text-[#111018]">{t("admin.thTime")}:</strong>{" "}
                  {new Date(log.created_at).toLocaleString(locale)}
                </p>
                {log.error_message || log.provider_message_id ? (
                  <p className="break-words text-[11px]">
                    <strong className="text-[#111018]">{t("admin.thDetailsError")}:</strong>{" "}
                    {log.error_message || log.provider_message_id}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4F0] pt-2.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openModal(log)}
                    className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isFr ? "Détails" : "Details"}</span>
                  </button>
                  {log.quotation_id ? (
                    <Link
                      href={`/admin/quotations/${log.quotation_id}`}
                      className="font-semibold text-[#6D28D9] hover:underline"
                    >
                      {t("common.open")}
                    </Link>
                  ) : null}
                </div>
                <EmailRetryButton
                  logId={log.id}
                  status={status}
                  retryCount={Number(log.retry_count || 0)}
                  maxRetries={maxRetries}
                  hasQuotation={Boolean(log.quotation_id)}
                  errorCode={log.error_code}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Log Details Modal */}
      {selectedLog ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            aria-hidden="true"
            onClick={() => setSelectedLog(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isFr ? "Détails de l’envoi e-mail" : "Email Delivery Log Details"}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E6E4F0] bg-white p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E6E4F0] pb-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
                  {selectedLog.email_type}
                  {selectedLog.is_test ? " · TEST" : ""}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-[#111018]">
                  {isFr ? "Journal de livraison e-mail" : "Email Delivery Trace"}
                </h2>
              </div>
              <button
                type="button"
                aria-label={isFr ? "Fermer" : "Close details"}
                onClick={() => setSelectedLog(null)}
                className="rounded-lg p-1.5 text-[#4A4958] hover:bg-[#FAF9FE] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#FAF9FE] p-3">
                <dt className="text-[11px] font-semibold text-[#4A4958]">Status</dt>
                <dd className="mt-1 font-mono font-bold text-[#111018]">
                  {selectedLog.status}
                </dd>
              </div>
              <div className="rounded-xl bg-[#FAF9FE] p-3">
                <dt className="text-[11px] font-semibold text-[#4A4958]">
                  Retry Count
                </dt>
                <dd className="mt-1 font-mono text-[#111018]">
                  {Number(selectedLog.retry_count || 0)} / {maxRetries}
                </dd>
              </div>
              <div className="rounded-xl bg-[#FAF9FE] p-3">
                <dt className="text-[11px] font-semibold text-[#4A4958]">Recipient</dt>
                <dd className="mt-1 break-all text-[#111018]">
                  {selectedLog.recipient_email}
                </dd>
              </div>
              <div className="rounded-xl bg-[#FAF9FE] p-3">
                <dt className="text-[11px] font-semibold text-[#4A4958]">Sender / Reply-To</dt>
                <dd className="mt-1 break-all text-[#111018]">
                  {selectedLog.sender_email || "—"}
                  {selectedLog.reply_to_email
                    ? ` (Reply-To: ${selectedLog.reply_to_email})`
                    : ""}
                </dd>
              </div>
              <div className="rounded-xl bg-[#FAF9FE] p-3">
                <dt className="text-[11px] font-semibold text-[#4A4958]">
                  Provider Message ID
                </dt>
                <dd className="mt-1 break-all font-mono text-[11px] text-[#111018]">
                  {selectedLog.provider_message_id || "—"}
                </dd>
              </div>
              <div className="rounded-xl bg-[#FAF9FE] p-3">
                <dt className="text-[11px] font-semibold text-[#4A4958]">Timestamps</dt>
                <dd className="mt-1 space-y-0.5 text-[11px] text-[#4A4958]">
                  <p>Created: {new Date(selectedLog.created_at).toLocaleString(locale)}</p>
                  {selectedLog.last_attempt_at ? (
                    <p>
                      Last Attempt:{" "}
                      {new Date(selectedLog.last_attempt_at).toLocaleString(locale)}
                    </p>
                  ) : null}
                  {selectedLog.delivered_at ? (
                    <p className="text-emerald-800">
                      Delivered: {new Date(selectedLog.delivered_at).toLocaleString(locale)}
                    </p>
                  ) : null}
                  {selectedLog.bounced_at ? (
                    <p className="text-red-700">
                      Bounced: {new Date(selectedLog.bounced_at).toLocaleString(locale)}
                    </p>
                  ) : null}
                </dd>
              </div>
            </dl>

            {selectedLog.error_code || selectedLog.error_message ? (
              <div className="rounded-xl border border-red-200 bg-red-50/70 p-3 space-y-1">
                <p className="font-mono text-[11px] font-bold text-red-900">
                  {selectedLog.error_code || "PROVIDER_ERROR"}
                </p>
                <p className="break-words text-red-900">
                  {selectedLog.error_message || "—"}
                </p>
              </div>
            ) : null}

            {selectedLog.superseded_by_log_id ? (
              <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3">
                <p className="text-[11px] text-[#4A4958]">
                  {isFr ? "Remplacé par le journal :" : "Superseded by retry log ID:"}{" "}
                  <span className="font-mono font-semibold text-[#111018]">
                    {selectedLog.superseded_by_log_id}
                  </span>
                </p>
              </div>
            ) : null}

            <div className="space-y-2">
              <p className="font-semibold text-[#111018]">
                {isFr ? "Historique des tentatives" : "Attempt History"}
              </p>
              {attemptHistory.length > 0 ? (
                <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                  {attemptHistory.map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-3 py-2 text-[11px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                        <span className="font-bold text-[#111018]">
                          #{String(item.attempt ?? idx + 1)} · {String(item.status ?? "unknown")}
                        </span>
                        <span className="text-[#4A4958]">
                          {typeof item.timestamp === "string"
                            ? new Date(item.timestamp).toLocaleString(locale)
                            : "—"}
                        </span>
                      </div>
                      {typeof item.error === "string" && item.error ? (
                        <p className="mt-1 text-red-800 break-words">{item.error}</p>
                      ) : null}
                      {typeof item.provider_message_id === "string" &&
                      item.provider_message_id ? (
                        <p className="mt-0.5 font-mono text-[#4A4958]">
                          ID: {item.provider_message_id}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[#4A4958]">
                  {isFr
                    ? "Aucune tentative supplémentaire enregistrée."
                    : "Single initial dispatch recorded."}
                </p>
              )}
            </div>

            {String(selectedLog.status || "").toLowerCase() === "sent" &&
            Boolean(selectedLog.quotation_id) &&
            Number(selectedLog.retry_count || 0) < maxRetries ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2">
                <p className="font-semibold text-amber-950">
                  {isFr
                    ? "Renvoyer une copie explicite (e-mail déjà accepté)"
                    : "Force-Resend Copy (Provider accepted, delivery unconfirmed)"}
                </p>
                <label className="flex items-start gap-2 text-[11px] text-amber-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmForceResend}
                    onChange={(e) => setConfirmForceResend(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    {isFr
                      ? "Je confirme vouloir émettre une copie en double car la réception client n’a pas encore été confirmée."
                      : "I understand the provider accepted this email and explicitly confirm sending a duplicate copy."}
                  </span>
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!confirmForceResend || forceBusy}
                    onClick={() => handleForceResend(selectedLog)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <RotateCw
                      className={`h-3 w-3 ${forceBusy ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    <span>
                      {forceBusy
                        ? isFr
                          ? "Envoi..."
                          : "Resending..."
                        : isFr
                          ? "Confirmer le renvoi"
                          : "Confirm Force-Resend"}
                    </span>
                  </button>
                  {forceFeedback ? (
                    <span
                      className={`text-[11px] font-medium ${
                        forceFeedback.tone === "success"
                          ? "text-emerald-800"
                          : "text-red-800"
                      }`}
                    >
                      {forceFeedback.text}
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
