export interface AgencyPackage {
  id: string;
  code: string;
  name: string;
  billingType: "one-time" | "monthly";
  startingPriceInr: number;
  priceLabel: string;
  summary: string;
  deliverables: string[];
  projectScope: string;
  durationEstimate: string;
  revisions: string;
  support: string;
  exclusions: string;
  thirdPartyCharges: string;
  paymentTerms: string;
}

export type OfferType = "launch" | "first_customer" | "seasonal" | "coupon";

export interface PromotionalOffer {
  id: string;
  title: string;
  type: OfferType;
  couponCode?: string;
  discountType: "percentage" | "fixed_inr";
  discountValue: number;
  eligiblePackageIds: string[];
  validFrom: string;
  validUntil: string;
  isActive: boolean;
}

export const AGENCY_PACKAGES: AgencyPackage[] = [
  {
    id: "starkven-launch-website",
    code: "PKG—01",
    name: "STARKVEN Launch Website",
    billingType: "one-time",
    startingPriceInr: 7999,
    priceLabel: "₹7,999",
    summary:
      "A fast, responsive business website engineered to establish credibility, present services clearly, and capture customer enquiries.",
    deliverables: [
      "Up to 5 structured pages (Home, About, Services, Work/Gallery, Contact)",
      "Responsive mobile, tablet, and desktop layouts",
      "Technical SEO foundations (meta tags, semantic HTML, sitemap)",
      "Validated contact/enquiry form integration",
    ],
    projectScope:
      "Configurable starter scope for small businesses, consultants, clinics, restaurants, and local brands.",
    durationEstimate: "10–14 working days after content & asset sign-off",
    revisions: "2 structured design & copy revision rounds",
    support: "14 days post-launch bug-fix & handover support",
    exclusions: "Custom web applications, e-commerce payment gateways, paid stock photography",
    thirdPartyCharges: "Domain registration, hosting, and email workspace billed at actuals to client",
    paymentTerms: "50% project initiation, 50% prior to production deployment",
  },
  {
    id: "starkven-growth",
    code: "PKG—02",
    name: "STARKVEN Growth",
    billingType: "monthly",
    startingPriceInr: 4999,
    priceLabel: "₹4,999 / month",
    summary:
      "Ongoing digital marketing, content systems, and local search hygiene to maintain a consistent brand presence.",
    deliverables: [
      "Monthly content calendar & creative graphic direction",
      "Structured social media posts & short-form reel planning",
      "On-page & local SEO updates across key service pages",
      "Monthly digital performance summary report",
    ],
    projectScope:
      "Configurable monthly retainer; deliverables scale with channel count and campaign volume.",
    durationEstimate: "Monthly recurring cycle (minimum 3-month recommended cadence)",
    revisions: "2 creative revision passes per content batch",
    support: "Scheduled weekly check-ins & email support",
    exclusions: "Paid ad media spend, influencer fees, on-site video shoots",
    thirdPartyCharges: "Meta/Google ad budgets paid directly by client to the ad platform",
    paymentTerms: "Monthly advance prior to cycle start",
  },
  {
    id: "starkven-intelligence",
    code: "PKG—03",
    name: "STARKVEN Intelligence",
    billingType: "one-time",
    startingPriceInr: 5999,
    priceLabel: "₹5,999",
    summary:
      "Data cleaning, Excel automation, and interactive Power BI dashboards turning fragmented spreadsheets into weekly clarity.",
    deliverables: [
      "Audit & cleaning of source CSV / Excel datasets",
      "Standardized data model for sales, pipeline, or operations",
      "Interactive Power BI dashboard (up to 3 focused report views)",
      "Walkthrough & handover documentation",
    ],
    projectScope:
      "Initial BI project scope for businesses consolidating recurring operational or sales spreadsheets.",
    durationEstimate: "7–12 working days depending on source data cleanliness",
    revisions: "2 layout & metric-definition refinement rounds",
    support: "14 days post-delivery formula & refresh assistance",
    exclusions: "Enterprise data warehouse migrations, paid ERP connectors",
    thirdPartyCharges: "Power BI Pro / Fabric licenses billed directly by Microsoft if required",
    paymentTerms: "50% on kickoff, 50% on dashboard delivery",
  },
  {
    id: "starkven-automation",
    code: "PKG—04",
    name: "STARKVEN Automation",
    billingType: "one-time",
    startingPriceInr: 5000,
    priceLabel: "₹5,000",
    summary:
      "Practical workflow automation connecting website enquiries, notifications, spreadsheets, and FAQ triage.",
    deliverables: [
      "1 core end-to-end workflow (e.g., enquiry -> sheet/CRM -> alert)",
      "Structured input validation & error handling",
      "Automated email/notification templates",
      "Testing & operational handover guide",
    ],
    projectScope:
      "Starter automation project scope; multi-system or custom AI assistant workflows are quoted per requirement.",
    durationEstimate: "5–10 working days",
    revisions: "2 workflow logic & message refinement rounds",
    support: "14 days post-launch monitoring & handover support",
    exclusions: "Custom model training, third-party SaaS subscription fees",
    thirdPartyCharges: "API usage (LLM tokens, WhatsApp Business API, automation tools) billed at actuals",
    paymentTerms: "50% on kickoff, 50% on workflow activation",
  },
];

/**
 * Configurable promotional offers (managed via Admin in Phase 5).
 * Intentionally empty until genuine offers are activated — never fabricate discounts.
 */
export const ACTIVE_PROMOTIONS: PromotionalOffer[] = [];
