"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";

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
          ? "Delivered"
          : retryCount >= 5
            ? "Max retries (5)"
            : "Not eligible"}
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
          text: data.message || `Retry failed (${res.status})`,
        });
        return;
      }

      if (data.outcome?.status === "sent") {
        setFeedback({ tone: "success", text: "Email resent" });
      } else {
        setFeedback({
          tone: "error",
          text: data.outcome?.error || `Status: ${data.outcome?.status || "failed"}`,
        });
      }
      router.refresh();
    } catch {
      setFeedback({ tone: "error", text: "Network error while retrying." });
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
        <span>{loading ? "Retrying..." : `Retry (${retryCount}/5)`}</span>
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
