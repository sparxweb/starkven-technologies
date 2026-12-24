import { AGENCY_PACKAGES, CUSTOM_ADDONS } from "@/config/packages";

export interface BriefAddonSelection {
  key: string;
  quantity: number;
}

export interface CalculatedBriefEstimate {
  packageSlug: string;
  packageName: string;
  baseSetupInr: number;
  baseMonthlyInr: number;
  setupTotalInr: number;
  monthlyTotalInr: number;
  hasCustomQuote: boolean;
  resolvedAddons: Array<{
    key: string;
    label: string;
    quantity: number;
    billingType: string;
    unitPriceInr: number;
    subtotalInr: number;
  }>;
}

export const BRIEF_ALLOWED_EXTENSIONS = [".pdf", ".docx"] as const;
export const BRIEF_MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const BRIEF_PIPELINE_STAGES = [
  "new",
  "reviewing",
  "proposal_sent",
  "won",
  "lost",
] as const;

export type BriefPipelineStage = (typeof BRIEF_PIPELINE_STAGES)[number];

/**
 * Deterministic server-authoritative INR calculation for project briefs.
 * Never trusts client-supplied totals or unit prices.
 */
export function calculateBriefEstimateInr(
  packageSlug: string,
  addonSelections: BriefAddonSelection[]
): CalculatedBriefEstimate | null {
  const pkg = AGENCY_PACKAGES.find((p) => p.slug === packageSlug);
  if (!pkg) return null;

  let setupTotalInr = pkg.setupFeeInr;
  let monthlyTotalInr = pkg.monthlyFeeInr;
  let hasCustomQuote = false;
  const resolvedAddons: CalculatedBriefEstimate["resolvedAddons"] = [];

  for (const sel of addonSelections) {
    if (!sel || typeof sel.key !== "string") continue;
    const def = CUSTOM_ADDONS.find((a) => a.key === sel.key);
    if (!def) continue;

    const rawQty = Number(sel.quantity);
    if (!Number.isFinite(rawQty) || rawQty <= 0) continue;
    const qty = Math.min(def.maxQuantity, Math.floor(rawQty));

    if (def.pricingStatus === "requires_quotation") {
      hasCustomQuote = true;
      resolvedAddons.push({
        key: def.key,
        label: def.label,
        quantity: 1,
        billingType: def.billingType,
        unitPriceInr: 0,
        subtotalInr: 0,
      });
      continue;
    }

    const subtotal = def.unitPriceInr * qty;
    if (def.billingType === "one_time") {
      setupTotalInr += subtotal;
    } else {
      monthlyTotalInr += subtotal;
    }
    resolvedAddons.push({
      key: def.key,
      label: def.label,
      quantity: qty,
      billingType: def.billingType,
      unitPriceInr: def.unitPriceInr,
      subtotalInr: subtotal,
    });
  }

  return {
    packageSlug: pkg.slug,
    packageName: pkg.name,
    baseSetupInr: pkg.setupFeeInr,
    baseMonthlyInr: pkg.monthlyFeeInr,
    setupTotalInr,
    monthlyTotalInr,
    hasCustomQuote,
    resolvedAddons,
  };
}

/**
 * Validates PDF (%PDF-) or DOCX (ZIP PK\x03\x04) file signature bytes.
 */
export function isValidBriefDocumentBytes(ext: string, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (ext === ".pdf") {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }
  if (ext === ".docx") {
    return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
  }
  return false;
}
