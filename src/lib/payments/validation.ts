const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;

function isValidUpiId(raw: string | null | undefined): boolean {
  const clean = (raw || "").trim();
  return UPI_ID_REGEX.test(clean);
}

export function sanitizeHttpUrl(rawUrl: string | null | undefined): string | null {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const SWIFT_REGEX = /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
const INR_ACCOUNT_REGEX = /^[0-9]{6,20}$/;
const GENERIC_ACCOUNT_REGEX = /^[A-Za-z0-9]{6,34}$/;

export interface PaymentDetailsInput {
  upiId?: string | null;
  upiPayeeName?: string | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankIfscCode?: string | null;
  bankName?: string | null;
  bankBranch?: string | null;
  paymentLinkUrl?: string | null;
  referenceNote?: string | null;
}

export function cleanOptionalText(val: unknown, maxLen = 160): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeAccountNumber(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const compact = raw.replace(/[\s-]+/g, "").trim();
  return compact.length > 0 ? compact : null;
}

export function normalizeIfscOrSwift(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const upper = raw.replace(/\s+/g, "").toUpperCase();
  return upper.length > 0 ? upper : null;
}

export function isValidIfscCode(raw: string): boolean {
  return IFSC_REGEX.test(raw.trim().toUpperCase());
}

export function isValidRoutingCode(raw: string, currency = "INR"): boolean {
  const code = raw.trim().toUpperCase();
  if (currency.toUpperCase() === "INR") {
    return IFSC_REGEX.test(code);
  }
  return IFSC_REGEX.test(code) || SWIFT_REGEX.test(code);
}

export function isValidBankAccountNumber(raw: string, currency = "INR"): boolean {
  const compact = raw.replace(/[\s-]+/g, "").trim();
  if (currency.toUpperCase() === "INR") {
    return INR_ACCOUNT_REGEX.test(compact);
  }
  return GENERIC_ACCOUNT_REGEX.test(compact);
}

export interface SanitizedPaymentDetails {
  upiId: string | null;
  upiPayeeName: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;
  bankIfscCode: string | null;
  bankName: string | null;
  bankBranch: string | null;
  paymentLinkUrl: string | null;
  referenceNote: string | null;
}

export function sanitizePaymentDetailsInput(
  raw: PaymentDetailsInput | null | undefined
): {
  details: SanitizedPaymentDetails;
  invalidPaymentLinkUrl: boolean;
} {
  const src = raw ?? {};
  const rawUrl = cleanOptionalText(src.paymentLinkUrl, 400);
  const safeUrl = rawUrl ? sanitizeHttpUrl(rawUrl) : null;

  return {
    invalidPaymentLinkUrl: Boolean(rawUrl && !safeUrl),
    details: {
      upiId: cleanOptionalText(src.upiId, 100),
      upiPayeeName: cleanOptionalText(src.upiPayeeName, 120),
      bankAccountName: cleanOptionalText(src.bankAccountName, 120),
      bankAccountNumber: normalizeAccountNumber(
        typeof src.bankAccountNumber === "string" ? src.bankAccountNumber.slice(0, 48) : null
      ),
      bankIfscCode: normalizeIfscOrSwift(
        typeof src.bankIfscCode === "string" ? src.bankIfscCode.slice(0, 20) : null
      ),
      bankName: cleanOptionalText(src.bankName, 120),
      bankBranch: cleanOptionalText(src.bankBranch, 120),
      paymentLinkUrl: safeUrl,
      referenceNote: cleanOptionalText(src.referenceNote, 120),
    },
  };
}

export function validatePaymentMethodDetails(params: {
  method: string;
  details: PaymentDetailsInput | null | undefined;
  currency?: string;
  hasQrAssetOrDynamicQr?: boolean;
  requireMethodFields?: boolean;
}):
  | { ok: true; details: SanitizedPaymentDetails }
  | { ok: false; message: string; fieldErrors?: Record<string, string> } {
  const currency = (params.currency || "INR").trim().toUpperCase();
  const methodLower = params.method.trim().toLowerCase();
  const { details, invalidPaymentLinkUrl } = sanitizePaymentDetailsInput(params.details);
  const fieldErrors: Record<string, string> = {};

  if (invalidPaymentLinkUrl) {
    fieldErrors.paymentLinkUrl = "Payment link URL must start with https:// or http://.";
    return {
      ok: false,
      message: fieldErrors.paymentLinkUrl,
      fieldErrors,
    };
  }

  // Always validate formats of any provided fields
  if (details.upiId && !isValidUpiId(details.upiId)) {
    fieldErrors.upiId = "Invalid UPI ID format. Use a valid handle such as businessname@bank.";
  }

  if (details.bankAccountNumber && !isValidBankAccountNumber(details.bankAccountNumber, currency)) {
    fieldErrors.bankAccountNumber =
      currency === "INR"
        ? "Bank account number must be 6 to 20 numeric digits (no symbols)."
        : "Bank account / IBAN must be 6 to 34 alphanumeric characters.";
  }

  if (details.bankIfscCode && !isValidRoutingCode(details.bankIfscCode, currency)) {
    fieldErrors.bankIfscCode =
      currency === "INR"
        ? "Invalid Indian IFSC code format (11 chars, e.g. HDFC0001234 with '0' as 5th character)."
        : "Invalid IFSC / SWIFT routing code format.";
  }

  if (params.requireMethodFields) {
    const includesBank = methodLower.includes("bank");
    const includesUpi = methodLower.includes("upi");

    if (includesBank) {
      if (!details.bankAccountName) {
        fieldErrors.bankAccountName = "Beneficiary account holder name is required.";
      }
      if (!details.bankAccountNumber) {
        fieldErrors.bankAccountNumber =
          fieldErrors.bankAccountNumber || "Bank account number is required.";
      }
      if (!details.bankIfscCode) {
        fieldErrors.bankIfscCode =
          fieldErrors.bankIfscCode || "IFSC / routing code is required.";
      }
      if (!details.bankName) {
        fieldErrors.bankName = "Bank name is required.";
      }
    }

    if (includesUpi) {
      const hasQr = Boolean(params.hasQrAssetOrDynamicQr);
      if (!details.upiId && !hasQr) {
        fieldErrors.upiId =
          fieldErrors.upiId || "Enter a verified Merchant UPI ID or attach a QR asset.";
      }
      if (details.upiId && !details.upiPayeeName && !hasQr) {
        fieldErrors.upiPayeeName = "Registered merchant payee name is required for UPI.";
      }
    }
  }

  const firstError = Object.values(fieldErrors)[0];
  if (firstError) {
    return {
      ok: false,
      message: firstError,
      fieldErrors,
    };
  }

  return { ok: true, details };
}
