export interface GooglePaymentFormPrefillInput {
  quoteRef: string;
  customerName?: string | null;
  customerEmail?: string | null;
  businessName?: string | null;
  amountDueInr?: number | null;
}

export interface GooglePaymentFormResolution {
  configured: boolean;
  baseUrl: string | null;
  prefilledUrl: string | null;
  reason: string | null;
}

export const DEFAULT_APPROVED_GOOGLE_FORM_URL = "https://forms.gle/uCW4Q1tmTW7t1zAV8";

export function sanitizeGoogleFormBaseUrl(raw: string | null | undefined): string | null {
  const trimmed = (raw || "").trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== "docs.google.com" && host !== "forms.gle") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getConfiguredGooglePaymentFormUrl(overrideUrl?: string | null): string {
  const override = sanitizeGoogleFormBaseUrl(overrideUrl);
  if (override) return override;
  const envUrl = sanitizeGoogleFormBaseUrl(process.env.GOOGLE_PAYMENT_FORM_URL);
  if (envUrl) return envUrl;
  return DEFAULT_APPROVED_GOOGLE_FORM_URL;
}

/**
 * Resolves the Google Forms payment confirmation URL and appends non-sensitive
 * prefill parameters when Google Form entry IDs are configured.
 * Prefilled URLs are strictly convenience UX and never treated as trusted proof of payment.
 */
export function resolveGooglePaymentFormUrl(
  prefill?: GooglePaymentFormPrefillInput | null,
  overrideUrl?: string | null
): GooglePaymentFormResolution {
  const baseUrl = getConfiguredGooglePaymentFormUrl(overrideUrl);
  if (!baseUrl) {
    return {
      configured: false,
      baseUrl: null,
      prefilledUrl: null,
      reason:
        "GOOGLE_PAYMENT_FORM_URL is not configured yet. Configure the official Google Forms payment confirmation URL in environment variables or Admin Settings.",
    };
  }

  if (!prefill) {
    return {
      configured: true,
      baseUrl,
      prefilledUrl: baseUrl,
      reason: null,
    };
  }

  try {
    const url = new URL(baseUrl);
    const entryQuoteRef = (process.env.GOOGLE_PAYMENT_FORM_ENTRY_QUOTE_REF || "").trim();
    const entryName = (process.env.GOOGLE_PAYMENT_FORM_ENTRY_NAME || "").trim();
    const entryEmail = (process.env.GOOGLE_PAYMENT_FORM_ENTRY_EMAIL || "").trim();
    const entryBusiness = (process.env.GOOGLE_PAYMENT_FORM_ENTRY_BUSINESS || "").trim();
    const entryAmount = (process.env.GOOGLE_PAYMENT_FORM_ENTRY_AMOUNT || "").trim();

    let addedPrefill = false;
    const setIfValidEntry = (entryKey: string, value: string | null | undefined) => {
      const cleanVal = (value || "").trim();
      if (!entryKey || !cleanVal) return;
      if (/^entry\.\d+$/.test(entryKey)) {
        url.searchParams.set(entryKey, cleanVal.slice(0, 160));
        addedPrefill = true;
      }
    };

    setIfValidEntry(entryQuoteRef, prefill.quoteRef);
    setIfValidEntry(entryName, prefill.customerName);
    setIfValidEntry(entryEmail, prefill.customerEmail);
    setIfValidEntry(entryBusiness, prefill.businessName);
    if (
      typeof prefill.amountDueInr === "number" &&
      Number.isFinite(prefill.amountDueInr) &&
      prefill.amountDueInr > 0
    ) {
      setIfValidEntry(entryAmount, String(Math.round(prefill.amountDueInr)));
    }

    if (addedPrefill && url.hostname.includes("docs.google.com")) {
      url.searchParams.set("usp", "pp_url");
    }

    return {
      configured: true,
      baseUrl,
      prefilledUrl: url.toString(),
      reason: null,
    };
  } catch {
    return {
      configured: true,
      baseUrl,
      prefilledUrl: baseUrl,
      reason: null,
    };
  }
}
