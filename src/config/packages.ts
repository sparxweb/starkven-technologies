export interface PackageCategoryBlock {
  category: string;
  items: string[];
}

export interface AgencyPackage {
  id: string;
  slug: "launch" | "growth" | "gold";
  code: string;
  name: string;
  recommended?: boolean;
  setupFeeInr: number;
  regularMonthlyFeeInr: number;
  monthlyFeeInr: number;
  monthlySavingsInr: number;
  setupFeeLabel: string;
  regularMonthlyFeeLabel: string;
  monthlyFeeLabel: string;
  savingsLabel: string;
  offerLabel: string;
  suitableFor: string;
  target: string;
  summary: string;
  includedBlocks: PackageCategoryBlock[];
  notIncluded: string[];
  automationExecutionLimit: number | null;
}

export const INTRO_OFFER_CONFIG = {
  active: true,
  label: "Limited Launch Offer",
  expiresAt: null as string | null,
  taxNote: "Applicable taxes (such as GST) apply transparently on final invoices.",
  thirdPartyNote:
    "Third-party charges (ad spend, domain registration, paid hosting upgrades, and paid AI/WhatsApp APIs) are billed separately.",
} as const;

export const CONTENT_POLICY_NOTES = {
  postsPerMonth: 30,
  reelsPerMonth: 10,
  summary:
    "All three packages include 30 social media posts and 10 edited short-form reels per month. The 30 creatives can be reused across the platforms included in the selected package—they do not mean 30 separate original creatives for every platform. Reels are edited from footage supplied by the customer; original shoots, photography, actors, travel, and advanced video production are excluded unless separately quoted.",
  revisions:
    "Two reasonable revision rounds per content batch are included. Additional revisions are quoted separately.",
} as const;

