import { AGENCY_PACKAGES, findPackageByQuery } from "./packages";

export type ConfiguratorCategoryId =
  | "website"
  | "marketing"
  | "automation"
  | "analytics";

export interface ConfiguratorRequirementOption {
  key: string;
  category: ConfiguratorCategoryId;
  label: string;
  description: string;
  billingType: "one_time" | "monthly";
  oneTimePriceInr: number;
  monthlyPriceInr: number;
  unitLabel: string;
  allowQuantity: boolean;
  maxQuantity: number;
  pricingStatus: "included";
}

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
    id: "website",
    label: "Website & Product",
    description: "Custom pages, storefronts, booking flows, and payment integrations.",
  },
  {
    id: "marketing",
    label: "Marketing & Content",
    description: "Additional reels, paid media management, technical SEO, and CRM campaigns.",
  },
  {
    id: "automation",
    label: "AI & Automation",
    description: "Lead qualification agents, WhatsApp/CRM sync, and workflow orchestration.",
  },
  {
    id: "analytics",
    label: "Data & Analytics",
    description: "Executive BI dashboards, attribution pipelines, and automated KPI alerts.",
  },
];

export const CONFIGURATOR_REQUIREMENT_OPTIONS: readonly ConfiguratorRequirementOption[] = [
  {
    key: "web-additional-pages",
    category: "website",
    label: "Additional Custom Pages",
    description: "Extra landing pages, service showcases, or regional variants beyond base scope.",
    billingType: "one_time",
    oneTimePriceInr: 1000,
    monthlyPriceInr: 0,
    unitLabel: "page",
    allowQuantity: true,
    maxQuantity: 25,
    pricingStatus: "included",
  },
  {
    key: "web-ecommerce-storefront",
    category: "website",
    label: "E-Commerce Storefront",
    description: "Product catalog, cart, checkout, and order management workflow.",
    billingType: "one_time",
    oneTimePriceInr: 12000,
    monthlyPriceInr: 0,
    unitLabel: "storefront",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "web-booking-flow",
    category: "website",
    label: "Custom Booking / Scheduling",
    description: "Appointment calendar, service slot rules, and automated confirmations.",
    billingType: "one_time",
    oneTimePriceInr: 3500,
    monthlyPriceInr: 0,
    unitLabel: "flow",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "web-payment-gateway",
    category: "website",
    label: "Payment Gateway Integration",
    description: "Razorpay, Stripe, or subscription billing integration.",
    billingType: "one_time",
    oneTimePriceInr: 3000,
    monthlyPriceInr: 0,
    unitLabel: "integration",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "mkt-extra-reels",
    category: "marketing",
    label: "Additional Edited Reels / Month",
    description: "Expand beyond the included 10 edited reels per month.",
    billingType: "monthly",
    oneTimePriceInr: 0,
    monthlyPriceInr: 500,
    unitLabel: "reel/mo",
    allowQuantity: true,
    maxQuantity: 30,
    pricingStatus: "included",
  },
  {
    key: "mkt-paid-ads",
    category: "marketing",
    label: "Paid Ads Management (Meta & Google)",
    description: "Campaign setup, audience testing, creative iteration, and ROAS reporting.",
    billingType: "monthly",
    oneTimePriceInr: 0,
    monthlyPriceInr: 3500,
    unitLabel: "month",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "mkt-technical-seo",
    category: "marketing",
    label: "Technical & Local SEO Expansion",
    description: "Schema engineering, local citations, and search console growth sprints.",
    billingType: "monthly",
    oneTimePriceInr: 0,
    monthlyPriceInr: 3000,
    unitLabel: "month",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "mkt-lifecycle-crm",
    category: "marketing",
    label: "Email & WhatsApp Retention Flows",
    description: "Automated onboarding, follow-up, and reactivation sequences.",
    billingType: "one_time",
    oneTimePriceInr: 2500,
    monthlyPriceInr: 0,
    unitLabel: "setup",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "ai-lead-qualification",
    category: "automation",
    label: "AI Lead Qualification Assistant",
    description: "24/7 website or WhatsApp assistant that qualifies enquiries and books calls.",
    billingType: "one_time",
    oneTimePriceInr: 5000,
    monthlyPriceInr: 0,
    unitLabel: "assistant",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "ai-crm-whatsapp-sync",
    category: "automation",
    label: "CRM & WhatsApp Sync Pipeline",
    description: "Real-time lead capture from forms and ads directly into your CRM.",
    billingType: "one_time",
    oneTimePriceInr: 3500,
    monthlyPriceInr: 0,
    unitLabel: "pipeline",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "ai-invoice-proposal",
    category: "automation",
    label: "Automated Proposal & Invoice Flow",
    description: "Trigger quotes, PDFs, and payment reminders automatically.",
    billingType: "one_time",
    oneTimePriceInr: 4000,
    monthlyPriceInr: 0,
    unitLabel: "workflow",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "ai-custom-api-webhook",
    category: "automation",
    label: "Custom API / Webhook Integration",
    description: "Connect internal tools, ERP, or third-party SaaS platforms.",
    billingType: "one_time",
    oneTimePriceInr: 4500,
    monthlyPriceInr: 0,
    unitLabel: "integration",
    allowQuantity: true,
    maxQuantity: 10,
    pricingStatus: "included",
  },
  {
    key: "bi-executive-dashboard",
    category: "analytics",
    label: "Executive Power BI / Looker Dashboard",
    description: "Interactive revenue, pipeline, and operations reporting.",
    billingType: "one_time",
    oneTimePriceInr: 5000,
    monthlyPriceInr: 0,
    unitLabel: "dashboard",
    allowQuantity: true,
    maxQuantity: 10,
    pricingStatus: "included",
  },
  {
    key: "bi-marketing-attribution",
    category: "analytics",
    label: "Multi-Channel Attribution Tracking",
    description: "Connect ad spend, GA4 events, and CRM conversions.",
    billingType: "one_time",
    oneTimePriceInr: 3500,
    monthlyPriceInr: 0,
    unitLabel: "setup",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "bi-kpi-alerts",
    category: "analytics",
    label: "Automated Daily / Weekly KPI Alerts",
    description: "Scheduled Slack, email, or WhatsApp executive summaries.",
    billingType: "monthly",
    oneTimePriceInr: 0,
    monthlyPriceInr: 2000,
    unitLabel: "month",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
  {
    key: "bi-etl-warehouse",
    category: "analytics",
    label: "Data Warehouse & ETL Pipeline",
    description: "Centralize operational databases into clean reporting tables.",
    billingType: "one_time",
    oneTimePriceInr: 8000,
    monthlyPriceInr: 0,
    unitLabel: "pipeline",
    allowQuantity: false,
    maxQuantity: 1,
    pricingStatus: "included",
  },
];

export const AD_BUDGET_TIERS = [
  { label: "No Paid Ad Spend Yet", amountInr: 0, note: "Organic & foundation only" },
  { label: "Starter Ads", amountInr: 15000, note: "Paid directly to Meta / Google" },
  { label: "Growth Ads", amountInr: 35000, note: "Multi-campaign testing" },
  { label: "Scale Ads", amountInr: 75000, note: "High-velocity acquisition" },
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
  firstMonthAgencyTotalInr: number;
  ongoingMonthlyTotalInr: number;
  adBudgetInr: number;
  selectedItems: SelectedConfiguratorItem[];
  requiresCustomQuotation: boolean;
}

export function calculateProjectEstimate(input: {
  packageId?: string | null;
  requirementKeys?: string[];
  requirementItems?: RequirementSelectionInput[];
  adBudgetInr?: number;
}): ProjectEstimateResult {
  const pkg = input.packageId ? findPackageByQuery(input.packageId) : null;

  const qtyMap = new Map<string, number>();
  if (Array.isArray(input.requirementItems) && input.requirementItems.length > 0) {
    for (const entry of input.requirementItems) {
      if (!entry || typeof entry.key !== "string") continue;
      const opt = CONFIGURATOR_REQUIREMENT_OPTIONS.find((o) => o.key === entry.key);
      if (!opt) continue;
      const rawQty =
        typeof entry.quantity === "number" && Number.isFinite(entry.quantity)
          ? Math.floor(entry.quantity)
          : 1;
      const clampedQty = opt.allowQuantity
        ? Math.min(Math.max(rawQty, 1), opt.maxQuantity)
        : 1;
      qtyMap.set(opt.key, clampedQty);
    }
  } else if (Array.isArray(input.requirementKeys)) {
    for (const key of input.requirementKeys) {
      if (typeof key !== "string") continue;
      const opt = CONFIGURATOR_REQUIREMENT_OPTIONS.find((o) => o.key === key);
      if (opt && !qtyMap.has(opt.key)) {
        qtyMap.set(opt.key, 1);
      }
    }
  }

  const selectedItems: SelectedConfiguratorItem[] = [];
  let addonsOneTimeInr = 0;
  let addonsMonthlyInr = 0;

  for (const [key, quantity] of qtyMap.entries()) {
    const opt = CONFIGURATOR_REQUIREMENT_OPTIONS.find((o) => o.key === key)!;
    const lineOneTimeInr = opt.oneTimePriceInr * quantity;
    const lineMonthlyInr = opt.monthlyPriceInr * quantity;
    addonsOneTimeInr += lineOneTimeInr;
    addonsMonthlyInr += lineMonthlyInr;
    selectedItems.push({
      ...opt,
      quantity,
      lineOneTimeInr,
      lineMonthlyInr,
    });
  }

  const packageSetupFeeInr = pkg ? pkg.setupFeeInr : 0;
  const packageMonthlyFeeInr = pkg ? pkg.monthlyFeeInr : 0;
  const setupFeeInr = packageSetupFeeInr + addonsOneTimeInr;
  const monthlyFeeInr = packageMonthlyFeeInr + addonsMonthlyInr;

  const adBudgetInr =
    typeof input.adBudgetInr === "number" &&
    Number.isFinite(input.adBudgetInr) &&
    input.adBudgetInr >= 0
      ? Math.round(input.adBudgetInr)
      : 0;

  return {
    packageId: pkg ? pkg.id : null,
    packageName: pkg ? pkg.name : "Custom Scope",
    packageSetupFeeInr,
    packageMonthlyFeeInr,
    addonsOneTimeInr,
    addonsMonthlyInr,
    setupFeeInr,
    monthlyFeeInr,
    firstMonthAgencyTotalInr: setupFeeInr + monthlyFeeInr,
    ongoingMonthlyTotalInr: monthlyFeeInr,
    adBudgetInr,
    selectedItems,
    requiresCustomQuotation: false,
  };
}

export { AGENCY_PACKAGES };
