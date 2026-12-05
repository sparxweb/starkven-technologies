import {
  calculateProjectEstimate,
  CONFIGURATOR_REQUIREMENT_OPTIONS,
  type ProjectEstimateResult,
  type RequirementSelectionInput,
} from "@/config/configurator";
import { findPackageByQuery } from "@/config/packages";

export interface PortalProjectRequestInput {
  packageId?: string | null;
  requirementKeys?: string[];
  requirementItems?: RequirementSelectionInput[];
  adBudgetInr?: number;
  domainFeeInr?: number;
  hostingMonthlyInr?: number;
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
    requirementItems: Array<{ key: string; quantity: number }>;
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

  const qtyMap = new Map<string, number>();
  if (Array.isArray(payload.requirementItems) && payload.requirementItems.length > 0) {
    for (const raw of payload.requirementItems) {
      if (!raw || typeof raw.key !== "string") continue;
      const key = raw.key.trim();
      const opt = CONFIGURATOR_REQUIREMENT_OPTIONS.find((o) => o.key === key);
      if (!opt) continue;
      const rawQty =
        typeof raw.quantity === "number" && Number.isFinite(raw.quantity)
          ? Math.floor(raw.quantity)
          : 1;
      if (rawQty <= 0) continue;
      const prevQty = qtyMap.get(key) ?? 0;
      const clamped = opt.allowQuantity
        ? Math.min(opt.maxQuantity, Math.max(1, prevQty + rawQty))
        : 1;
      qtyMap.set(key, clamped);
    }
  } else if (Array.isArray(payload.requirementKeys)) {
    for (const k of payload.requirementKeys) {
      if (typeof k !== "string") continue;
      const key = k.trim();
      if (VALID_ITEM_KEYS.has(key) && !qtyMap.has(key)) {
        qtyMap.set(key, 1);
      }
    }
  }

  const normalizedItems = Array.from(qtyMap.entries()).map(([key, quantity]) => ({
    key,
    quantity,
  }));

  const requirementKeys = normalizedItems.map((i) => i.key);

  if (!resolvedPkg && normalizedItems.length === 0) {
    errors.scope = "Select at least one STARKVEN package or custom requirement.";
  }

  const adBudgetInr =
    typeof payload.adBudgetInr === "number" && Number.isFinite(payload.adBudgetInr)
      ? Math.round(payload.adBudgetInr)
      : 0;
  if (adBudgetInr < 0 || adBudgetInr > 100000000) {
    errors.adBudgetInr = "Advertising budget must be between ₹0 and ₹10,00,00,000.";
  }

  const domainFeeInr =
    typeof payload.domainFeeInr === "number" && Number.isFinite(payload.domainFeeInr) && payload.domainFeeInr >= 0
      ? Math.round(payload.domainFeeInr)
      : 0;
  const hostingMonthlyInr =
    typeof payload.hostingMonthlyInr === "number" && Number.isFinite(payload.hostingMonthlyInr) && payload.hostingMonthlyInr >= 0
      ? Math.round(payload.hostingMonthlyInr)
      : 0;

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
    requirementItems: normalizedItems,
    adBudgetInr,
    domainFeeInr,
    hostingMonthlyInr,
  });

  return {
    valid: true,
    errors: {},
    sanitized: {
      packageId: estimate.packageId,
      requirementKeys,
      requirementItems: normalizedItems,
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
