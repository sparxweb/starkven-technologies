"use client";

import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

export function AdminResendReceiptButton({
  invoiceId,
  billingId,
  customerEmail,
}: {
  invoiceId: string;
  billingId: string;
  customerEmail?: string;
}) {
  const { t } = usePreferences();
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "warn" | "err"; text: string } | null>(
    null
  );

  async function handleResend() {
    if (sending) return;
    setSending(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/invoices/${invoiceId}/resend-receipt`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        outcome?: { status?: string; error?: string | null };
      };

      if (!res.ok || !json.ok) {
        setStatusMsg({ type: "err", text: json.message || "Resend failed." });
      } else if (json.outcome?.status === "sent") {
        setStatusMsg({
          type: "ok",
          text: `${t("admin.resendReceiptSuccess")} (${billingId})`,
        });
      } else if (json.outcome?.status === "skipped_unconfigured") {
        setStatusMsg({ type: "warn", text: t("admin.resendReceiptSkipped") });
      } else {
        setStatusMsg({
          type: "err",
          text: json.outcome?.error || "Email delivery failed.",
        });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error while resending receipt." });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={sending}
        onClick={handleResend}
        title={customerEmail ? `Resend to ${customerEmail}` : "Resend Paid Receipt"}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#6D28D9]/40 bg-[#F4F0FF] px-3.5 py-2 text-xs font-semibold text-[#6D28D9] transition-colors hover:bg-[#6D28D9] hover:text-white disabled:opacity-50 cursor-pointer"
      >
        {sending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>
          {sending ? t("admin.resendingReceiptBtn") : t("admin.resendReceiptBtn")}
        </span>
      </button>
      {statusMsg ? (
        <span
          role="status"
          className={`text-[11px] font-medium ${
            statusMsg.type === "ok"
              ? "text-emerald-700"
              : statusMsg.type === "warn"
                ? "text-amber-700"
                : "text-red-700"
          }`}
        >
          {statusMsg.text}
        </span>
      ) : null}
    </div>
  );
}
