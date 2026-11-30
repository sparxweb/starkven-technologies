import {
  AGENCY_PACKAGES,
  calculatePackageEstimate,
  type CalculatedEstimate,
} from "@/config/packages";

export const CONTACT_SERVICE_OPTIONS = [
  "Web Development",
  "Digital Marketing",
  "AI & Automation",
  "Data Analytics",
  "Multiple Services",
  "Other",
] as const;

export const BUDGET_OPTIONS = [
  "STARKVEN Launch (₹4,999 setup + ₹14,999/mo)",
  "STARKVEN Growth (₹9,999 setup + ₹24,999/mo)",
  "STARKVEN Gold (₹19,999 setup + ₹39,999/mo)",
  "Custom Project (Under ₹25,000)",
  "Custom Project (₹25,000 – ₹75,000)",
  "Custom Project (₹75,000+)",
] as const;

export const PREFERRED_CONTACT_METHODS = ["Email", "Phone", "WhatsApp"] as const;

export interface ContactFormPayload {
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  service: string;
  estimatedBudget: string;
  websiteUrl?: string;
  preferredContact?: string;
  message: string;
  privacyAccepted: boolean;
  companyWebsiteConfirm?: string;
  estimatorInput?: {
    packageId: string;
    includeAdBudget?: boolean;
    monthlyAdBudgetInr?: number;
    domainEstimateInr?: number;
    hostingEstimateInr?: number;
    automationApiEstimateInr?: number;
    selectedUnpricedExtras?: string[];
  };
}

export type ContactFieldErrors = Partial<
  Record<
    | "fullName"
    | "businessName"
    | "email"
    | "phone"
    | "service"
    | "estimatedBudget"
    | "websiteUrl"
    | "preferredContact"
    | "message"
    | "privacyAccepted",
    string
  >
>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidPhoneNumber(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-().]/g, "");
  if (!cleaned) return false;
  // Indian 10-digit mobile (optionally +91 or 0 prefix)
  if (/^(?:\+91|91|0)?[6-9]\d{9}$/.test(cleaned)) return true;
  // General international E.164-compatible phone (8 to 15 digits)
  return /^\+?[1-9]\d{7,14}$/.test(cleaned);
}

export function isValidOptionalHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateContactPayload(
  input: Partial<ContactFormPayload>
): {
  valid: boolean;
  errors: ContactFieldErrors;
  sanitized: ContactFormPayload;
  recalculatedEstimate: CalculatedEstimate | null;
} {
  const errors: ContactFieldErrors = {};

  const fullName = String(input.fullName ?? "").trim();
  const businessName = String(input.businessName ?? "").trim();
  const email = String(input.email ?? "").trim();
  const phone = String(input.phone ?? "").trim();
  const service = String(input.service ?? "").trim();
  const estimatedBudget = String(input.estimatedBudget ?? "").trim();
  const websiteUrl = String(input.websiteUrl ?? "").trim();
  const preferredContact = String(input.preferredContact ?? "").trim();
  const message = String(input.message ?? "").trim();
  const privacyAccepted = Boolean(input.privacyAccepted);
  const companyWebsiteConfirm = String(input.companyWebsiteConfirm ?? "").trim();

  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = "Please enter your full name (2–100 characters).";
  }

  if (businessName.length < 2 || businessName.length > 120) {
    errors.businessName = "Please enter your business or organization name.";
  }

  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = "Please enter a valid email address.";
  }

  if (!isValidPhoneNumber(phone)) {
    errors.phone =
      "Please enter a valid Indian (+91 / 10-digit) or international phone number.";
  }

  if (
    !CONTACT_SERVICE_OPTIONS.includes(
      service as (typeof CONTACT_SERVICE_OPTIONS)[number]
    )
  ) {
    errors.service = "Please choose a service category.";
  }

  if (!estimatedBudget || estimatedBudget.length > 120) {
    errors.estimatedBudget = "Please select or specify an estimated budget.";
  }

  if (websiteUrl && !isValidOptionalHttpUrl(websiteUrl)) {
    errors.websiteUrl = "Please enter a valid URL starting with http:// or https://.";
  }

  if (
    preferredContact &&
    !PREFERRED_CONTACT_METHODS.includes(
      preferredContact as (typeof PREFERRED_CONTACT_METHODS)[number]
    )
  ) {
    errors.preferredContact = "Please choose a valid contact preference.";
  }

  if (message.length < 20 || message.length > 2000) {
    errors.message =
      "Please describe your project requirements (20–2000 characters).";
  }

  if (!privacyAccepted) {
    errors.privacyAccepted =
      "Please acknowledge the Privacy Policy before submitting.";
  }

  let recalculatedEstimate: CalculatedEstimate | null = null;
  if (
    input.estimatorInput &&
    typeof input.estimatorInput.packageId === "string" &&
    AGENCY_PACKAGES.some((p) => p.id === input.estimatorInput?.packageId)
  ) {
    recalculatedEstimate = calculatePackageEstimate(input.estimatorInput);
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      fullName,
      businessName,
      email,
      phone,
      service,
      estimatedBudget,
      websiteUrl: websiteUrl || undefined,
      preferredContact: preferredContact || undefined,
      message,
      privacyAccepted,
      companyWebsiteConfirm: companyWebsiteConfirm || undefined,
      estimatorInput: input.estimatorInput,
    },
    recalculatedEstimate,
  };
}

function firstParam(
  value: string | string[] | undefined
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function parseEstimatorQuery(
  params?: Record<string, string | string[] | undefined>
): {
  estimate: CalculatedEstimate | null;
  estimatorInput?: ContactFormPayload["estimatorInput"];
} {
  if (!params) return { estimate: null };
  const packageId = firstParam(params.package);
  if (!packageId || !AGENCY_PACKAGES.some((p) => p.id === packageId)) {
    return { estimate: null };
  }

  const adBudgetRaw = Number(firstParam(params.adBudget) ?? 0);
  const domainRaw = Number(firstParam(params.domain) ?? 0);
  const hostingRaw = Number(firstParam(params.hosting) ?? 0);
  const automationRaw = Number(firstParam(params.automation) ?? 0);
  const extrasRaw = firstParam(params.extras);
  const selectedUnpricedExtras = extrasRaw
    ? extrasRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const estimatorInput: NonNullable<ContactFormPayload["estimatorInput"]> = {
    packageId,
    includeAdBudget: Number.isFinite(adBudgetRaw) && adBudgetRaw > 0,
    monthlyAdBudgetInr: Number.isFinite(adBudgetRaw) ? adBudgetRaw : 0,
    domainEstimateInr: Number.isFinite(domainRaw) ? domainRaw : 0,
    hostingEstimateInr: Number.isFinite(hostingRaw) ? hostingRaw : 0,
    automationApiEstimateInr: Number.isFinite(automationRaw) ? automationRaw : 0,
    selectedUnpricedExtras,
  };

  return {
    estimate: calculatePackageEstimate(estimatorInput),
    estimatorInput,
  };
}
