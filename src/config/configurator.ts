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
  pricingStatus: "requires_quotation";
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
    pricingStatus: "requires_quotation",
  },
  {
    key: "web-ecommerce-storefront",
    category: "website",
    label: "E-Commerce Storefront",
    description: "Product catalog, cart, checkout, and order management workflow.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "web-booking-flow",
    category: "website",
    label: "Custom Booking / Scheduling",
    description: "Appointment calendar, service slot rules, and automated confirmations.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "web-payment-gateway",
    category: "website",
    label: "Payment Gateway Integration",
    description: "Razorpay, Stripe, or subscription billing integration.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "mkt-extra-reels",
    category: "marketing",
    label: "Additional Edited Reels / Month",
    description: "Expand beyond the included 10 edited reels per month.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "mkt-paid-ads",
    category: "marketing",
    label: "Paid Ads Management (Meta & Google)",
    description: "Campaign setup, audience testing, creative iteration, and ROAS reporting.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "mkt-technical-seo",
    category: "marketing",
    label: "Technical & Local SEO Expansion",
    description: "Schema engineering, local citations, and search console growth sprints.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "mkt-lifecycle-crm",
    category: "marketing",
    label: "Email & WhatsApp Retention Flows",
    description: "Automated onboarding, follow-up, and reactivation sequences.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "ai-lead-qualification",
    category: "automation",
    label: "AI Lead Qualification Assistant",
    description: "24/7 website or WhatsApp assistant that qualifies enquiries and books calls.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "ai-crm-whatsapp-sync",
    category: "automation",
    label: "CRM & WhatsApp Sync Pipeline",
    description: "Real-time lead capture from forms and ads directly into your CRM.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "ai-invoice-proposal",
    category: "automation",
    label: "Automated Proposal & Invoice Flow",
    description: "Trigger quotes, PDFs, and payment reminders automatically.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "ai-custom-api-webhook",
    category: "automation",
    label: "Custom API / Webhook Integration",
    description: "Connect internal tools, ERP, or third-party SaaS platforms.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "bi-executive-dashboard",
    category: "analytics",
    label: "Executive Power BI / Looker Dashboard",
    description: "Interactive revenue, pipeline, and operations reporting.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "bi-marketing-attribution",
    category: "analytics",
    label: "Multi-Channel Attribution Tracking",
    description: "Connect ad spend, GA4 events, and CRM conversions.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "bi-kpi-alerts",
    category: "analytics",
    label: "Automated Daily / Weekly KPI Alerts",
    description: "Scheduled Slack, email, or WhatsApp executive summaries.",
    pricingStatus: "requires_quotation",
  },
  {
    key: "bi-etl-warehouse",
    category: "analytics",
    label: "Data Warehouse & ETL Pipeline",
    description: "Centralize operational databases into clean reporting tables.",
    pricingStatus: "requires_quotation",
  },
];

export const AD_BUDGET_TIERS = [
  { label: "No Paid Ad Spend Yet", amountInr: 0, note: "Organic & foundation only" },
  { label: "Starter Ads", amountInr: 15000, note: "Paid directly to Meta / Google" },
  { label: "Growth Ads", amountInr: 35000, note: "Multi-campaign testing" },
  { label: "Scale Ads", amountInr: 75000, note: "High-velocity acquisition" },
] as const;

export interface ProjectEstimateResult {
  packageId: string | null;
  packageName: string;
  setupFeeInr: number;
  monthlyFeeInr: number;
  firstMonthAgencyTotalInr: number;
  adBudgetInr: number;
  selectedItems: ConfiguratorRequirementOption[];
  requiresCustomQuotation: boolean;
}

export function calculateProjectEstimate(input: {
  packageId?: string | null;
  requirementKeys?: string[];
  adBudgetInr?: number;
}): ProjectEstimateResult {
  const pkg = input.packageId ? findPackageByQuery(input.packageId) : null;

  const uniqueKeys = Array.from(new Set(input.requirementKeys ?? []));
  const selectedItems = uniqueKeys
    .map((key) => CONFIGURATOR_REQUIREMENT_OPTIONS.find((opt) => opt.key === key))
    .filter((opt): opt is ConfiguratorRequirementOption => Boolean(opt));

  const setupFeeInr = pkg ? pkg.setupFeeInr : 0;
  const monthlyFeeInr = pkg ? pkg.monthlyFeeInr : 0;
  const adBudgetInr =
    typeof input.adBudgetInr === "number" && Number.isFinite(input.adBudgetInr) && input.adBudgetInr >= 0
      ? Math.round(input.adBudgetInr)
      : 0;

  return {
    packageId: pkg ? pkg.id : null,
    packageName: pkg ? pkg.name : "Custom Scope Only",
    setupFeeInr,
    monthlyFeeInr,
    firstMonthAgencyTotalInr: setupFeeInr + monthlyFeeInr,
    adBudgetInr,
    selectedItems,
    requiresCustomQuotation: !pkg || selectedItems.length > 0,
  };
}

export { AGENCY_PACKAGES };
