export interface PackageCategoryBlock {
  category: string;
  items: string[];
}

export interface AgencyPackage {
  id: string;
  code: string;
  name: string;
  recommended?: boolean;
  setupFeeInr: number;
  monthlyFeeInr: number;
  setupFeeLabel: string;
  monthlyFeeLabel: string;
  target: string;
  summary: string;
  includedBlocks: PackageCategoryBlock[];
  notIncluded: string[];
  automationExecutionLimit: number | null;
  importantNote?: string;
}

export interface PromotionalOffer {
  id: string;
  title: string;
  type: "launch" | "first_customer" | "seasonal" | "coupon";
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
    id: "starkven-launch",
    code: "PKG—01",
    name: "STARKVEN Launch",
    setupFeeInr: 4999,
    monthlyFeeInr: 4999,
    setupFeeLabel: "₹4,999",
    monthlyFeeLabel: "₹4,999",
    target: "Small businesses starting their online presence.",
    summary:
      "A focused entry package combining a responsive one-page website, consistent social publishing, and one starter Instagram campaign.",
    includedBlocks: [
      {
        category: "Social Media (Organic)",
        items: [
          "6 social media posts per month",
          "2 reels per month",
          "Instagram publishing",
          "YouTube Shorts publishing",
          "Basic content calendar",
          "Captions and hashtags",
        ],
      },
      {
        category: "Instagram Advertising (Paid Ads: Instagram Only)",
        items: [
          "One Instagram campaign setup",
          "Basic campaign management",
          "One active campaign at a time",
        ],
      },
      {
        category: "Website",
        items: [
          "One-page landing website",
          "Mobile responsive layout",
          "WhatsApp enquiry button",
          "Contact form",
          "Basic SEO structure",
          "Free deployment subdomain",
        ],
      },
      {
        category: "Reporting",
        items: ["Basic monthly activity report"],
      },
    ],
    notIncluded: [
      "Custom domain registration",
      "Paid hosting beyond included free-tier deployment",
      "Instagram advertising budget (paid directly to Meta)",
      "Paid API usage & premium third-party subscriptions",
    ],
    automationExecutionLimit: null,
  },
  {
    id: "starkven-growth",
    code: "PKG—02",
    name: "STARKVEN Growth",
    recommended: true,
    setupFeeInr: 7999,
    monthlyFeeInr: 8999,
    setupFeeLabel: "₹7,999",
    monthlyFeeLabel: "₹8,999",
    target:
      "Businesses wanting a professional website, consistent content, and basic automation.",
    summary:
      "Our recommended growth system pairing a 5-page website, multi-platform organic content, Instagram campaign management, and enquiry automation.",
    includedBlocks: [
      {
        category: "Social Media (Organic)",
        items: [
          "8 posts per month",
          "4 reels per month",
          "Instagram publishing",
          "YouTube Shorts publishing",
          "X publishing",
          "Captions & content calendar",
        ],
      },
      {
        category: "Instagram Advertising (Paid Ads: Instagram Only)",
        items: [
          "One active Instagram campaign",
          "Campaign setup & basic management",
          "Monthly campaign activity report",
        ],
      },
      {
        category: "Website",
        items: [
          "Premium website up to 5 pages",
          "Responsive architecture & professional UI/UX",
          "Custom domain connection",
          "WhatsApp integration & contact form",
          "Basic SEO, deployment & launch support",
        ],
      },
      {
        category: "Automation (Scope-Bounded)",
        items: [
          "One basic business automation",
          "Website enquiry capture -> Google Sheets lead storage -> Email notification",
          "Maximum 300 workflow executions per month",
        ],
      },
      {
        category: "Reporting",
        items: ["Monthly performance report"],
      },
    ],
    notIncluded: [
      "Domain registration fee (paid separately by customer)",
      "Paid hosting (separately quoted unless agreed)",
      "Instagram advertising budget",
      "Paid API usage & premium third-party subscriptions",
    ],
    automationExecutionLimit: 300,
    importantNote:
      "Domain connection and configuration are included; domain registration is paid separately by the customer.",
  },
  {
    id: "starkven-gold",
    code: "PKG—03",
    name: "STARKVEN Gold",
    setupFeeInr: 14999,
    monthlyFeeInr: 14999,
    setupFeeLabel: "₹14,999",
    monthlyFeeLabel: "₹14,999",
    target: "Businesses requiring a more complete digital growth system.",
    summary:
      "Comprehensive digital presence, higher-cadence organic content across Instagram, YouTube Shorts, and X, up to 2 Instagram campaigns, and dual automation workflows.",
    includedBlocks: [
      {
        category: "Social Media (Organic)",
        items: [
          "12 posts per month",
          "8 reels per month",
          "Instagram publishing",
          "YouTube Shorts publishing",
          "X publishing",
          "Content calendar, captions & creative planning",
        ],
      },
      {
        category: "Instagram Advertising (Paid Ads: Instagram Only)",
        items: [
          "Up to 2 active Instagram campaigns",
          "Campaign setup & basic management",
          "Monthly performance reporting",
        ],
      },
      {
        category: "Website",
        items: [
          "Premium website up to 8 pages",
          "Advanced UI/UX & responsive architecture",
          "Custom domain connection & WhatsApp integration",
          "Contact forms, basic SEO, website maintenance & launch support",
        ],
      },
      {
        category: "Automation (Scope-Bounded)",
        items: [
          "Up to 2 basic business automations",
          "Lead capture, Google Sheets workflows, email & follow-up notifications",
          "Maximum 1,000 combined workflow executions per month",
        ],
      },
      {
        category: "Reporting & Support",
        items: [
          "Monthly performance dashboard",
          "Monthly business activity report",
          "Priority support",
        ],
      },
    ],
    notIncluded: [
      "Domain registration & paid hosting upgrades",
      "Instagram advertising budget",
      "AI API usage & WhatsApp Business Platform/API charges",
      "Premium third-party subscriptions",
    ],
    automationExecutionLimit: 1000,
  },
];

export const PRICING_DISCLOSURES: string[] = [
  "Instagram advertising budget is not included in package fees.",
  "Customers pay Meta directly using their own advertising account.",
  "Suggested initial advertising test: ₹300/day for 7 days (a suggested test budget, not a guaranteed platform minimum; actual minimums vary by account and campaign settings).",
  "Paid advertising included in packages covers Instagram only—YouTube and X paid ads are not included.",
  "Organic content publishing covers Instagram, YouTube Shorts, and X according to the selected package.",
  "Domain registration is paid separately by the customer; the customer owns their domain and registrar account.",
  "Hosting charges are separate unless explicitly included in an agreed arrangement.",
  "AI API usage, WhatsApp Business Platform/API charges, paid automation tools, and premium integrations are separately billed.",
  "GST or applicable taxes are handled transparently on final invoices.",
  "Additional work outside package scope requires explicit customer approval.",
];

/**
 * Centrally stored configurable promotional offers (editable from Admin in Phase 5).
 * Empty until genuine offers are activated — never fabricate discounts or countdowns.
 */
export const ACTIVE_PROMOTIONS: PromotionalOffer[] = [];
