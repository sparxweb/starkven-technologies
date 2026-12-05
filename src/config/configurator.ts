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
      "Extra Instagram posts, more than 5 Reels/month, YouTube Shorts edits, or extra X posts (quoted separately).",
  },
  {
    id: "website",
    label: "Website Add-Ons",
    description:
      "Additional website pages beyond your package limit or custom website functionality (quoted separately).",
  },
  {
    id: "advertising",
    label: "Instagram Advertising Add-Ons",
    description:
      "Additional managed Instagram advertising campaigns beyond package limits (ad spend separate).",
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

  const keys: string[] = [];
  if (Array.isArray(input.requirementItems) && input.requirementItems.length > 0) {
    for (const entry of input.requirementItems) {
      if (entry && typeof entry.key === "string" && !keys.includes(entry.key)) {
        keys.push(entry.key);
      }
    }
  } else if (Array.isArray(input.requirementKeys)) {
    for (const key of input.requirementKeys) {
      if (typeof key === "string" && !keys.includes(key)) {
        keys.push(key);
      }
    }
  }

  const selectedItems: SelectedConfiguratorItem[] = keys
    .map((k) => CONFIGURATOR_REQUIREMENT_OPTIONS.find((o) => o.key === k))
    .filter((o): o is ConfiguratorRequirementOption => Boolean(o))
    .map((opt) => ({
      ...opt,
      quantity: 1,
      lineOneTimeInr: 0,
      lineMonthlyInr: 0,
    }));

  const packageSetupFeeInr = pkg ? pkg.setupFeeInr : 0;
  const packageMonthlyFeeInr = pkg ? pkg.monthlyFeeInr : 0;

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

  const firstMonthAgencyTotalInr = packageSetupFeeInr + packageMonthlyFeeInr;
  const ongoingMonthlyTotalInr = packageMonthlyFeeInr;
  const firstPaymentTotalInr =
    firstMonthAgencyTotalInr + domainFeeInr + hostingMonthlyInr + adBudgetInr;
  const recurringMonthlyTotalInr =
    packageMonthlyFeeInr + hostingMonthlyInr + adBudgetInr;

  return {
    packageId: pkg ? pkg.id : null,
    packageName: pkg ? pkg.name : "Custom Scope Only",
    packageSetupFeeInr,
    packageMonthlyFeeInr,
    addonsOneTimeInr: 0,
    addonsMonthlyInr: 0,
    setupFeeInr: packageSetupFeeInr,
    monthlyFeeInr: packageMonthlyFeeInr,
    domainFeeInr,
    hostingMonthlyInr,
    adBudgetInr,
    firstMonthAgencyTotalInr,
    ongoingMonthlyTotalInr,
    firstPaymentTotalInr,
    recurringMonthlyTotalInr,
    selectedItems,
    requiresCustomQuotation: !pkg || selectedItems.length > 0,
  };
}

export { AGENCY_PACKAGES, CUSTOM_ADDONS };
