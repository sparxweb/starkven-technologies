"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Mail,
  Play,
  RefreshCw,
  ShieldOff,
} from "lucide-react";
import { EmailRetryButton } from "@/components/admin/EmailRetryButton";
import {
  getCanonicalPaymentStateLabel,
  maskPaymentReference,
  normalizePaymentState,
} from "@/lib/payments/state-machine";

export interface EmailLogView {
  id: string;
  email_type: string;
  recipient_email: string;
  subject: string;
  status: string;
  error_message: string | null;
  retry_count?: number;
  created_at: string;
}

export interface PaymentSubmissionAdminView {
  id: string;
  reported_amount_inr: number;
  payment_method: string;
  payment_date: string;
  utr_reference: string;
  payer_name: string | null;
  submission_status: string;
  rejection_reason: string | null;
  created_at: string;
}

export interface PaymentLedgerRecordView {
  id: string;
  amount_received_inr: number;
  payment_date: string;
  payment_method: string;
  payment_reference: string | null;
  payer_name?: string | null;
  google_form_submission_ref?: string | null;
  record_type?: string | null;
  notes: string | null;
  created_at: string;
}

export interface PaymentReceiptAdminView {
  id: string;
  receipt_number: string;
  verification_id: string;
  amount_received_inr: number;
  payment_date: string;
  payment_method: string;
  payment_reference: string | null;
  pdf_status: "pending" | "generated" | "failed";
  pdf_error: string | null;
  receipt_status: "verified" | "revoked";
  revoked_reason: string | null;
  generated_at: string | null;
  created_at: string;
}

interface AdminQuotationActionsProps {
  quotationId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  defaultAmountInr: number;
  agreedInitialPaymentInr: number;
  totalVerifiedPaidInr: number;
  currentStatus: string;
  currentPaymentStatus: string;
  defaultGoogleFormUrl: string;
  manualFormSentAt: string | null;
  existingInstructionsText: string;
  projectStatus: string | null;
  projectStartDate: string | null;
  emailLogs: EmailLogView[];
  paymentSubmissions: PaymentSubmissionAdminView[];
  paymentRecords: PaymentLedgerRecordView[];
  paymentReceipts?: PaymentReceiptAdminView[];
  loadWarning?: string | null;
}

