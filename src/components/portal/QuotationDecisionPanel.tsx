"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, ShieldAlert, XCircle } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

interface GatewayStatusView {
  configured: boolean;
  provider: string;
  message: string;
}

export function QuotationDecisionPanel({
  quotationId,
  currentStatus,
  paymentStatus,
  quoteValidUntil,
  customerDecision,
  customerDecisionNote,
}: {
  quotationId: string;
  currentStatus: string;
  paymentStatus: string;
  quoteValidUntil?: string | null;
  customerDecision?: string | null;
  customerDecisionNote?: string | null;
}) {
  const router = useRouter();
  const { language, t } = usePreferences();
  const isFr = language === "fr";
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [gateway, setGateway] = useState<GatewayStatusView | null>(null);

  const isPaid =
    paymentStatus === "paid" || paymentStatus === "verified_paid" || currentStatus === "paid";
  const isCancelled = currentStatus === "cancelled" || currentStatus === "REJECTED";
  const isExpired =
    currentStatus === "EXPIRED" ||
    Boolean(quoteValidUntil && String(quoteValidUntil).slice(0, 10) < new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (isPaid || isCancelled || isExpired) return;
    fetch("/api/portal/payments/initiate")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { gateway?: GatewayStatusView } | null) => {
        if (json?.gateway) setGateway(json.gateway);
      })
      .catch(() => {});
  }, [isPaid, isCancelled, isExpired]);

  async function submitDecision(decision: "approved" | "rejected") {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/portal/quotations/${quotationId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setMsg({ type: "err", text: json.message || "Unable to update quotation response." });
      } else {
        setMsg({
          type: "ok",
          text:
            decision === "approved"
              ? isFr
                ? "Devis approuvé avec succès."
                : "Quotation approved cleanly."
              : isFr
                ? "Devis refusé et enregistré."
                : "Quotation decline recorded.",
        });
        router.refresh();
      }
    } catch {
      setMsg({ type: "err", text: "Network error submitting quotation decision." });
    } finally {
      setBusy(false);
    }
  }

  async function initiateGatewayCheckout() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/portal/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quotationId }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        provider?: string;
        checkoutUrl?: string | null;
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setMsg({ type: "err", text: json.message || t("gateway.unconfiguredNotice") });
      } else if (json.checkoutUrl) {
        window.location.href = json.checkoutUrl;
      } else {
        setMsg({
          type: "ok",
          text: `Payment session initiated cleanly via ${json.provider}.`,
        });
      }
    } catch {
      setMsg({ type: "err", text: "Network error initiating online checkout." });
    } finally {
      setBusy(false);
    }
  }

  if (isPaid) return null;

  return (
    <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-[#111018]">
          {t("quoteDecision.title")}
        </h2>
        {quoteValidUntil ? (
          <span className="font-mono text-[11px] text-[#4A4958]">
            Valid until: {quoteValidUntil}
          </span>
        ) : null}
      </div>

      {isExpired ? (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-950">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t("quoteDecision.expiredNotice")}</span>
        </div>
      ) : null}

      {customerDecision ? (
        <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3 text-[#111018]">
          <strong>Customer Response:</strong> {customerDecision.toUpperCase()}
          {customerDecisionNote ? ` — ${customerDecisionNote}` : ""}
        </div>
      ) : null}

      {!isCancelled && !isExpired && customerDecision !== "approved" ? (
        <div className="space-y-3">
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("quoteDecision.notePlaceholder")}
            className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2"
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => submitDecision("approved")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("quoteDecision.approveBtn")}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => submitDecision("rejected")}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-4 py-2 font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("quoteDecision.rejectBtn")}</span>
            </button>
          </div>
        </div>
      ) : null}

      {!isCancelled && !isExpired ? (
        <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[#111018] flex items-center gap-1.5">
              <CreditCard className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
              <span>{t("gateway.statusHeading")}</span>
            </p>
            <span className="font-mono text-[10px] uppercase text-[#4A4958]">
              {gateway?.configured ? gateway.provider : "manual verified fallback"}
            </span>
          </div>
          {gateway?.configured ? (
            <button
              type="button"
              disabled={busy}
              onClick={initiateGatewayCheckout}
              className="rounded-full bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
            >
              {t("gateway.payOnlineBtn")}
            </button>
          ) : (
            <p className="text-[#4A4958]">
              {gateway?.message || t("gateway.unconfiguredNotice")}
            </p>
          )}
        </div>
      ) : null}

      {msg ? (
        <p className={msg.type === "err" ? "text-red-700 font-medium" : "text-emerald-700 font-medium"}>
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}
