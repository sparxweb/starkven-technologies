import type { SupportedLanguage } from "@/config/locale";

export type CanonicalPaymentState =
  | "instructions_not_sent"
  | "instructions_sent"
  | "payment_reported"
  | "awaiting_admin_verification"
  | "info_required"
  | "paid"
  | "partially_paid"
  | "payment_rejected"
  | "refunded"
  | "cancelled";

export const FORBIDDEN_SENSITIVE_BANK_PATTERN =
  /\b(upi\s*pin|atm\s*pin|card\s*pin|cvv|cvc|net\s*banking\s*password|bank\s*password|login\s*password|mpin|tpin|otp\s*code)\b/i;

export function normalizePaymentState(params: {
  quotationStatus?: string | null;
  paymentStatus?: string | null;
  hasPendingSubmission?: boolean;
  totalVerifiedPaidInr?: number;
  firstMonthTotalInr?: number;
}): CanonicalPaymentState {
  const st = (params.quotationStatus || "").toLowerCase().trim();
  const ps = (params.paymentStatus || "").toLowerCase().trim();

  if (ps === "refunded" || st === "refunded") return "refunded";
  if (ps === "cancelled" || st === "cancelled" || st === "rejected") return "cancelled";

  const expected = Math.max(0, Number(params.firstMonthTotalInr || 0));
  const verifiedTotal = Math.max(0, Number(params.totalVerifiedPaidInr || 0));

  if (ps === "paid" || ps === "verified_paid" || st === "paid") {
    if (expected > 0 && verifiedTotal > 0 && verifiedTotal < expected) {
      return "partially_paid";
    }
    return "paid";
  }
  if (ps === "partially_paid") return "partially_paid";
  if (params.hasPendingSubmission || ps === "awaiting_admin_verification") {
    return "awaiting_admin_verification";
  }
  if (ps === "payment_reported") return "payment_reported";
  if (ps === "info_required") return "info_required";
  if (ps === "payment_rejected") return "payment_rejected";
  if (ps === "instructions_sent" || st === "payment_instructions_sent") {
    return "instructions_sent";
  }
  return "instructions_not_sent";
}

export function getCanonicalPaymentStateLabel(
  state: CanonicalPaymentState,
  lang: SupportedLanguage = "en"
): { label: string; badgeClass: string } {
  const isFr = lang === "fr";
  switch (state) {
    case "paid":
      return {
        label: isFr ? "PAIEMENT VÉRIFIÉ" : "PAYMENT VERIFIED",
        badgeClass: "border-emerald-300 bg-emerald-50 text-emerald-900",
      };
    case "partially_paid":
      return {
        label: isFr ? "PARTIELLEMENT PAYÉ" : "PARTIALLY PAID",
        badgeClass: "border-teal-300 bg-teal-50 text-teal-900",
      };
    case "payment_reported":
    case "awaiting_admin_verification":
      return {
        label: isFr
          ? "Soumis — En attente de vérification admin"
          : "Submitted — Awaiting Admin Verification",
        badgeClass: "border-sky-300 bg-sky-50 text-sky-900",
      };
    case "info_required":
      return {
        label: isFr
          ? "INFORMATIONS SUPPLÉMENTAIRES REQUISES"
          : "ADDITIONAL INFORMATION REQUIRED",
        badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
      };
    case "payment_rejected":
      return {
        label: isFr ? "REJETÉ" : "REJECTED",
        badgeClass: "border-rose-300 bg-rose-50 text-rose-900",
      };
    case "refunded":
      return {
        label: isFr ? "REMBOURSÉ" : "REFUNDED",
        badgeClass: "border-slate-300 bg-slate-100 text-slate-900",
      };
    case "cancelled":
      return {
        label: isFr ? "ANNULÉ" : "CANCELLED",
        badgeClass: "border-red-200 bg-red-50 text-red-800",
      };
    case "instructions_sent":
    case "instructions_not_sent":
    default:
      return {
        label: isFr ? "EN ATTENTE DE PAIEMENT" : "AWAITING PAYMENT",
        badgeClass: "border-[#C4B5FD] bg-[#F4F0FF] text-[#6D28D9]",
      };
  }
}

