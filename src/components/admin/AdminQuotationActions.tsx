"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";

interface AdminQuotationActionsProps {
  quotationId: string;
  defaultAmountInr: number;
  currentStatus: string;
  currentPaymentStatus: string;
  existingInstructions?: {
    method?: string;
    instructions?: string;
    amount_payable_inr?: number;
    deadline?: string | null;
  } | null;
  emailLogs: Array<{
    id: string;
    recipient_email: string;
    email_type: string;
    status: string;
    error_message: string | null;
    retry_count: number;
    created_at: string;
  }>;
}

export function AdminQuotationActions({
  quotationId,
  defaultAmountInr,
  currentStatus,
  currentPaymentStatus,
  existingInstructions,
  emailLogs,
}: AdminQuotationActionsProps) {
  const router = useRouter();
  const isPaid =
    currentPaymentStatus === "paid" ||
    currentPaymentStatus === "verified_paid" ||
    currentStatus === "paid";
  const isCancelled = currentStatus === "cancelled";

  // Payment instructions form
  const [instrMethod, setInstrMethod] = useState(
    existingInstructions?.method || "UPI / Bank Transfer"
  );
  const [instrAmount, setInstrAmount] = useState(
    String(existingInstructions?.amount_payable_inr ?? defaultAmountInr)
  );
  const [instrDeadline, setInstrDeadline] = useState(
    existingInstructions?.deadline || ""
  );
  const [instrText, setInstrText] = useState(
    existingInstructions?.instructions || ""
  );

  // Manual payment verification form
  const [paidAmount, setPaidAmount] = useState(String(defaultAmountInr));
  const [paidDate, setPaidDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [paidMethod, setPaidMethod] = useState("UPI / Bank Transfer");
  const [paidRef, setPaidRef] = useState("");
  const [paidNotes, setPaidNotes] = useState("");
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Cancel form
  const [cancelReason, setCancelReason] = useState("");

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleSendInstructions() {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/instructions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: instrMethod,
          instructions: instrText,
          amountPayableInr: Number(instrAmount),
          deadline: instrDeadline,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        emailOutcome?: { status: string; error?: string | null };
      };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "err", text: data.message || "Failed to save instructions." });
        return;
      }
      const emailMsg =
        data.emailOutcome?.status === "sent"
          ? "Payment instructions email accepted by Resend."
          : data.emailOutcome?.status === "skipped_unconfigured"
          ? "Saved in DB; email skipped (RESEND_API_KEY/EMAIL_FROM not configured)."
          : `Saved in DB; email failed (${data.emailOutcome?.error ?? "unknown error"}).`;
      setFeedback({ type: "ok", text: `Payment instructions saved. ${emailMsg}` });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmPayment() {
    if (!confirmChecked) {
      setFeedback({
        type: "err",
        text: "Please check the manual verification confirmation box before marking PAID.",
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/confirm-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountReceivedInr: Number(paidAmount),
          paymentDate: paidDate,
          paymentMethod: paidMethod,
          paymentReference: paidRef,
          notes: paidNotes,
          idempotencyKey: `confirm-${quotationId}`,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        duplicate?: boolean;
        invoice?: { billing_id: string };
        emailOutcome?: { status: string; error?: string | null };
      };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "err", text: data.message || "Failed to confirm payment." });
        return;
      }
      const emailMsg =
        data.emailOutcome?.status === "sent"
          ? "Paid receipt email accepted by Resend."
          : data.emailOutcome?.status === "skipped_unconfigured"
          ? "Receipt created; email pending RESEND_API_KEY configuration."
          : data.emailOutcome
          ? `Receipt created; email failed (${data.emailOutcome.error ?? "error"}).`
          : "";
      setFeedback({
        type: "ok",
        text: `Payment confirmed! Billing ID: ${data.invoice?.billing_id ?? "issued"}. ${emailMsg}`,
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: cancelReason }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "err", text: data.message || "Unable to cancel quotation." });
        return;
      }
      setFeedback({ type: "ok", text: "Quotation cancelled and logged." });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleRetryEmail(logId: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/email-logs/${logId}/retry`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        outcome?: { status: string; error?: string | null };
      };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "err", text: data.message || "Retry failed." });
        return;
      }
      setFeedback({
        type: data.outcome?.status === "sent" ? "ok" : "err",
        text:
          data.outcome?.status === "sent"
            ? "Email accepted by Resend for delivery."
            : `Retry status: ${data.outcome?.status} (${data.outcome?.error ?? ""})`,
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {!isPaid && !isCancelled ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Send Payment Instructions */}
          <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#111018]">
              1. Send Payment Instructions
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={instrMethod}
                onChange={(e) => setInstrMethod(e.target.value)}
                placeholder="Payment Method"
                className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={instrAmount}
                onChange={(e) => setInstrAmount(e.target.value)}
                placeholder="Amount Payable (INR)"
                className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              value={instrDeadline}
              onChange={(e) => setInstrDeadline(e.target.value)}
              placeholder="Optional payment deadline (e.g. 10 Dec 2026)"
              className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              value={instrText}
              onChange={(e) => setInstrText(e.target.value)}
              placeholder="Enter verified UPI ID, bank transfer details, or payment instructions..."
              className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
            />
            <button
              type="button"
              disabled={busy}
              onClick={handleSendInstructions}
              className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Save &amp; Email Payment Instructions</span>
            </button>
          </div>

          {/* Confirm Manual Payment */}
          <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#111018]">
              2. Verify &amp; Confirm Manual Payment
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder="Verified Amount (INR)"
                className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={paidDate}
                onChange={(e) => setPaidDate(e.target.value)}
                className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={paidMethod}
                onChange={(e) => setPaidMethod(e.target.value)}
                placeholder="Payment Method"
                className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={paidRef}
                onChange={(e) => setPaidRef(e.target.value)}
                placeholder="Transaction / UTR Reference"
                className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              value={paidNotes}
              onChange={(e) => setPaidNotes(e.target.value)}
              placeholder="Internal verification notes (optional)"
              className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
            />
            <label className="flex items-start gap-2 text-xs text-[#111018] cursor-pointer">
              <input
                type="checkbox"
                checked={confirmChecked}
                onChange={(e) => setConfirmChecked(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm funds have been manually verified. Generate unique 6-character
                Billing ID and Paid Receipt.
              </span>
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (!confirmChecked) {
                  setFeedback({
                    type: "err",
                    text: "Please check the manual verification confirmation box before proceeding.",
                  });
                  return;
                }
                setShowConfirmModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Confirm Payment</span>
            </button>
          </div>
        </div>
      ) : null}

      {!isPaid && !isCancelled ? (
        <div className="rounded-2xl border border-red-200 bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-red-900">
            Cancel / Reject Quotation
          </h3>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Required cancellation reason..."
              className="flex-1 min-w-[220px] rounded-xl border border-red-200 px-3 py-2 text-xs"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (cancelReason.trim().length < 3) {
                  setFeedback({
                    type: "err",
                    text: "Please enter a cancellation reason (at least 3 characters).",
                  });
                  return;
                }
                setShowCancelModal(true);
              }}
              className="rounded-full bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer disabled:opacity-50"
            >
              Cancel Quotation
            </button>
          </div>
        </div>
      ) : null}

      {/* Confirmation Dialog: Confirm Manual Payment */}
      {showConfirmModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-payment-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E6E4F0] bg-white p-6 shadow-xl space-y-4">
            <h3
              id="confirm-payment-dialog-title"
              className="font-display text-lg font-bold text-[#111018]"
            >
              Confirm Verified Payment?
            </h3>
            <p className="text-xs leading-relaxed text-[#4A4958]">
              You are about to mark this quotation as <strong>PAID</strong>, generate a
              unique 6-character Billing ID, and issue a paid receipt for{" "}
              <strong>₹{Number(paidAmount || 0).toLocaleString("en-IN")}</strong> via{" "}
              <strong>{paidMethod}</strong> ({paidDate}).
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setShowConfirmModal(false)}
                className="rounded-full border border-[#D1CCE6] px-4 py-2 text-xs font-semibold text-[#111018] cursor-pointer"
              >
                Go Back
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setShowConfirmModal(false);
                  await handleConfirmPayment();
                }}
                className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Yes, Mark as PAID
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Confirmation Dialog: Cancel Quotation */}
      {showCancelModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-quotation-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 shadow-xl space-y-4">
            <h3
              id="cancel-quotation-dialog-title"
              className="font-display text-lg font-bold text-red-900"
            >
              Cancel Quotation Request?
            </h3>
            <p className="text-xs leading-relaxed text-[#4A4958]">
              This will mark the quotation as <strong>CANCELLED</strong> with reason:{" "}
              <em>&ldquo;{cancelReason}&rdquo;</em>.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setShowCancelModal(false)}
                className="rounded-full border border-[#D1CCE6] px-4 py-2 text-xs font-semibold text-[#111018] cursor-pointer"
              >
                Keep Active
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setShowCancelModal(false);
                  await handleCancel();
                }}
                className="rounded-full bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Email Delivery Logs */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
        <h3 className="font-display text-sm font-bold text-[#111018]">
          Email Delivery Logs ({emailLogs.length})
        </h3>
        {emailLogs.length === 0 ? (
          <p className="text-xs text-[#4A4958]">No email events logged for this quotation yet.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {emailLogs.map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-3.5 py-2.5"
              >
                <div>
                  <span className="font-mono font-semibold text-[#111018]">
                    {log.email_type}
                  </span>{" "}
                  → {log.recipient_email} ·{" "}
                  <span className="font-semibold">{log.status}</span>
                  {log.error_message ? ` (${log.error_message})` : ""}
                </div>
                {log.status !== "sent" ? (
                  <button
                    type="button"
                    disabled={busy || log.retry_count >= 5}
                    onClick={() => handleRetryEmail(log.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-3 py-1 text-[11px] font-semibold text-[#6D28D9] hover:border-[#6D28D9] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry ({log.retry_count}/5)</span>
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
