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

export interface CustomAddonOption {
  key: string;
  category: "content" | "website" | "advertising";
  label: string;
  description: string;
  pricingLabel: "Request a Custom Quote";
  pricingStatus: "requires_quotation";
}

export const INTRO_OFFER_CONFIG = {
  active: false,
  label: "Transparent Version 1 Pricing",
  expiresAt: null as string | null,
  taxNote: "Applicable taxes (such as GST) apply transparently on final invoices.",
  thirdPartyNote:
    "Third-party charges (Meta advertising spend, domain registration, and paid hosting upgrades) are paid separately by the client.",
} as const;

export const CONTENT_POLICY_NOTES = {
  instagramPostsPerMonth: 12,
  reelsPerMonth: 5,
  youtubeShortsPerMonth: 5,
  xPostsPerMonth: 12,
  summary:
    "All three packages include 12 Instagram feed posts, 5 unique edited Instagram Reels (republished as 5 YouTube Shorts using the same 5 edited videos), and 12 X (Twitter) posts per month. Clients provide raw video footage for Reel editing; original video shooting, photography, actors, and travel are not included.",
  revisions:
    "Content revisions are limited to two reasonable rounds per content batch. Additional revisions and custom creative work are quoted before work begins.",
  resultsDisclaimer:
    "STARKVEN Technologies does not promise guaranteed views, followers, engagement, sales, or leads.",
} as const;

export const AGENCY_PACKAGES: AgencyPackage[] = [
  {
    id: "starkven-launch",
    slug: "launch",
    code: "PKG—01",
    name: "STARKVEN Launch",
    setupFeeInr: 2999,
    regularMonthlyFeeInr: 6999,
    monthlyFeeInr: 6999,
    monthlySavingsInr: 0,
    setupFeeLabel: "₹2,999",
    regularMonthlyFeeLabel: "₹6,999",
    monthlyFeeLabel: "₹6,999",
    savingsLabel: "",
    offerLabel: "One-time setup + monthly service",
    suitableFor: "Small businesses, local brands, coaches & new founders in India.",
    target: "Small businesses launching a clean 3-page website and consistent monthly social presence.",
    summary:
      "3-page business website with deployment, WhatsApp/contact capture, and monthly content across Instagram, YouTube Shorts, and X.",
    includedBlocks: [
      {
        category: "Monthly Social Media Deliverables",
        items: [
          "12 Instagram feed posts per month",
          "5 unique Instagram Reels per month",
          "Same 5 edited Reels republished as YouTube Shorts",
          "12 X (Twitter) posts per month",
        ],
      },
      {
        category: "Website & Launch Setup",
        items: [
          "Business website up to 3 pages",
          "Basic on-page and technical SEO",
          "Contact form integration",
          "WhatsApp contact integration",
          "Website deployment",
        ],
      },
    ],
    notIncluded: [
      "Instagram paid advertising management",
      "Paid advertising budget",
      "Domain registration",
      "Paid hosting upgrades",
    ],
    automationExecutionLimit: null,
  },
  {
    id: "starkven-growth",
    slug: "growth",
    code: "PKG—02",
    name: "STARKVEN Growth",
    recommended: true,
    setupFeeInr: 4999,
    regularMonthlyFeeInr: 9999,
    monthlyFeeInr: 9999,
    monthlySavingsInr: 0,
    setupFeeLabel: "₹4,999",
    regularMonthlyFeeLabel: "₹9,999",
    monthlyFeeLabel: "₹9,999",
    savingsLabel: "",
    offerLabel: "Recommended",
    suitableFor: "Growing businesses needing a 5-page website, maintenance & Instagram ad management.",
    target:
      "Growing Indian businesses combining a 5-page maintained website, monthly social content, and 1 active Instagram ad campaign.",
    summary:
      "5-page maintained business website, 12 IG posts + 5 Reels/Shorts + 12 X posts monthly, plus 1 active Instagram ad campaign and monthly report.",
    includedBlocks: [
      {
        category: "Monthly Social Media Deliverables",
        items: [
          "12 Instagram feed posts per month",
          "5 unique Instagram Reels per month",
          "Same 5 edited Reels republished as YouTube Shorts",
          "12 X (Twitter) posts per month",
        ],
      },
      {
        category: "Website & Maintenance",
        items: [
          "Business website up to 5 pages",
          "Basic on-page and technical SEO",
          "Contact form & WhatsApp integration",
          "Ongoing website maintenance",
        ],
      },
      {
        category: "Instagram Advertising & Reporting",
        items: [
          "Instagram advertising campaign setup and management",
          "1 active Instagram advertising campaign",
          "Monthly performance report",
        ],
      },
    ],
    notIncluded: [
      "Advertising spend (paid directly to Meta)",
      "Domain registration",
      "Paid hosting upgrades",
      "Third-party subscription costs",
    ],
    automationExecutionLimit: null,
  },
  {
    id: "starkven-gold",
    slug: "gold",
    code: "PKG—03",
    name: "STARKVEN Gold",
    setupFeeInr: 7999,
    regularMonthlyFeeInr: 14999,
    monthlyFeeInr: 14999,
    monthlySavingsInr: 0,
    setupFeeLabel: "₹7,999",
    regularMonthlyFeeLabel: "₹14,999",
    monthlyFeeLabel: "₹14,999",
    savingsLabel: "",
    offerLabel: "Full Version 1 Growth",
    suitableFor: "Established businesses wanting an 8-page website, 2 ad campaigns & priority support.",
    target:
      "Established local businesses needing an 8-page maintained website, dual Instagram ad campaigns, and priority support.",
    summary:
      "8-page maintained website, 12 IG posts + 5 Reels/Shorts + 12 X posts monthly, up to 2 active Instagram ad campaigns, monthly report, and priority support.",
    includedBlocks: [
      {
        category: "Monthly Social Media Deliverables",
        items: [
          "12 Instagram feed posts per month",
          "5 unique Instagram Reels per month",
          "Same 5 edited Reels republished as YouTube Shorts",
          "12 X (Twitter) posts per month",
        ],
      },
      {
        category: "Website & Maintenance",
        items: [
          "Business website up to 8 pages",
          "Basic on-page and technical SEO",
          "Contact form & WhatsApp integration",
          "Ongoing website maintenance",
        ],
      },
      {
        category: "Instagram Advertising & Support",
        items: [
          "Instagram advertising campaign setup and management",
          "Up to 2 active Instagram advertising campaigns",
          "Monthly performance report",
          "Priority support",
        ],
      },
    ],
    notIncluded: [
      "Advertising spend (paid directly to Meta)",
      "Domain registration",
      "Paid hosting upgrades",
      "Third-party subscription costs",
    ],
    automationExecutionLimit: null,
  },
];

