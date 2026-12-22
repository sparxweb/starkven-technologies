import type { SupportedLanguage } from "@/config/locale";
import { translate } from "@/lib/i18n/dictionaries";

export function formatInr(
  amount: number | null | undefined,
  locale = "en-IN"
): string {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString(locale)}`;
}

export function getPaymentStatusDisplay(
  status: string | null | undefined,
  paymentStatus: string | null | undefined,
  lang: SupportedLanguage = "en"
): {
  label: string;
  tone: "unpaid" | "instructions" | "paid" | "cancelled";
} {
  const st = (status || "").toLowerCase();
  const ps = (paymentStatus || "").toLowerCase();

  if (ps === "refunded" || st === "refunded") {
    return {
      label:
        lang === "fr"
          ? "REMBOURSÉ"
          : lang === "ar"
            ? "مسترد"
            : lang === "ur"
              ? "واپس شدہ"
              : "REFUNDED",
      tone: "cancelled",
    };
  }
  if (ps === "paid" || ps === "verified_paid" || st === "paid") {
    return { label: translate(lang, "portal.statusPaid"), tone: "paid" };
  }
  if (ps === "partially_paid") {
    return {
      label:
        lang === "fr"
          ? "PARTIELLEMENT PAYÉ"
          : lang === "ar"
            ? "مدفوع جزئياً"
            : lang === "ur"
              ? "جزوی ادا شدہ"
              : "PARTIALLY PAID",
      tone: "instructions",
    };
  }
  if (ps === "payment_reported" || ps === "awaiting_admin_verification") {
    return {
      label: translate(lang, "payment.statusAwaitingVerification"),
      tone: "instructions",
    };
  }
  if (ps === "payment_rejected") {
    return {
      label: translate(lang, "payment.statusRejected"),
      tone: "cancelled",
    };
  }
  if (ps === "cancelled" || st === "cancelled" || st === "rejected") {
    return { label: translate(lang, "portal.statusCancelled"), tone: "cancelled" };
  }
  if (ps === "instructions_sent" || st === "payment_instructions_sent") {
    return { label: translate(lang, "portal.statusInstructionsSent"), tone: "instructions" };
  }
  return { label: translate(lang, "portal.statusUnpaid"), tone: "unpaid" };
}

export function getStatusBadgeClasses(tone: "unpaid" | "instructions" | "paid" | "cancelled"): string {
  switch (tone) {
    case "paid":
      return "border-emerald-300 bg-emerald-50 text-emerald-900";
    case "instructions":
      return "border-[#C4B5FD] bg-[#F4F0FF] text-[#6D28D9]";
    case "cancelled":
      return "border-red-200 bg-red-50 text-red-800";
    default:
      return "border-amber-300 bg-amber-50 text-amber-900";
  }
}
