import {
  AGENCY_PACKAGES,
  findPackageByQuery,
  type AgencyPackage,
} from "../../config/packages";

export const CONTACT_SERVICE_OPTIONS = [
  "Web Development",
  "Digital Marketing",
  "AI & Automation",
  "Data Analytics",
  "Multiple Services",
  "Other",
] as const;

export const BUDGET_OPTIONS = [
  "Under ₹10,000",
  "₹10,000–₹25,000",
  "₹25,000–₹50,000",
  "₹50,000–₹1,00,000",
  "Above ₹1,00,000",
  "Not sure yet",
] as const;

export const PACKAGE_INTEREST_OPTIONS = [
  "Not decided",
  "STARKVEN Launch",
  "STARKVEN Growth",
  "STARKVEN Gold",
] as const;

export const PREFERRED_CONTACT_METHODS = ["Email", "Phone", "WhatsApp"] as const;

export interface ContactFormPayload {
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  service: string;
  estimatedBudget: string;
  packageInterested?: string;
  websiteUrl?: string;
  preferredContact?: string;
  message: string;
  privacyAccepted: boolean;
  companyWebsiteConfirm?: string;
}

export type ContactFieldErrors = Partial<
  Record<
    | "fullName"
    | "businessName"
    | "email"
    | "phone"
    | "service"
    | "estimatedBudget"
    | "packageInterested"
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
  if (/^(?:\+91|91|0)?[6-9]\d{9}$/.test(cleaned)) return true;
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
  selectedPackage: AgencyPackage | null;
} {
  const errors: ContactFieldErrors = {};

  const fullName = String(input.fullName ?? "").trim();
  const businessName = String(input.businessName ?? "").trim();
  const email = String(input.email ?? "").trim();
  const phone = String(input.phone ?? "").trim();
  const service = String(input.service ?? "").trim();
  const estimatedBudget = String(input.estimatedBudget ?? "").trim();
  const packageInterested = String(
    input.packageInterested ?? "Not decided"
  ).trim();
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

  if (
    !BUDGET_OPTIONS.includes(
      estimatedBudget as (typeof BUDGET_OPTIONS)[number]
    )
  ) {
    errors.estimatedBudget = "Please select your approximate budget range.";
  }

  if (
    packageInterested &&
    !PACKAGE_INTEREST_OPTIONS.includes(
      packageInterested as (typeof PACKAGE_INTEREST_OPTIONS)[number]
    )
  ) {
    errors.packageInterested = "Please select a valid package option.";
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

  const selectedPackage =
    packageInterested && packageInterested !== "Not decided"
      ? AGENCY_PACKAGES.find((p) => p.name === packageInterested) ?? null
      : null;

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
      packageInterested: packageInterested || "Not decided",
      websiteUrl: websiteUrl || undefined,
      preferredContact: preferredContact || undefined,
      message,
      privacyAccepted,
      companyWebsiteConfirm: companyWebsiteConfirm || undefined,
    },
    selectedPackage,
  };
}

export function parsePackageQuery(
  params?: Record<string, string | string[] | undefined>
): AgencyPackage | null {
  if (!params) return null;
  const raw = Array.isArray(params.package) ? params.package[0] : params.package;
  return findPackageByQuery(raw);
}