export function maskPaymentReference(raw: string | null | undefined): string {
  const clean = (raw || "").trim();
  if (!clean) return "";
  if (clean.length <= 4) return clean;
  if (clean.length <= 8) {
    return `${"*".repeat(clean.length - 4)}${clean.slice(-4)}`;
  }
  const head = clean.slice(0, 4);
  const tail = clean.slice(-4);
  const maskedLen = Math.max(4, clean.length - 8);
  return `${head}${"*".repeat(Math.min(8, maskedLen))}${tail}`;
}

export function canSubmitCustomerPayment(params: {
  quotationStatus?: string | null;
  paymentStatus?: string | null;
  totalVerifiedPaidInr?: number;
  firstMonthTotalInr?: number;
}): boolean {
  const state = normalizePaymentState(params);
  if (
    state === "paid" ||
    state === "cancelled" ||
    state === "refunded"
  ) {
    return false;
  }
  return true;
}

export interface CustomerPaymentReportInput {
  quotationId?: unknown;
  amountPaidInr?: unknown;
  currency?: unknown;
  paymentMethod?: unknown;
  paymentDate?: unknown;
  utrReference?: unknown;
  payerName?: unknown;
  customerNote?: unknown;
}

export function validateCustomerPaymentReport(
  input: CustomerPaymentReportInput
):
  | {
      ok: true;
      data: {
        quotationId: string;
        amountPaidInr: number;
        currency: "INR";
        paymentMethod: string;
        paymentDate: string;
        utrReference: string;
        payerName: string;
        customerNote: string;
      };
    }
  | { ok: false; code: string; message: string } {
  const quotationId = typeof input.quotationId === "string" ? input.quotationId.trim() : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(quotationId)) {
    return { ok: false, code: "INVALID_QUOTATION", message: "Valid quotation identifier is required." };
  }

  const currency = typeof input.currency === "string" ? input.currency.trim().toUpperCase() : "INR";
  if (currency !== "INR") {
    return {
      ok: false,
      code: "CURRENCY_MISMATCH",
      message: "Verified payments must match the quotation billing currency (INR).",
    };
  }

  const amountPaidInr =
    typeof input.amountPaidInr === "number"
      ? Math.round(input.amountPaidInr)
      : Number(String(input.amountPaidInr ?? "").trim());

  if (!Number.isFinite(amountPaidInr) || amountPaidInr <= 0 || amountPaidInr > 100_000_000) {
    return {
      ok: false,
      code: "INVALID_AMOUNT",
      message: "Enter a valid positive amount paid in INR.",
    };
  }

  const paymentMethod =
    typeof input.paymentMethod === "string" ? input.paymentMethod.trim().slice(0, 80) : "";
  if (paymentMethod.length < 2) {
    return {
      ok: false,
      code: "INVALID_METHOD",
      message: "Select the payment method used.",
    };
  }

  const paymentDate =
    typeof input.paymentDate === "string" ? input.paymentDate.trim() : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) {
    return {
      ok: false,
      code: "INVALID_DATE",
      message: "Enter a valid payment date (YYYY-MM-DD).",
    };
  }

  const maxFuture = new Date(Date.now() + 48 * 3600_000).toISOString().slice(0, 10);
  if (paymentDate > maxFuture) {
    return {
      ok: false,
      code: "INVALID_FUTURE_DATE",
      message: "Payment date cannot be in the future.",
    };
  }

  const utrReference =
    typeof input.utrReference === "string" ? input.utrReference.trim().slice(0, 160) : "";
  if (utrReference.length < 4 || !/^[a-zA-Z0-9._\-\/:\s]{4,160}$/.test(utrReference)) {
    return {
      ok: false,
      code: "INVALID_UTR",
      message: "Enter a valid UTR / transaction reference (at least 4 characters).",
    };
  }

  const payerName =
    typeof input.payerName === "string" ? input.payerName.trim().slice(0, 120) : "";
  const customerNote =
    typeof input.customerNote === "string" ? input.customerNote.trim().slice(0, 1000) : "";

  const combinedText = `${utrReference} ${payerName} ${customerNote}`;
  if (FORBIDDEN_SENSITIVE_BANK_PATTERN.test(combinedText)) {
    return {
      ok: false,
      code: "SENSITIVE_CREDENTIALS_REJECTED",
      message:
        "Do not submit UPI PINs, OTPs, card PINs, or banking passwords. STARKVEN only needs the transaction reference / UTR.",
    };
  }

  return {
    ok: true,
    data: {
      quotationId,
      amountPaidInr,
      currency: "INR",
      paymentMethod,
      paymentDate,
      utrReference,
      payerName,
      customerNote,
    },
  };
}
