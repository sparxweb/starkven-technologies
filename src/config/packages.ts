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
}

export const CONTENT_POLICY_NOTES = {
  postsPerMonth: 30,
  reelsPerMonth: 10,
  summary:
    "All three packages include 30 core feed creatives and 10 edited short-form reels per month. Cross-posting approved content across supported platforms does not multiply the asset count. Clients supply raw video footage; original shoots, actors, locations, and travel are not included.",
  revisions:
    "Two reasonable revision rounds per content batch; additional revisions are quoted separately. Includes a monthly content calendar and approval workflow.",
} as const;

export const AGENCY_PACKAGES: AgencyPackage[] = [
  {
    id: "starkven-launch",
    code: "PKG—01",
    name: "STARKVEN Launch",
    setupFeeInr: 4999,
    monthlyFeeInr: 14999,
    setupFeeLabel: "₹4,999",
    monthlyFeeLabel: "₹14,999",
    target: "Small businesses launching a complete digital & content presence.",
    summary:
      "Full 30 posts + 10 reels monthly content engine paired with a one-page responsive landing website and starter Instagram campaign.",
    includedBlocks: [
      {
        category: "Content (30 Posts + 10 Reels / Mo)",
        items: [
          "30 social media posts per month (core creatives)",
          "10 reels per month (edited from client-supplied footage)",
          "Instagram & YouTube Shorts organic publishing",
          "Captions, hashtags & monthly content calendar",
          "Basic content planning & 2 revision rounds per batch",
        ],
      },
      {
        category: "Advertising (Instagram Only)",
        items: [
          "One Instagram campaign setup",
          "Basic campaign monitoring (1 active campaign)",
          "Advertising budget excluded (paid directly to Meta)",
        ],
      },
      {
        category: "Website",
        items: [
          "One-page landing website (responsive)",
          "WhatsApp enquiry button & contact form",
          "Basic technical SEO & free deployment subdomain",
        ],
      },
      {
        category: "Reporting",
        items: ["Monthly content activity report"],
      },
    ],
    notIncluded: [
      "Custom domain registration",
      "Paid hosting upgrades",
      "Instagram advertising budget",
      "Paid API usage & premium subscriptions",
      "Original video shoots, actors, locations & travel",
    ],
    automationExecutionLimit: null,
  },
  {
    id: "starkven-growth",
    code: "PKG—02",
    name: "STARKVEN Growth",
    recommended: true,
    setupFeeInr: 9999,
    monthlyFeeInr: 24999,
    setupFeeLabel: "₹9,999",
    monthlyFeeLabel: "₹24,999",
    target:
      "Growing businesses wanting a 5-page website, multi-platform content, and enquiry automation.",
    summary:
      "Our recommended growth system combining a 5-page website, 30 posts + 10 reels across IG/YT/X, Instagram campaign optimisation, and basic automation.",
    includedBlocks: [
      {
        category: "Content (30 Posts + 10 Reels / Mo)",
        items: [
          "30 social media posts per month (core creatives)",
          "10 reels per month (edited from client-supplied footage)",
          "Instagram, YouTube Shorts & X organic publishing",
          "Captions, hashtags & monthly content calendar",
          "Content approval workflow & 2 revision rounds per batch",
        ],
      },
      {
        category: "Advertising (Instagram Only)",
        items: [
          "One active Instagram campaign",
          "Campaign setup, basic monitoring & optimisation",
          "Monthly campaign report",
        ],
      },
      {
        category: "Website",
        items: [
          "Premium website up to 5 pages (professional UI/UX)",
          "Responsive design & custom domain connection",
          "WhatsApp integration, contact forms, basic on-page SEO & launch support",
        ],
      },
      {
        category: "Automation (Scope-Bounded)",
        items: [
          "One basic business automation",
          "Website enquiry capture -> Google Sheets lead storage -> Email notification",
          "Up to 300 workflow executions per month",
        ],
      },
      {
        category: "Reporting",
        items: ["Monthly performance report"],
      },
    ],
    notIncluded: [
      "Custom domain registration & paid hosting upgrades",
      "Instagram advertising budget (paid directly to Meta)",
      "Paid AI API usage & premium third-party subscriptions",
      "Original video shoots, actors, locations & travel",
    ],
    automationExecutionLimit: 300,
  },
  {
    id: "starkven-gold",
    code: "PKG—03",
    name: "STARKVEN Gold",
    setupFeeInr: 19999,
    monthlyFeeInr: 39999,
    setupFeeLabel: "₹19,999",
    monthlyFeeLabel: "₹39,999",
    target: "Businesses needing an 8-page website, dual Instagram campaigns, and dual workflows.",
    summary:
      "Our most complete digital growth system with an 8-page maintained website, 30 posts + 10 reels across IG/YT/X, 2 Instagram campaigns, and 1,000 workflow runs.",
    includedBlocks: [
      {
        category: "Content (30 Posts + 10 Reels / Mo)",
        items: [
          "30 social media posts per month (core creatives)",
          "10 reels per month (edited from client-supplied footage)",
          "Instagram, YouTube Shorts & X organic publishing",
          "Content planning, calendar, captions & approval workflow",
          "2 revision rounds per batch",
        ],
      },
      {
        category: "Advertising (Instagram Only)",
        items: [
          "Up to two active Instagram campaigns",
          "Campaign setup, monitoring & optimisation",
          "Monthly performance report",
        ],
      },
      {
        category: "Website",
        items: [
          "Premium website up to 8 pages (advanced visual design)",
          "Responsive architecture & custom domain connection",
          "WhatsApp integration, contact forms, technical & on-page SEO",
          "Website maintenance & launch support",
        ],
      },
      {
        category: "Automation (Scope-Bounded)",
        items: [
          "Up to two basic workflows (lead capture, Sheets, email & follow-up alerts)",
          "Up to 1,000 combined workflow executions per month",
        ],
      },
      {
        category: "Reporting & Support",
        items: [
          "Monthly performance dashboard & activity report",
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
  "Instagram paid advertising is the only paid advertising included in the packages (YouTube and X paid ads are excluded).",
  "Organic content publishing covers Instagram, YouTube Shorts, and X according to the selected package.",
  "Customers pay Meta directly for advertising spend using their own ad account.",
  "Suggested starting ad test: ₹300/day for 7 days (a suggested test budget, not a universal Meta minimum or a promise of leads).",
  "Domain registration is paid separately by the customer; the customer owns their domain and registrar account.",
  "Hosting charges are separate unless explicitly included in a written agreement.",
  "AI API usage, WhatsApp Business Platform/API charges, and paid automation tools are separately billed.",
  "Additional revisions and out-of-scope work require explicit customer approval.",
  "Applicable taxes (such as GST) apply transparently on final invoices.",
];

export interface OptionalEstimatorExtra {
  id: string;
  label: string;
  description: string;
  pricingMode: "requires_quotation";
}

export const OPTIONAL_ESTIMATOR_EXTRAS: OptionalEstimatorExtra[] = [
  {
    id: "domain-registration",
    label: "Domain registration",
    description: "Purchased directly in your registrar account (billed at registrar rate).",
    pricingMode: "requires_quotation",
  },
  {
    id: "hosting-upgrade",
    label: "Hosting upgrade",
    description: "Required only if traffic or storage exceeds included free-tier limits.",
    pricingMode: "requires_quotation",
  },
  {
    id: "additional-automation",
    label: "Additional automation",
    description: "Extra workflows beyond package cap or AI-powered API automation.",
    pricingMode: "requires_quotation",
  },
  {
    id: "additional-website-work",
    label: "Additional website work",
    description: "Extra pages, custom portals, or redesign beyond package page limits.",
    pricingMode: "requires_quotation",
  },
  {
    id: "additional-services",
    label: "Additional marketing / BI services",
    description: "Original video shoots, custom Power BI models, or multi-branch reporting.",
    pricingMode: "requires_quotation",
  },
];

export interface EstimateCalculationInput {
  packageId: string;
  includeAdBudget?: boolean;
  monthlyAdBudgetInr?: number;
  domainEstimateInr?: number;
  hostingEstimateInr?: number;
  automationApiEstimateInr?: number;
  selectedUnpricedExtras?: string[];
}

export interface CalculatedEstimate {
  packageId: string;
  packageName: string;
  setupFeeInr: number;
  monthlyFeeInr: number;
  adBudgetInr: number;
  oneTimeExtrasInr: number;
  recurringExtrasInr: number;
  firstMonthTotalInr: number;
  recurringMonthlyTotalInr: number;
  unpricedExtrasLabels: string[];
}

function clampNonNegativeInt(value: unknown, max = 10_000_000): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(Math.round(num), max);
}

export function calculatePackageEstimate(
  input: EstimateCalculationInput
): CalculatedEstimate {
  const pkg =
    AGENCY_PACKAGES.find((p) => p.id === input.packageId) ?? AGENCY_PACKAGES[1];

  const adBudgetInr =
    input.includeAdBudget === false
      ? 0
      : clampNonNegativeInt(input.monthlyAdBudgetInr ?? 0);
  const oneTimeExtrasInr = clampNonNegativeInt(input.domainEstimateInr ?? 0);
  const recurringExtrasInr =
    clampNonNegativeInt(input.hostingEstimateInr ?? 0) +
    clampNonNegativeInt(input.automationApiEstimateInr ?? 0);

  const firstMonthTotalInr =
    pkg.setupFeeInr +
    pkg.monthlyFeeInr +
    oneTimeExtrasInr +
    recurringExtrasInr +
    adBudgetInr;

  const recurringMonthlyTotalInr =
    pkg.monthlyFeeInr + recurringExtrasInr + adBudgetInr;

  const allowedExtras = new Map(
    OPTIONAL_ESTIMATOR_EXTRAS.map((extra) => [extra.id, extra.label])
  );
  const unpricedExtrasLabels = Array.isArray(input.selectedUnpricedExtras)
    ? Array.from(
        new Set(
          input.selectedUnpricedExtras
            .map((id) => allowedExtras.get(id))
            .filter((label): label is string => Boolean(label))
        )
      )
    : [];

  return {
    packageId: pkg.id,
    packageName: pkg.name,
    setupFeeInr: pkg.setupFeeInr,
    monthlyFeeInr: pkg.monthlyFeeInr,
    adBudgetInr,
    oneTimeExtrasInr,
    recurringExtrasInr,
    firstMonthTotalInr,
    recurringMonthlyTotalInr,
    unpricedExtrasLabels,
  };
}