export const CUSTOM_ADDONS: readonly CustomAddonOption[] = [
  {
    key: "addon-instagram-post",
    category: "content",
    label: "Additional Instagram Post",
    description: "Extra feed post creation and publishing beyond the 12 included monthly posts.",
    pricingLabel: "Request a Custom Quote",
    pricingStatus: "requires_quotation",
  },
  {
    key: "addon-instagram-reel",
    category: "content",
    label: "Additional Instagram Reel",
    description:
      "Need more than 5 edited Reels per month? Extra Reel editing from client-supplied footage requires a custom quote.",
    pricingLabel: "Request a Custom Quote",
    pricingStatus: "requires_quotation",
  },
  {
    key: "addon-youtube-shorts",
    category: "content",
    label: "Additional YouTube Shorts Editing",
    description: "Extra short-form vertical video editing and publishing beyond the 5 shared monthly videos.",
    pricingLabel: "Request a Custom Quote",
    pricingStatus: "requires_quotation",
  },
  {
    key: "addon-x-post",
    category: "content",
    label: "Additional X (Twitter) Post",
    description: "Extra X post creation and publishing beyond the 12 included monthly posts.",
    pricingLabel: "Request a Custom Quote",
    pricingStatus: "requires_quotation",
  },
  {
    key: "addon-website-page",
    category: "website",
    label: "Additional Website Page",
    description: "Extra page beyond your selected package limit (3, 5, or 8 pages).",
    pricingLabel: "Request a Custom Quote",
    pricingStatus: "requires_quotation",
  },
  {
    key: "addon-custom-web-functionality",
    category: "website",
    label: "Custom Website Functionality",
    description: "Custom booking flows, calculators, or specialized frontend features scoped before work begins.",
    pricingLabel: "Request a Custom Quote",
    pricingStatus: "requires_quotation",
  },
  {
    key: "addon-instagram-ad-campaign",
    category: "advertising",
    label: "Additional Instagram Advertising Campaign",
    description: "Extra managed Instagram ad campaign beyond your package allowance (ad spend separate).",
    pricingLabel: "Request a Custom Quote",
    pricingStatus: "requires_quotation",
  },
];

export const PRICING_DISCLOSURES: string[] = [
  "One-time setup charges are paid once; monthly service charges recur every month.",
  "Five unique edited videos are produced per month and shared across Instagram Reels and YouTube Shorts.",
  "Clients provide raw video footage for Reel editing; original shooting, photography, actors, and travel are not included.",
  "Content revisions are limited to two reasonable rounds per content batch; additional work is quoted before it begins.",
  "Advertising budget is paid directly by the client to Meta using their own ad account; advertising results are not guaranteed.",
  "Domain registration, paid hosting upgrades, and external subscriptions are separate; the customer owns their domain and ad account.",
  "Applicable taxes (such as GST) are handled transparently on final invoices.",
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
