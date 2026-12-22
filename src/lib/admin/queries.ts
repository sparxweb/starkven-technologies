import { matchesSearchTerms } from "@/lib/admin/filters";
import { normalizePaymentState, type CanonicalPaymentState } from "@/lib/payments/state-machine";

export interface PaymentFilterInputRow {
  quotation_id: string;
  payment_method?: string | null;
  payment_date?: string | null;
  payment_reference?: string | null;
  record_type?: string | null;
}

export interface QuotationFilterMeta {
  id: string;
  quote_ref?: string | null;
  status?: string | null;
  payment_status?: string | null;
  first_month_total_inr?: number | null;
  total_verified_paid_inr?: number | null;
  contact_json?: unknown;
}

export function normalizePaymentMethodKey(method: string | null | undefined): string {
  const raw = String(method || "").trim().toLowerCase();
  if (!raw) return "other";
  if (
    raw === "bank_transfer" ||
    raw.includes("bank transfer") ||
    raw.includes("neft") ||
    raw.includes("rtgs") ||
    raw.includes("imps") ||
    raw.includes("wire")
  ) {
    return "bank_transfer";
  }
  if (raw === "upi" || raw.includes("upi")) {
    return "upi";
  }
  if (raw === "card" || raw.includes("card") || raw.includes("stripe")) {
    return "card";
  }
  if (raw === "razorpay") {
    return "razorpay";
  }
  return raw === "other" ? "other" : raw;
}

export function matchesPaymentMethodFilter(
  actualMethod: string | null | undefined,
  filterValue: string
): boolean {
  const filter = filterValue.trim().toLowerCase();
  if (!filter || filter === "all") return true;
  const actualRaw = String(actualMethod || "").trim().toLowerCase();
  const normalized = normalizePaymentMethodKey(actualMethod);
  return normalized === filter || actualRaw === filter;
}

export function matchesPaymentStatusFilter(
  params: {
    quotationStatus?: string | null;
    paymentStatus?: string | null;
    recordType?: string | null;
    totalVerifiedPaidInr?: number | null;
    firstMonthTotalInr?: number | null;
  },
  filterValue: string
): boolean {
  const filter = filterValue.trim().toLowerCase();
  if (!filter || filter === "all") return true;

  const isRefundRow = String(params.recordType || "").toLowerCase() === "refund";
  const state: CanonicalPaymentState = normalizePaymentState({
    quotationStatus: params.quotationStatus,
    paymentStatus: params.paymentStatus,
    totalVerifiedPaidInr: Number(params.totalVerifiedPaidInr ?? 0),
    firstMonthTotalInr: Number(params.firstMonthTotalInr ?? 0),
  });

  if (filter === "refunded") {
    return isRefundRow || state === "refunded";
  }
  if (filter === "paid") {
    return !isRefundRow && state === "paid";
  }
  if (filter === "partially_paid") {
    return !isRefundRow && state === "partially_paid";
  }
  if (
    filter === "awaiting_admin_verification" ||
    filter === "awaiting" ||
    filter === "payment_reported"
  ) {
    return state === "awaiting_admin_verification" || state === "payment_reported";
  }
  if (filter === "payment_rejected") {
    return state === "payment_rejected";
  }
  if (filter === "instructions" || filter === "instructions_sent") {
    return state === "instructions_sent";
  }
  if (filter === "unpaid") {
    return (
      !isRefundRow &&
      state !== "paid" &&
      state !== "cancelled" &&
      state !== "refunded"
    );
  }
  if (filter === "cancelled") {
    return state === "cancelled";
  }

  return state === filter;
}

export function filterPaymentLedgerRows<T extends PaymentFilterInputRow>(params: {
  payments: T[];
  quoteById: Map<string, QuotationFilterMeta>;
  invoiceByQuoteId: Map<string, { billing_id?: string | null }>;
  qSearch: string;
  statusFilter: string;
  methodFilter: string;
  dateFilter: string;
}): T[] {
  const {
    payments,
    quoteById,
    invoiceByQuoteId,
    qSearch,
    statusFilter,
    methodFilter,
    dateFilter,
  } = params;

  return payments.filter((p) => {
    const quote = quoteById.get(p.quotation_id);
    const inv = invoiceByQuoteId.get(p.quotation_id);
    const contact = (quote?.contact_json ?? {}) as {
      full_name?: string;
      email?: string;
    };

    if (
      !matchesPaymentStatusFilter(
        {
          quotationStatus: quote?.status,
          paymentStatus: quote?.payment_status ?? "paid",
          recordType: p.record_type,
          totalVerifiedPaidInr: quote?.total_verified_paid_inr,
          firstMonthTotalInr: quote?.first_month_total_inr,
        },
        statusFilter
      )
    ) {
      return false;
    }

    if (!matchesPaymentMethodFilter(p.payment_method, methodFilter)) {
      return false;
    }

    if (dateFilter && !String(p.payment_date || "").startsWith(dateFilter)) {
      return false;
    }

    return matchesSearchTerms(
      [
        contact.full_name,
        contact.email,
        quote?.quote_ref,
        inv?.billing_id,
        p.payment_reference,
      ],
      qSearch
    );
  });
}
