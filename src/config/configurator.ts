import {
  AGENCY_PACKAGES,
  CUSTOM_ADDONS,
  findPackageByQuery,
  type CustomAddonOption,
} from "./packages";

export type ConfiguratorCategoryId = "content" | "website" | "advertising";

export type ConfiguratorRequirementOption = CustomAddonOption;

export interface SelectedConfiguratorItem extends ConfiguratorRequirementOption {
  quantity: number;
  lineOneTimeInr: number;
  lineMonthlyInr: number;
  lineTotalInr: number;
}

export const CONFIGURATOR_CATEGORIES: ReadonlyArray<{
  id: ConfiguratorCategoryId;
  label: string;
  description: string;
}> = [
  {
    id: "content",
    label: "Social Media Content Add-Ons",
    description:
      "Per-item add-ons for extra Instagram posts, Reel editing, separately requested YouTube Shorts, or X posts (included in first payment, excluded from recurring monthly).",
  },
  {
    id: "website",
    label: "Website Add-Ons",
    description:
      "One-time additional website pages (₹1,000/page) or custom website features (quoted separately).",
  },
  {
    id: "advertising",
    label: "Instagram Advertising Add-Ons",
    description:
      "Recurring monthly management for additional Instagram ad campaigns (₹1,500/mo; ad spend paid directly to Meta).",
  },
];

export const CONFIGURATOR_REQUIREMENT_OPTIONS: readonly ConfiguratorRequirementOption[] =
  CUSTOM_ADDONS;

export const AD_BUDGET_TIERS = [
  { label: "No Paid Ad Spend Yet", amountInr: 0, note: "Organic & foundation only" },
  { label: "Starter Ads", amountInr: 5000, note: "Paid directly to Meta" },
  { label: "Growth Ads", amountInr: 15000, note: "Ongoing Instagram testing" },
  { label: "Scale Ads", amountInr: 30000, note: "Expanded local/regional reach" },
] as const;

export interface RequirementSelectionInput {
  key: string;
  quantity?: number;
}

export interface ProjectEstimateResult {
  packageId: string | null;
  packageName: string;
  packageSetupFeeInr: number;
  packageMonthlyFeeInr: number;
  addonsOneTimeInr: number;
  addonsMonthlyInr: number;
  setupFeeInr: number;
  monthlyFeeInr: number;
  domainFeeInr: number;
  hostingMonthlyInr: number;
  adBudgetInr: number;
  firstMonthAgencyTotalInr: number;
  ongoingMonthlyTotalInr: number;
  firstPaymentTotalInr: number;
  recurringMonthlyTotalInr: number;
  selectedItems: SelectedConfiguratorItem[];
  requiresCustomQuotation: boolean;
}