export function AdminQuotationActions({
  quotationId,
  quoteRef,
  customerName,
  customerEmail,
  defaultAmountInr,
  agreedInitialPaymentInr: initialAgreedInr,
  totalVerifiedPaidInr,
  currentStatus,
  currentPaymentStatus,
  defaultGoogleFormUrl,
  manualFormSentAt,
  existingInstructionsText,
  projectStatus,
  projectStartDate,
  emailLogs,
  paymentSubmissions,
  paymentRecords,
  paymentReceipts = [],
  loadWarning = null,
}: AdminQuotationActionsProps) {
  const router = useRouter();

  const [agreedInitialInr, setAgreedInitialInr] = useState(
    String(initialAgreedInr > 0 ? initialAgreedInr : defaultAmountInr)
  );
  const [savingAgreed, setSavingAgreed] = useState(false);

  // Section A: Send Payment Form to Customer (Manual Google Form Workflow — zero Resend dependency)
  const [googleFormUrl, setGoogleFormUrl] = useState(defaultGoogleFormUrl);
  const [personalMessage, setPersonalMessage] = useState(existingInstructionsText);
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [copiedFormLink, setCopiedFormLink] = useState(false);
  const [copiedEmailText, setCopiedEmailText] = useState(false);
  const [markSentLoading, setMarkSentLoading] = useState(false);
  const [manualSendMsg, setManualSendMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Section B: Record & Verify Customer Payment
  const remainingBalance = Math.max(0, defaultAmountInr - totalVerifiedPaidInr);
  const [payAmount, setPayAmount] = useState(
    String(remainingBalance > 0 ? remainingBalance : defaultAmountInr)
  );
  const [payCurrency] = useState("INR");
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payerName, setPayerName] = useState("");
  const [payMethod, setPayMethod] = useState("UPI");
  const [payRef, setPayRef] = useState("");
  const [googleFormSubmissionRef, setGoogleFormSubmissionRef] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [verificationReason, setVerificationReason] = useState("");
  const [allowOverpayment, setAllowOverpayment] = useState(false);
  const [bankVerifiedChecked, setBankVerifiedChecked] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [payMsg, setPayMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Section C: Payment Verified — Ready for Project Approval
  const [confirmApproveProject, setConfirmApproveProject] = useState(false);
  const [overrideReason, setOverrideReason] = useState("");
  const [approveLoading, setApproveLoading] = useState(false);
  const [approveMsg, setApproveMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Receipt Actions
  const [receiptActionLoading, setReceiptActionLoading] = useState<string | null>(null);
  const [receiptMsg, setReceiptMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Cancel Quotation
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelMsg, setCancelMsg] = useState<string | null>(null);

  const canonicalState = normalizePaymentState({
    quotationStatus: currentStatus,
    paymentStatus: currentPaymentStatus,
    totalVerifiedPaidInr,
    firstMonthTotalInr: defaultAmountInr,
  });
  const stateDisplay = getCanonicalPaymentStateLabel(canonicalState, "en");
  const agreedTargetInr = Math.max(1, Number(agreedInitialInr) || defaultAmountInr);
  const isInitialRequirementMet = totalVerifiedPaidInr >= agreedTargetInr;
  const remainingForStart = Math.max(0, agreedTargetInr - totalVerifiedPaidInr);
  const isLocked =
    currentStatus === "cancelled" ||
    currentStatus === "REJECTED" ||
    currentPaymentStatus === "refunded";

  const manualEmailSubject = "STARKVEN Technologies — Payment Verification Form";
  const manualEmailBody = [
    `Hello ${customerName},`,
    "",
    "Thank you for choosing STARKVEN Technologies.",
    `Your quotation reference is ${quoteRef}.`,
    `Agreed initial payment: INR ₹${agreedTargetInr.toLocaleString("en-IN")}`,
    personalMessage.trim() ? `\n${personalMessage.trim()}` : "",
    "",
    "Please complete the payment details form using the following link:",
    googleFormUrl.trim() || defaultGoogleFormUrl,
    "",
    "After submitting the form, our administration team will verify the payment against the actual business bank/UPI account.",
    "Once the payment has been independently verified, we will issue your official STARKVEN payment receipt and proceed with project activation.",
    "",
    "Thank you,",
    "STARKVEN Technologies",
    "Building Ideas. Engineering the Future.",
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");

  async function handleUpdateAgreedInitial() {
    if (savingAgreed) return;
    setSavingAgreed(true);
    setManualSendMsg(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/payment-action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_agreed_initial_payment",
          agreedInitialPaymentInr: Number(agreedInitialInr),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setManualSendMsg({ ok: false, text: json.message || "Unable to update agreed initial payment." });
      } else {
        setManualSendMsg({ ok: true, text: "Agreed initial payment requirement saved." });
        router.refresh();
      }
    } catch {
      setManualSendMsg({ ok: false, text: "Network error saving agreed initial payment." });
    } finally {
      setSavingAgreed(false);
    }
  }

  async function handleMarkManuallySent() {
    if (markSentLoading) return;
    setMarkSentLoading(true);
    setManualSendMsg(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/instructions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          googleFormUrl: googleFormUrl.trim(),
          personalNote: personalMessage.trim(),
          agreedInitialPaymentInr: agreedTargetInr,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setManualSendMsg({ ok: false, text: json.message || "Unable to record manual form dispatch." });
      } else {
        setManualSendMsg({
          ok: true,
          text: json.message || "Marked payment form as manually sent.",
        });
        router.refresh();
      }
    } catch {
      setManualSendMsg({ ok: false, text: "Network error recording manual form dispatch." });
    } finally {
      setMarkSentLoading(false);
    }
  }

  async function handleConfirmPayment(e: FormEvent) {
    e.preventDefault();
    if (payLoading) return;
    if (!bankVerifiedChecked) {
      setPayMsg({
        ok: false,
        text: "Confirm the independent bank/UPI verification checkbox before recording verified payment.",
      });
      return;
    }
    setPayLoading(true);
    setPayMsg(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/confirm-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountReceivedInr: Number(payAmount),
          currency: payCurrency,
          paymentDate: payDate,
          payerName: payerName.trim(),
          paymentMethod: payMethod.trim(),
          paymentReference: payRef.trim(),
          googleFormSubmissionRef: googleFormSubmissionRef.trim(),
          notes: payNotes.trim(),
          agreedInitialPaymentInr: agreedTargetInr,
          allowOverpayment,
          approveAndStartProject: false,
          verifiedConfirmed: true,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        receipt?: PaymentReceiptAdminView | null;
        receiptError?: string | null;
      };
      if (!res.ok || !json.ok) {
        setPayMsg({ ok: false, text: json.message || "Unable to verify payment." });
      } else {
        setPayRef("");
        setBankVerifiedChecked(false);
        setAllowOverpayment(false);
        setPayMsg({
          ok: true,
          text: json.receipt
            ? `Payment verified and official receipt ${json.receipt.receipt_number} (${json.receipt.verification_id}) generated.`
            : json.receiptError
              ? `Payment verified in ledger, but receipt generation failed (${json.receiptError}).`
              : "Payment verified and recorded in the ledger.",
        });
        router.refresh();
      }
    } catch {
      setPayMsg({ ok: false, text: "Network error verifying payment." });
    } finally {
      setPayLoading(false);
    }
  }

  async function handleVerificationAction(
    action: "mark_pending_verification" | "request_more_info" | "reject_payment"
  ) {
    if (payLoading) return;
    setPayLoading(true);
    setPayMsg(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/payment-action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          reason: verificationReason.trim(),
          notes: payNotes.trim(),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setPayMsg({ ok: false, text: json.message || "Unable to update verification status." });
      } else {
        setVerificationReason("");
        setPayMsg({
          ok: true,
          text:
            action === "mark_pending_verification"
              ? "Saved as Submitted — Awaiting Admin Verification."
              : action === "request_more_info"
                ? "Marked as Additional Information Required."
                : "Payment claim rejected.",
        });
        router.refresh();
      }
    } catch {
      setPayMsg({ ok: false, text: "Network error updating verification status." });
    } finally {
      setPayLoading(false);
    }
  }

  async function handleApproveProject() {
    if (approveLoading) return;
    if (!confirmApproveProject) {
      setApproveMsg({
        ok: false,
        text: "Check the explicit administrator confirmation box before approving project start.",
      });
      return;
    }
    setApproveLoading(true);
    setApproveMsg(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/payment-action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve_start_project",
          confirmApproveProject: true,
          reason: overrideReason.trim(),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setApproveMsg({ ok: false, text: json.message || "Unable to approve project." });
      } else {
        setConfirmApproveProject(false);
        setOverrideReason("");
        setApproveMsg({ ok: true, text: json.message || "Project approved and set ACTIVE." });
        router.refresh();
      }
    } catch {
      setApproveMsg({ ok: false, text: "Network error approving project." });
    } finally {
      setApproveLoading(false);
    }
  }

  async function handleReceiptAction(
    receiptId: string,
    action: "send-email" | "regenerate" | "revoke"
  ) {
    if (receiptActionLoading) return;
    let bodyPayload: Record<string, unknown> = {};
    if (action === "revoke") {
      const reason = window.prompt("Enter revocation reason (min 3 characters):", "");
      if (!reason || reason.trim().length < 3) return;
      bodyPayload = { reason: reason.trim() };
    }
    setReceiptActionLoading(`${receiptId}:${action}`);
    setReceiptMsg(null);
    try {
      const res = await fetch(`/api/admin/receipts/${receiptId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      setReceiptMsg({
        ok: Boolean(res.ok && json.ok),
        text: json.message || (res.ok ? "Receipt action completed." : "Receipt action failed."),
      });
      router.refresh();
    } catch {
      setReceiptMsg({ ok: false, text: "Network error running receipt action." });
    } finally {
      setReceiptActionLoading(null);
    }
  }

  async function handleCancel(e: FormEvent) {
    e.preventDefault();
    if (cancelLoading) return;
    setCancelLoading(true);
    setCancelMsg(null);
    try {
      const res = await fetch(`/api/admin/quotations/${quotationId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: cancelReason }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      setCancelMsg(json.message || (res.ok ? "Quotation cancelled." : "Unable to cancel quotation."));
      if (res.ok) router.refresh();
    } catch {
      setCancelMsg("Network error cancelling quotation.");
    } finally {
      setCancelLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {loadWarning ? (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>{loadWarning}</p>
        </div>
      ) : null}

      {/* Payment Summary */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              Payment Summary
            </p>
            <h2 className="font-display text-lg font-bold text-[#111018]">
              {customerName} · {quoteRef}
            </h2>
          </div>
          <span
            className={`rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase ${stateDisplay.badgeClass}`}
          >
            {stateDisplay.label}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-4 text-xs">
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3">
            <p className="text-[#4A4958]">Total Quotation Amount</p>
            <p className="mt-1 font-display text-base font-bold text-[#111018]">
              ₹{defaultAmountInr.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3">
            <p className="text-[#4A4958]">Amount Already Verified</p>
            <p className="mt-1 font-display text-base font-bold text-emerald-700">
              ₹{totalVerifiedPaidInr.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3">
            <p className="text-[#4A4958]">Outstanding Balance</p>
            <p className="mt-1 font-display text-base font-bold text-[#6D28D9]">
              ₹{remainingBalance.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3">
            <p className="text-[#4A4958]">Agreed Initial Payment</p>
            <div className="mt-1 flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                value={agreedInitialInr}
                onChange={(e) => setAgreedInitialInr(e.target.value)}
                disabled={isLocked}
                className="w-24 rounded-lg border border-[#D1CCE6] bg-white px-2 py-1 font-mono text-xs font-semibold text-[#111018]"
              />
              <button
                type="button"
                onClick={handleUpdateAgreedInitial}
                disabled={savingAgreed || isLocked}
                className="rounded-lg border border-[#D1CCE6] bg-white px-2 py-1 text-[11px] font-semibold text-[#6D28D9] hover:border-[#6D28D9] disabled:opacity-50 cursor-pointer"
              >
                {savingAgreed ? "..." : "Set"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Send Payment Form to Customer (Manual Workflow) */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#111018]">
              Send Payment Form to Customer
            </h3>
            <p className="text-xs text-[#4A4958]">
              Copy the Google Form link or email message, send it manually to {customerEmail || "the customer"}, and mark it as sent.
            </p>
          </div>
          {manualFormSentAt ? (
            <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 font-mono text-[10px] font-semibold text-emerald-900">
              Manually sent: {new Date(manualFormSentAt).toLocaleString("en-IN")}
            </span>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-xs rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3">
          <div>
            <p className="text-[#4A4958]">Customer Email</p>
            <p className="font-semibold text-[#111018] break-all">{customerEmail || "—"}</p>
          </div>
          <div>
            <p className="text-[#4A4958]">Quotation Reference</p>
            <p className="font-mono font-semibold text-[#111018]">{quoteRef}</p>
          </div>
          <div>
            <p className="text-[#4A4958]">Payment Amount Requested</p>
            <p className="font-semibold text-[#6D28D9]">INR ₹{agreedTargetInr.toLocaleString("en-IN")}</p>
          </div>
        </div>

        <div className="grid gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-[#111018]">Google Form URL</span>
            <input
              type="url"
              value={googleFormUrl}
              onChange={(e) => setGoogleFormUrl(e.target.value)}
              disabled={isLocked}
              placeholder="https://forms.gle/uCW4Q1tmTW7t1zAV8"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#111018]">Optional Personal Message</span>
            <textarea
              rows={2}
              value={personalMessage}
              onChange={(e) => setPersonalMessage(e.target.value)}
              disabled={isLocked}
              placeholder="Optional note to include in the customer email text"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(googleFormUrl.trim() || defaultGoogleFormUrl);
              setCopiedFormLink(true);
              setTimeout(() => setCopiedFormLink(false), 2000);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9] cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copiedFormLink ? "Form Link Copied" : "Copy Form Link"}</span>
          </button>

          <a
            href={googleFormUrl.trim() || defaultGoogleFormUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Form</span>
          </a>

          <button
            type="button"
            onClick={() => setShowEmailPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showEmailPreview ? "Hide Email Preview" : "Preview Email Text"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(`Subject: ${manualEmailSubject}\n\n${manualEmailBody}`);
              setCopiedEmailText(true);
              setTimeout(() => setCopiedEmailText(false), 2000);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#6D28D9] hover:border-[#6D28D9] cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copiedEmailText ? "Email Message Copied" : "Copy Email Message"}</span>
          </button>

          <button
            type="button"
            disabled={markSentLoading || isLocked}
            onClick={handleMarkManuallySent}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{markSentLoading ? "Recording..." : "Mark Form as Manually Sent"}</span>
          </button>
        </div>

        {manualSendMsg ? (
          <p
            className={`rounded-xl border px-3 py-2 text-xs ${
              manualSendMsg.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            {manualSendMsg.text}
          </p>
        ) : null}

        {showEmailPreview ? (
          <div className="rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] p-4 space-y-2 text-xs">
            <p className="font-semibold text-[#111018]">Subject: {manualEmailSubject}</p>
            <pre className="whitespace-pre-wrap rounded-lg border border-[#E6E4F0] bg-white p-3 font-sans text-xs text-[#111018]">
              {manualEmailBody}
            </pre>
          </div>
        ) : null}
      </div>

      {/* Section 2: Record & Verify Customer Payment */}
      <form
        onSubmit={handleConfirmPayment}
        className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-[#111018]">
            Record &amp; Verify Customer Payment
          </h3>
        </div>
        <p className="text-xs text-[#4A4958]">
          Enter payment details after reviewing the customer&apos;s Google Form submission and checking the STARKVEN business bank/UPI account.
        </p>

        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-[#111018]">Amount Received (INR)</span>
            <input
              type="number"
              min={1}
              required
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              disabled={isLocked}
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#111018]">Currency</span>
            <input
              type="text"
              value={payCurrency}
              readOnly
              className="w-full rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-3 py-2 font-mono text-[#4A4958]"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#111018]">Payment Date</span>
            <input
              type="date"
              required
              value={payDate}
              onChange={(e) => setPayDate(e.target.value)}
              disabled={isLocked}
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#111018]">Payer Name</span>
            <input
              type="text"
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              disabled={isLocked}
              placeholder="Account / UPI sender name"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#111018]">Payment Application / Method</span>
            <input
              type="text"
              required
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              disabled={isLocked}
              placeholder="UPI / GPay / PhonePe / NEFT"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-[#111018]">Transaction ID / UTR</span>
            <input
              type="text"
              required
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              disabled={isLocked}
              placeholder="UTR / Bank Reference"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
          <label className="space-y-1 sm:col-span-3">
            <span className="font-semibold text-[#111018]">Google Form Response Reference (Optional)</span>
            <input
              type="text"
              value={googleFormSubmissionRef}
              onChange={(e) => setGoogleFormSubmissionRef(e.target.value)}
              disabled={isLocked}
              placeholder="Form response timestamp or ID"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
          <label className="space-y-1 sm:col-span-3">
            <span className="font-semibold text-[#111018]">Internal Administrator Notes</span>
            <textarea
              rows={2}
              value={payNotes}
              onChange={(e) => setPayNotes(e.target.value)}
              disabled={isLocked}
              placeholder="Bank statement / UPI reconciliation note (internal only)"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
          <label className="space-y-1 sm:col-span-3">
            <span className="font-semibold text-[#111018]">
              Reason / Clarification (Required for Request More Info or Reject)
            </span>
            <input
              type="text"
              value={verificationReason}
              onChange={(e) => setVerificationReason(e.target.value)}
              disabled={isLocked}
              placeholder="e.g. UTR not found on statement, please re-check transaction ID"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2"
            />
          </label>
        </div>

        {Number(payAmount) > remainingBalance && defaultAmountInr > 0 ? (
          <label className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 cursor-pointer">
            <input
              type="checkbox"
              checked={allowOverpayment}
              onChange={(e) => setAllowOverpayment(e.target.checked)}
              disabled={isLocked}
              className="mt-0.5 h-4 w-4 accent-[#6D28D9]"
            />
            <span>
              Amount exceeds outstanding balance of ₹{remainingBalance.toLocaleString("en-IN")}. Approve this explicit overpayment/adjustment.
            </span>
          </label>
        ) : null}

        <label className="flex items-start gap-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3 text-xs text-[#111018] cursor-pointer">
          <input
            type="checkbox"
            checked={bankVerifiedChecked}
            onChange={(e) => setBankVerifiedChecked(e.target.checked)}
            disabled={isLocked}
            className="mt-0.5 h-4 w-4 accent-[#6D28D9]"
          />
          <span>
            I independently checked the official STARKVEN business bank/UPI account and confirmed that this money has actually been received.
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={payLoading || isLocked}
            onClick={() => handleVerificationAction("mark_pending_verification")}
            className="rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9] disabled:opacity-50 cursor-pointer"
          >
            Save as Pending Verification
          </button>
          <button
            type="submit"
            disabled={payLoading || isLocked}
            className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
          >
            {payLoading ? "Verifying..." : "Confirm Payment"}
          </button>
          <button
            type="button"
            disabled={payLoading || isLocked}
            onClick={() => handleVerificationAction("request_more_info")}
            className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
          >
            Request More Information
          </button>
          <button
            type="button"
            disabled={payLoading || isLocked}
            onClick={() => handleVerificationAction("reject_payment")}
            className="rounded-full border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
          >
            Reject Payment
          </button>
        </div>

        {payMsg ? (
          <p
            className={`rounded-xl border px-3 py-2 text-xs ${
              payMsg.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            {payMsg.text}
          </p>
        ) : null}
      </form>

      {/* Section 3: Payment Verified — Ready for Project Approval */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Play className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-[#111018]">
              {isInitialRequirementMet
                ? "Payment Verified — Ready for Project Approval"
                : "Project Approval (Awaiting Initial Payment)"}
            </h3>
          </div>
          {projectStatus ? (
            <span className="rounded-full border border-[#E6E4F0] bg-[#FAF9FE] px-3 py-1 font-mono text-[10px] font-semibold uppercase text-[#111018]">
              Project: {projectStatus}
              {projectStartDate ? ` (Started ${projectStartDate})` : ""}
            </span>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-4 text-xs rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5">
          <div>
            <p className="text-[#4A4958]">Quotation Amount</p>
            <p className="font-semibold text-[#111018]">₹{defaultAmountInr.toLocaleString("en-IN")}</p>
          </div>
          <div>
            <p className="text-[#4A4958]">Total Verified Amount</p>
            <p className="font-semibold text-emerald-700">₹{totalVerifiedPaidInr.toLocaleString("en-IN")}</p>
          </div>
          <div>
            <p className="text-[#4A4958]">Outstanding Balance</p>
            <p className="font-semibold text-[#6D28D9]">₹{remainingBalance.toLocaleString("en-IN")}</p>
          </div>
          <div>
            <p className="text-[#4A4958]">Agreed Initial Payment</p>
            <p className="font-semibold text-[#111018]">₹{agreedTargetInr.toLocaleString("en-IN")}</p>
          </div>
        </div>

        {!isInitialRequirementMet ? (
          <div className="space-y-2">
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Agreed initial payment has not been reached (remaining ₹{remainingForStart.toLocaleString("en-IN")}). Enter an administrator override reason below only if approving early.
            </p>
            <input
              type="text"
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              disabled={isLocked}
              placeholder="Optional admin override reason (min 5 characters)"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2 text-xs"
            />
          </div>
        ) : null}

        <label className="flex items-start gap-2 text-xs text-[#111018] cursor-pointer">
          <input
            type="checkbox"
            checked={confirmApproveProject}
            onChange={(e) => setConfirmApproveProject(e.target.checked)}
            disabled={(!isInitialRequirementMet && overrideReason.trim().length < 5) || isLocked}
            className="mt-0.5 h-4 w-4 accent-[#6D28D9]"
          />
          <span>
            I explicitly approve this project to transition to ACTIVE status and begin delivery.
          </span>
        </label>

        <button
          type="button"
          disabled={
            approveLoading ||
            (!isInitialRequirementMet && overrideReason.trim().length < 5) ||
            isLocked
          }
          onClick={handleApproveProject}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{approveLoading ? "Approving..." : "Approve Project"}</span>
        </button>

        {approveMsg ? (
          <p
            className={`rounded-xl border px-3 py-2 text-xs ${
              approveMsg.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            {approveMsg.text}
          </p>
        ) : null}
      </div>

      {/* Official Payment Receipts */}
      {paymentReceipts.length > 0 ? (
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-[#111018]">
              Official Payment Receipts
            </h3>
          </div>

          {receiptMsg ? (
            <p
              className={`rounded-xl border px-3 py-2 text-xs ${
                receiptMsg.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-red-200 bg-red-50 text-red-900"
              }`}
            >
              {receiptMsg.text}
            </p>
          ) : null}

          <div className="space-y-3">
            {paymentReceipts.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono font-bold text-[#111018]">{r.receipt_number}</p>
                    <p className="font-mono text-[11px] text-[#6D28D9] break-all">
                      Verification ID: {r.verification_id}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        r.receipt_status === "verified"
                          ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                          : "border-rose-300 bg-rose-50 text-rose-900"
                      }`}
                    >
                      {r.receipt_status}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        r.pdf_status === "generated"
                          ? "border-[#D1CCE6] bg-white text-[#111018]"
                          : "border-amber-300 bg-amber-50 text-amber-900"
                      }`}
                    >
                      PDF: {r.pdf_status}
                    </span>
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-3 text-[#4A4958]">
                  <p>
                    Verified Amount:{" "}
                    <strong className="text-[#111018]">
                      ₹{Number(r.amount_received_inr || 0).toLocaleString("en-IN")}
                    </strong>
                  </p>
                  <p>
                    Payment Date: <strong className="text-[#111018]">{r.payment_date}</strong>
                  </p>
                  <p>
                    Reference:{" "}
                    <strong className="font-mono text-[#111018]">
                      {maskPaymentReference(r.payment_reference) || "—"}
                    </strong>
                  </p>
                </div>

                {r.pdf_error ? (
                  <p className="text-[11px] text-rose-700">PDF Error: {r.pdf_error}</p>
                ) : null}
                {r.revoked_reason ? (
                  <p className="text-[11px] text-rose-700">Revoked: {r.revoked_reason}</p>
                ) : null}

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`/api/admin/receipts/${r.id}/pdf`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#111018] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#6D28D9]"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" />
                    <span>Download Payment Receipt PDF</span>
                  </a>
                  <a
                    href={`/api/admin/receipts/${r.id}/pdf?preview=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#111018] hover:border-[#6D28D9]"
                  >
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    <span>Preview Receipt</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(r.verification_id);
                      setCopiedId(r.id);
                      setTimeout(() => setCopiedId(null), 2000);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#111018] hover:border-[#6D28D9] cursor-pointer"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>{copiedId === r.id ? "Copied" : "Copy Verification ID"}</span>
                  </button>
                  <a
                    href={`/verify-payment/${encodeURIComponent(r.verification_id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#6D28D9] hover:border-[#6D28D9]"
                  >
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    <span>Open Verification Page</span>
                  </a>
                  {r.receipt_status === "verified" ? (
                    <button
                      type="button"
                      disabled={Boolean(receiptActionLoading)}
                      onClick={() => handleReceiptAction(r.id, "send-email")}
                      className="inline-flex items-center gap-1 rounded-full bg-[#6D28D9] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
                    >
                      <Mail className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {receiptActionLoading === `${r.id}:send-email`
                          ? "Sending..."
                          : "Send Verified Payment Receipt"}
                      </span>
                    </button>
                  ) : null}
                  {r.pdf_status !== "generated" ? (
                    <button
                      type="button"
                      disabled={Boolean(receiptActionLoading)}
                      onClick={() => handleReceiptAction(r.id, "regenerate")}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      <span>Regenerate PDF</span>
                    </button>
                  ) : null}
                  {r.receipt_status === "verified" ? (
                    <button
                      type="button"
                      disabled={Boolean(receiptActionLoading)}
                      onClick={() => handleReceiptAction(r.id, "revoke")}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-900 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                    >
                      <ShieldOff className="h-3 w-3" aria-hidden="true" />
                      <span>Revoke</span>
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Verified Payment History */}
      {paymentRecords.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-[#111018]">Payment History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 px-3">Amount</th>
                  <th className="py-2 px-3">Method</th>
                  <th className="py-2 px-3">Payer</th>
                  <th className="py-2 px-3">Reference</th>
                  <th className="py-2 pl-3">Notes</th>
                </tr>
              </thead>
              <tbody>
                {paymentRecords.map((rec) => (
                  <tr key={rec.id} className="border-b border-[#E6E4F0]/60">
                    <td className="py-2 pr-3 font-mono">{rec.payment_date}</td>
                    <td className="py-2 px-3 font-semibold text-[#111018]">
                      ₹{Number(rec.amount_received_inr || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-2 px-3">{rec.payment_method}</td>
                    <td className="py-2 px-3">{rec.payer_name || "—"}</td>
                    <td className="py-2 px-3 font-mono">
                      {maskPaymentReference(rec.payment_reference) || "—"}
                    </td>
                    <td className="py-2 pl-3 text-[#4A4958]">{rec.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Historical Portal Submissions Archive (Read-Only) */}
      {paymentSubmissions.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-2">
          <h3 className="font-display text-sm font-bold text-[#111018]">
            Historical Customer Submissions (Read-Only)
          </h3>
          <ul className="space-y-1 text-xs text-[#4A4958]">
            {paymentSubmissions.map((sub) => (
              <li key={sub.id}>
                ₹{Number(sub.reported_amount_inr || 0).toLocaleString("en-IN")} · {sub.payment_method} ·{" "}
                {sub.payment_date} · Ref: {maskPaymentReference(sub.utr_reference) || "—"} ({sub.submission_status})
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Email Delivery Logs */}
      {emailLogs.length > 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-[#111018]">Email Delivery Logs</h3>
          <div className="space-y-2 text-xs">
            {emailLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3"
              >
                <div>
                  <p className="font-semibold text-[#111018]">
                    {log.email_type} → {log.recipient_email}
                  </p>
                  <p className="text-[11px] text-[#4A4958]">
                    Status: <span className="font-mono font-semibold">{log.status}</span>
                    {log.error_message ? ` — ${log.error_message}` : ""}
                  </p>
                </div>
                <EmailRetryButton
                  logId={log.id}
                  status={log.status}
                  retryCount={log.retry_count ?? 0}
                  hasQuotation={true}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Cancel Quotation */}
      {!isLocked ? (
        <form onSubmit={handleCancel} className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-rose-800">
            <Ban className="h-4 w-4" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold">Cancel Quotation</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Cancellation reason"
              className="flex-1 min-w-[220px] rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={cancelLoading}
              className="rounded-full border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
            >
              {cancelLoading ? "Cancelling..." : "Cancel Quotation"}
            </button>
          </div>
          {cancelMsg ? <p className="text-xs text-[#4A4958]">{cancelMsg}</p> : null}
        </form>
      ) : null}
    </div>
  );
}
