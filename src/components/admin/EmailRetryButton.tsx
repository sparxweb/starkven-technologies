"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

interface EmailRetryButtonProps {
  logId: string;
  status: string;
  retryCount: number;
  hasQuotation: boolean;
}

export function EmailRetryButton({
  logId,
  status,
  retryCount,
  hasQuotation,
}: EmailRetryButtonProps) {
  const router = useRouter();
  const { language, t } = usePreferences();
  const isFr = language === "fr";
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const isEligible =
    hasQuotation &&
    (status === "failed" || status === "skipped_unconfigured") &&
    retryCount < 5;

  if (!isEligible) {
    return (
      <span className="text-[11px] text-[#4A4958]">
        {status === "sent"
          ? t("admin.deliveredLabel")
          : retryCount >= 5
            ? t("admin.maxRetriesLabel")
            : t("admin.notEligibleLabel")}
      </span>
    );
  }

  const handleRetry = async () => {
    if (loading) return;
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/email-logs/${encodeURIComponent(logId)}/retry`, {
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        outcome?: { status?: string; error?: string };
      };

      if (!res.ok || !data.ok) {
        setFeedback({
          tone: "error",
          text: data.message || `${isFr ? "Échec" : "Retry failed"} (${res.status})`,
        });
        return;
      }

      if (data.outcome?.status === "sent") {
        setFeedback({ tone: "success", text: t("admin.emailResent") });
      } else {
        setFeedback({
          tone: "error",
          text:
            data.outcome?.error ||
            `${isFr ? "Statut" : "Status"}: ${data.outcome?.status || "failed"}`,
        });
      }
      router.refresh();
    } catch {
      setFeedback({
        tone: "error",
        text: isFr ? "Erreur réseau lors du renvoi." : "Network error while retrying.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleRetry}
        disabled={loading}
        className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-3 py-1 text-[11px] font-semibold text-[#6D28D9] transition hover:border-[#6D28D9] hover:bg-[#FAF9FE] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
      >
        <RotateCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
        <span>
          {loading ? t("admin.retryingAction") : `${t("admin.retryAction")} (${retryCount}/5)`}
        </span>
      </button>
      {feedback ? (
        <span
          className={`text-[10px] font-medium ${
            feedback.tone === "success" ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {feedback.text}
        </span>
      ) : null}
    </div>
  );
}