export const AGENCY_PACKAGES: AgencyPackage[] = [
  {
    id: "starkven-launch",
    slug: "launch",
    code: "PKG—01",
    name: "STARKVEN Launch",
    setupFeeInr: 4999,
    regularMonthlyFeeInr: 24999,
    monthlyFeeInr: 17999,
    monthlySavingsInr: 7000,
    setupFeeLabel: "₹4,999",
    regularMonthlyFeeLabel: "₹24,999",
    monthlyFeeLabel: "₹17,999",
    savingsLabel: "Save ₹7,000/month",
    offerLabel: INTRO_OFFER_CONFIG.label,
    suitableFor: "Small businesses, local brands & new founders launching online.",
    target: "Small businesses launching a complete digital & content presence.",
    summary:
      "Full 30 posts + 10 edited reels monthly content engine paired with a one-page responsive landing website and basic Instagram ad management.",
    includedBlocks: [
      {
        category: "Content (30 Posts + 10 Reels / Mo)",
        items: [
          "30 social media posts per month",
          "10 edited short-form reels per month",
          "Instagram organic publishing",
          "YouTube Shorts organic publishing",
          "2 revision rounds per content batch",
        ],
      },
      {
        category: "Website & SEO",
        items: [
          "One-page responsive business landing website",
          "WhatsApp enquiry integration",
          "Contact form",
          "Basic technical SEO",
        ],
      },
      {
        category: "Advertising & Reporting",
        items: [
          "Basic Instagram advertising campaign setup and management",
          "Monthly activity report",
        ],
      },
    ],
    notIncluded: [
      "Custom domain registration",
      "Paid hosting upgrades",
      "Instagram advertising budget (paid directly to Meta)",
      "Paid API usage & premium subscriptions",
      "Original video shoots, photography, actors & travel",
    ],
    automationExecutionLimit: null,
  },
  {
    id: "starkven-growth",
    slug: "growth",
    code: "PKG—02",
    name: "STARKVEN Growth",
    recommended: true,
    setupFeeInr: 9999,
    regularMonthlyFeeInr: 39999,
    monthlyFeeInr: 29999,
    monthlySavingsInr: 10000,
    setupFeeLabel: "₹9,999",
    regularMonthlyFeeLabel: "₹39,999",
    monthlyFeeLabel: "₹29,999",
    savingsLabel: "Save ₹10,000/month",
    offerLabel: INTRO_OFFER_CONFIG.label,
    suitableFor: "Growing SMEs wanting a 5-page website, multi-platform reach & lead automation.",
    target:
      "Growing businesses wanting a 5-page website, multi-platform content, and enquiry automation.",
    summary:
      "Recommended growth system combining a 5-page responsive website, 30 posts + 10 edited reels across IG/YT/X, Instagram campaign management, and lead automation.",
    includedBlocks: [
      {
        category: "Content (30 Posts + 10 Reels / Mo)",
        items: [
          "30 social media posts per month",
          "10 edited short-form reels per month",
          "Instagram organic publishing",
          "YouTube Shorts organic publishing",
          "X organic publishing",
        ],
      },
      {
        category: "Website & Advertising",
        items: [
          "Premium responsive website up to 5 pages",
          "One active Instagram advertising campaign",
          "WhatsApp integration & contact forms",
          "Basic technical SEO",
        ],
      },
      {
        category: "Automation & Reporting",
        items: [
          "One basic business automation",
          "Lead capture to Google Sheets and email notification",
          "Maximum 300 automation executions per month",
          "Monthly performance report",
        ],
      },
    ],
    notIncluded: [
      "Custom domain registration & paid hosting upgrades",
      "Instagram advertising budget (paid directly to Meta)",
      "Paid AI API usage & premium third-party subscriptions",
      "Original video shoots, photography, actors & travel",
    ],
    automationExecutionLimit: 300,
  },
  {
    id: "starkven-gold",
    slug: "gold",
    code: "PKG—03",
    name: "STARKVEN Gold",
    setupFeeInr: 19999,
    regularMonthlyFeeInr: 59999,
    monthlyFeeInr: 44999,
    monthlySavingsInr: 15000,
    setupFeeLabel: "₹19,999",
    regularMonthlyFeeLabel: "₹59,999",
    monthlyFeeLabel: "₹44,999",
    savingsLabel: "Save ₹15,000/month",
    offerLabel: INTRO_OFFER_CONFIG.label,
    suitableFor: "Established businesses needing an 8-page maintained website, 2 ad campaigns & priority support.",
    target:
      "Businesses needing an 8-page maintained website, dual Instagram campaigns, and dual workflows.",
    summary:
      "Complete digital growth system with an 8-page maintained website, 30 posts + 10 edited reels across IG/YT/X, up to 2 Instagram campaigns, and 1,000 workflow runs.",
    includedBlocks: [
      {
        category: "Content (30 Posts + 10 Reels / Mo)",
        items: [
          "30 social media posts per month",
          "10 edited short-form reels per month",
          "Instagram organic publishing",
          "YouTube Shorts organic publishing",
          "X organic publishing",
        ],
      },
      {
        category: "Website & Advertising",
        items: [
          "Premium responsive website up to 8 pages",
          "Website maintenance",
          "Up to two active Instagram advertising campaigns",
          "WhatsApp integration & basic technical SEO",
        ],
      },
      {
        category: "Automation, Dashboard & Support",
        items: [
          "Up to two basic business automations",
          "Maximum 1,000 combined automation executions per month",
          "Monthly performance dashboard and report",
          "Priority support",
        ],
      },
    ],
    notIncluded: [
      "Domain registration & paid hosting upgrades",
      "Instagram advertising budget (paid directly to Meta)",
      "AI API usage, WhatsApp API charges & paid automation tools",
      "Original video shoots & premium third-party subscriptions",
    ],
    automationExecutionLimit: 1000,
  },
];

export const PRICING_DISCLOSURES: string[] = [
  "One-time setup fees and monthly recurring service fees are billed separately.",
  "Introductory monthly prices reflect STARKVEN's limited launch offer compared to regular monthly rates.",
  "Instagram paid advertising is the only paid advertising included in the packages (YouTube and X paid ads are excluded).",
  "Organic content publishing covers Instagram, YouTube Shorts, and X according to the selected package.",
  "Customers pay Meta directly for advertising spend using their own ad account.",
  "Domain registration is paid separately by the customer; the customer owns their domain and registrar account.",
  "Hosting charges are separate unless explicitly included in a written agreement.",
  "AI API usage, WhatsApp Business Platform/API charges, and paid automation tools are separately billed.",
  "Additional revisions and out-of-scope work require explicit customer approval.",
  "Applicable taxes (such as GST) apply transparently on final invoices.",
];

export function findPackageByQuery(raw?: string | null): AgencyPackage | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  return (
    AGENCY_PACKAGES.find(
      (p) =>
        p.slug === normalized ||
        p.id === normalized ||
        p.name.toLowerCase() === normalized
    ) ?? null
  );
}
