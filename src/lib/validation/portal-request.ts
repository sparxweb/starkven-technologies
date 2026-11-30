import {
  calculateProjectEstimate,
  CONFIGURATOR_REQUIREMENT_OPTIONS,
  type ProjectEstimateResult,
} from "@/config/configurator";
import { findPackageByQuery } from "@/config/packages";

export interface PortalProjectRequestInput {
  packageId?: string | null;
  requirementKeys?: string[];
  adBudgetInr?: number;
  adBudgetNote?: string;
  businessName?: string;
  phone?: string;
  websiteUrl?: string;
  notes?: string;
  status?: "draft" | "submitted";
}

export interface PortalProjectRequestValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: {
    packageId: string | null;
    requirementKeys: string[];
    adBudgetInr: number;
    adBudgetNote: string;
    businessName: string;
    phone: string;
    websiteUrl: string;
    notes: string;
    status: "draft" | "submitted";
    estimate: ProjectEstimateResult;
  };
}

const VALID_ITEM_KEYS = new Set(CONFIGURATOR_REQUIREMENT_OPTIONS.map((i) => i.key));

export function validatePortalProjectRequest(
  payload: PortalProjectRequestInput
): PortalProjectRequestValidationResult {
  const errors: Record<string, string> = {};

  const rawPackageId = typeof payload.packageId === "string" ? payload.packageId.trim() : "";
  const resolvedPkg = rawPackageId ? findPackageByQuery(rawPackageId) : null;

  if (rawPackageId && rawPackageId !== "custom-only" && !resolvedPkg) {
    errors.packageId = "Selected package does not match an approved STARKVEN package.";
  }

  const requirementKeys = Array.isArray(payload.requirementKeys)
    ? payload.requirementKeys
        .filter((k): k is string => typeof k === "string")
        .map((k) => k.trim())
        .filter((k) => VALID_ITEM_KEYS.has(k))
    : [];

  if (!resolvedPkg && requirementKeys.length === 0) {
    errors.scope = "Select at least one STARKVEN package or custom requirement.";
  }

  const adBudgetInr =
    typeof payload.adBudgetInr === "number" && Number.isFinite(payload.adBudgetInr)
      ? Math.round(payload.adBudgetInr)
      : 0;
  if (adBudgetInr < 0 || adBudgetInr > 100000000) {
    errors.adBudgetInr = "Advertising budget must be between ₹0 and ₹10,00,00,000.";
  }

  const businessName =
    typeof payload.businessName === "string" ? payload.businessName.trim().slice(0, 140) : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim().slice(0, 32) : "";
  const websiteUrl =
    typeof payload.websiteUrl === "string" ? payload.websiteUrl.trim().slice(0, 240) : "";
  const notes = typeof payload.notes === "string" ? payload.notes.trim().slice(0, 4000) : "";
  const adBudgetNote =
    typeof payload.adBudgetNote === "string" ? payload.adBudgetNote.trim().slice(0, 300) : "";

  if (websiteUrl) {
    try {
      const normalized = /^https?:\/\//i.test(websiteUrl) ? websiteUrl : `https://${websiteUrl}`;
      const parsed = new URL(normalized);
      if (!parsed.hostname.includes(".")) {
        errors.websiteUrl = "Please enter a valid website domain (e.g. https://company.com).";
      }
    } catch {
      errors.websiteUrl = "Please enter a valid website URL.";
    }
  }

  if (phone) {
    const digits = phone.replace(/[^\d]/g, "");
    if (digits.length < 7 || digits.length > 15) {
      errors.phone = "Please enter a valid phone number (7 to 15 digits).";
    }
  }

  const status: "draft" | "submitted" = payload.status === "draft" ? "draft" : "submitted";

  if (status === "submitted" && businessName.length < 2) {
    errors.businessName = "Please enter your business or brand name before submitting.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const estimate = calculateProjectEstimate({
    packageId: resolvedPkg?.id ?? null,
    requirementKeys,
    adBudgetInr,
  });

  return {
    valid: true,
    errors: {},
    sanitized: {
      packageId: estimate.packageId,
      requirementKeys,
      adBudgetInr: estimate.adBudgetInr,
      adBudgetNote,
      businessName,
      phone,
      websiteUrl,
      notes,
      status,
      estimate,
    },
  };
}