export function calculateProjectEstimate(input: {
  packageId?: string | null;
  requirementKeys?: string[];
  requirementItems?: RequirementSelectionInput[];
  adBudgetInr?: number;
  domainFeeInr?: number;
  hostingMonthlyInr?: number;
}): ProjectEstimateResult {
  const pkg = input.packageId ? findPackageByQuery(input.packageId) : null;

  const quantityByKey = new Map<string, number>();
  if (Array.isArray(input.requirementItems) && input.requirementItems.length > 0) {
    for (const entry of input.requirementItems) {
      if (!entry || typeof entry.key !== "string") continue;
      const key = entry.key.trim();
      const opt = CONFIGURATOR_REQUIREMENT_OPTIONS.find((o) => o.key === key);
      if (!opt) continue;
      const rawQty =
        typeof entry.quantity === "number" && Number.isFinite(entry.quantity)
          ? Math.floor(entry.quantity)
          : 1;
      if (rawQty <= 0) continue;
      const prevQty = quantityByKey.get(key) ?? 0;
      const merged = opt.allowQuantity
        ? Math.min(opt.maxQuantity, Math.max(1, prevQty + rawQty))
        : 1;
      quantityByKey.set(key, merged);
    }
  } else if (Array.isArray(input.requirementKeys)) {
    for (const rawKey of input.requirementKeys) {
      if (typeof rawKey !== "string") continue;
      const key = rawKey.trim();
      if (!quantityByKey.has(key) && CONFIGURATOR_REQUIREMENT_OPTIONS.some((o) => o.key === key)) {
        quantityByKey.set(key, 1);
      }
    }
  }

  const selectedItems: SelectedConfiguratorItem[] = [];
  for (const [key, quantity] of quantityByKey.entries()) {
    const opt = CONFIGURATOR_REQUIREMENT_OPTIONS.find((o) => o.key === key);
    if (!opt) continue;

    const lineMonthlyInr =
      opt.pricingStatus === "priced" && opt.billingType === "monthly"
        ? opt.unitPriceInr * quantity
        : 0;
    const lineOneTimeInr =
      opt.pricingStatus === "priced" &&
      (opt.billingType === "one_time" || opt.billingType === "per_item")
        ? opt.unitPriceInr * quantity
        : 0;
    const lineTotalInr = lineOneTimeInr + lineMonthlyInr;

    selectedItems.push({
      ...opt,
      quantity,
      lineOneTimeInr,
      lineMonthlyInr,
      lineTotalInr,
    });
  }

  const packageSetupFeeInr = pkg ? pkg.setupFeeInr : 0;
  const packageMonthlyFeeInr = pkg ? pkg.monthlyFeeInr : 0;
  const addonsOneTimeInr = selectedItems.reduce((sum, item) => sum + item.lineOneTimeInr, 0);
  const addonsMonthlyInr = selectedItems.reduce((sum, item) => sum + item.lineMonthlyInr, 0);

  const adBudgetInr =
    typeof input.adBudgetInr === "number" &&
    Number.isFinite(input.adBudgetInr) &&
    input.adBudgetInr >= 0
      ? Math.round(input.adBudgetInr)
      : 0;

  const domainFeeInr =
    typeof input.domainFeeInr === "number" &&
    Number.isFinite(input.domainFeeInr) &&
    input.domainFeeInr >= 0
      ? Math.round(input.domainFeeInr)
      : 0;

  const hostingMonthlyInr =
    typeof input.hostingMonthlyInr === "number" &&
    Number.isFinite(input.hostingMonthlyInr) &&
    input.hostingMonthlyInr >= 0
      ? Math.round(input.hostingMonthlyInr)
      : 0;

  const setupFeeInr = packageSetupFeeInr + addonsOneTimeInr;
  const monthlyFeeInr = packageMonthlyFeeInr + addonsMonthlyInr;
  const firstMonthAgencyTotalInr = setupFeeInr + monthlyFeeInr;
  const ongoingMonthlyTotalInr = monthlyFeeInr;
  // STARKVEN First Payment & Recurring Monthly Payment exclude client ad spend and third-party costs.
  const firstPaymentTotalInr = firstMonthAgencyTotalInr;
  const recurringMonthlyTotalInr = ongoingMonthlyTotalInr;

  return {
    packageId: pkg ? pkg.id : null,
    packageName: pkg ? pkg.name : "Custom Scope Only",
    packageSetupFeeInr,
    packageMonthlyFeeInr,
    addonsOneTimeInr,
    addonsMonthlyInr,
    setupFeeInr,
    monthlyFeeInr,
    domainFeeInr,
    hostingMonthlyInr,
    adBudgetInr,
    firstMonthAgencyTotalInr,
    ongoingMonthlyTotalInr,
    firstPaymentTotalInr,
    recurringMonthlyTotalInr,
    selectedItems,
    requiresCustomQuotation: selectedItems.some(
      (item) => item.pricingStatus === "requires_quotation"
    ),
  };
}

export { AGENCY_PACKAGES, CUSTOM_ADDONS };
