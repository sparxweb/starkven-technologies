export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceDivisionDetail {
  id: string;
  slug: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  businessProblem: string;
  proposedSolution: string;
  limitations: string;
  pricingApproach: string;
  deliverables: string[];
  processSteps: string[];
  requiredToStart: string[];
  serviceFaqs: ServiceFaq[];
  ruleVsAiNote?: string;
  visualType: "browser" | "campaign" | "workflow" | "analytics";
}

export interface ConceptProject {
  slug: string;
  index: string;
  title: string;
  category: string;
  statusLabel: "Concept Demonstration" | "Internal Project";
  layout: "featured" | "asymmetric" | "device" | "pipeline" | "dashboard" | "assistant";
  description: string;
  targetBusiness: string;
  problem: string;
  strategy: string;
  implementation: string;
  features: string[];
  techApproach: string[];
}

export interface InsightArticle {
  slug: string;
  category: string;
  statusLabel: string;
  author: string;
  publishedAt: string;
  title: string;
  summary: string;
  readTime: string;
  keyPoints: string[];
}

export const SERVICE_DIVISIONS: ServiceDivisionDetail[] = [
  {
    id: "web-development",
    slug: "web-development",
    number: "01",
    title: "Web & Digital Presence",
    tagline: "Responsive business websites engineered for clarity, speed, and conversion.",
    description:
      "Landing pages, multi-page business websites, real estate, restaurant, coaching, and portfolio sites built with WhatsApp integration, contact forms, and technical SEO.",
    businessProblem:
      "Outdated templates, slow mobile load times, and unclear service pages cause prospective clients to leave before enquiring.",
    proposedSolution:
      "Custom Next.js App Router architecture with bright purple editorial typography, responsive layouts, and clean enquiry capture.",
    limitations:
      "Domain registration, paid hosting upgrades, and paid third-party subscriptions are separate from agency setup fees.",
    pricingApproach:
      "Included in STARKVEN Launch (up to 3 pages, ₹2,999 setup), Growth (up to 5 pages, ₹4,999 setup), and Gold (up to 8 pages, ₹7,999 setup).",
    deliverables: [
      "Landing pages & business websites",
      "Real estate, restaurant & coaching websites",
      "Portfolio websites & website redesign",
      "WhatsApp integration & contact forms",
      "Basic SEO & website maintenance",
    ],
    processSteps: [
      "Goal & audience intake",
      "Sitemap & wireframe structure",
      "Bright-purple UI & copy alignment",
      "Next.js responsive build & SEO setup",
      "Cross-device QA & custom domain launch",
    ],
    requiredToStart: [
      "Business overview, services list & target city/audience",
      "Logo files, brand photos & contact/WhatsApp numbers",
      "Domain registrar access (for Growth/Gold custom domain connection)",
    ],
    serviceFaqs: [
      {
        question: "Are domain and paid hosting included?",
        answer:
          "No. You register and own your domain directly. Free-tier hosting is supported where eligible; paid hosting upgrades are separate.",
      },
      {
        question: "Can my website include WhatsApp and enquiry forms?",
        answer:
          "Yes. All website tiers include responsive WhatsApp buttons and structured contact enquiry capture.",
      },
    ],
    visualType: "browser",
  },
  {
    id: "digital-marketing",
    slug: "digital-marketing",
    number: "02",
    title: "Instagram Content, Reels & YouTube Shorts",
    tagline: "12 Instagram posts + 5 unique Reels (republished as 5 YouTube Shorts) monthly.",
    description:
      "Consistent creative direction, editing, and scheduled publishing across Instagram and YouTube Shorts using five unique edited videos each month.",
    businessProblem:
      "Small businesses struggle with irregular posting, unedited raw clips, and inconsistent visual identity.",
    proposedSolution:
      "Monthly content calendars with 12 Instagram feed posts and 5 unique edited Reels (shared across Instagram Reels and YouTube Shorts) from client-supplied footage.",
    limitations:
      "Five edited videos are produced per month and republished to both Instagram Reels and YouTube Shorts. Clients provide raw footage; original shoots, actors, and travel are excluded.",
    pricingApproach:
      "Included in STARKVEN Launch (₹6,999/mo), Growth (₹9,999/mo), and Gold (₹14,999/mo); extra Reels or posts require a custom quote.",
    deliverables: [
      "12 Instagram feed posts per month",
      "5 unique Instagram Reels per month",
      "Same 5 edited Reels republished as YouTube Shorts",
      "Captions, scheduling & 2 reasonable revision rounds",
    ],
    processSteps: [
      "Brand tone & monthly topic planning",
      "12 IG posts + 5 Reels editing & calendar creation",
      "Client review & up to 2 revision rounds",
      "Scheduled Instagram & YouTube Shorts publishing",
      "Monthly activity review",
    ],
    requiredToStart: [
      "Instagram & YouTube channel access",
      "Raw video clips & product/team photos supplied by your team",
      "Brand logo, colors & core offers",
    ],
    serviceFaqs: [
      {
        question: "Do packages include on-site video shoots?",
        answer:
          "No. Reels are edited from client-supplied raw footage. Original shoots, photography, actors, and travel are excluded.",
      },
      {
        question: "Are YouTube Shorts separate videos from Instagram Reels?",
        answer:
          "No. Five unique edited videos are produced each month and republished across both Instagram Reels and YouTube Shorts.",
      },
    ],
    visualType: "campaign",
  },
  {
    id: "x-content",
    slug: "x-content",
    number: "03",
    title: "X (Twitter) Content & Publishing",
    tagline: "12 dedicated X (Twitter) posts per month aligned with your business voice.",
    description:
      "Consistent text and visual posts written and scheduled for X (Twitter) to keep founders, consultants, and local brands active every month.",
    businessProblem:
      "Business accounts on X often go silent for months because teams lack time to write concise, regular updates.",
    proposedSolution:
      "12 separate X (Twitter) posts created and published each month alongside your Instagram and website presence.",
    limitations:
      "Covers organic X post creation and publishing only. X paid advertising is not included.",
    pricingApproach:
      "Included in STARKVEN Launch (₹6,999/mo), Growth (₹9,999/mo), and Gold (₹14,999/mo); extra X posts require a custom quote.",
    deliverables: [
      "12 X (Twitter) posts per month",
      "Brand-aligned copy & publishing schedule",
      "Separate deliverable from Instagram feed posts",
      "Up to 2 reasonable revision rounds per batch",
    ],
    processSteps: [
      "Identify key offers, FAQs & local topics",
      "Draft 12 monthly X posts",
      "Client review & approval",
      "Scheduled organic publishing",
      "Monthly consistency check",
    ],
    requiredToStart: [
      "X (Twitter) account access",
      "Key product, service & announcement notes",
    ],
    serviceFaqs: [
      {
        question: "Are X posts separate from Instagram posts?",
        answer:
          "Yes. All three packages include 12 Instagram feed posts and 12 separate X (Twitter) posts every month.",
      },
    ],
    visualType: "workflow",
  },
  {
    id: "instagram-ads",
    slug: "instagram-ads",
    number: "04",
    title: "Instagram Advertising Management",
    tagline: "Structured Instagram ad campaign setup and management in Growth & Gold.",
    description:
      "Setup, audience configuration, and monthly performance reporting for Instagram advertising campaigns in STARKVEN Growth and Gold.",
    businessProblem:
      "Boosting posts randomly wastes budget without structured campaign setup or clear monthly reporting.",
    proposedSolution:
      "Dedicated Instagram campaign setup and ongoing management (1 active campaign in Growth; up to 2 in Gold) with transparent monthly reporting.",
    limitations:
      "Not included in Launch. Advertising spend is paid directly by the client to Meta. Advertising results, views, leads, or sales are never guaranteed.",
    pricingApproach:
      "Included in STARKVEN Growth (₹9,999/mo, 1 campaign) and Gold (₹14,999/mo, up to 2 campaigns); additional campaigns quoted separately.",
    deliverables: [
      "Instagram ad campaign setup & audience targeting",
      "1 active campaign (Growth) or up to 2 (Gold)",
      "Monthly performance report",
      "Priority support (Gold)",
    ],
    processSteps: [
      "Verify client-owned Meta Ad Account & billing",
      "Define campaign objective & local/regional audience",
      "Launch & monitor active Instagram campaign",
      "Review metrics in monthly performance report",
    ],
    requiredToStart: [
      "Client-owned Meta Business & Ad Account",
      "Direct Meta payment method funded by client",
      "Approved offer & landing/WhatsApp destination",
    ],
    serviceFaqs: [
      {
        question: "Is my Meta advertising budget included?",
        answer:
          "No. Your advertising budget is paid directly by you to Meta from your own ad account.",
      },
    ],
    visualType: "analytics",
  },
];

export const CONCEPT_PROJECTS: ConceptProject[] = [
  {
    slug: "real-estate-growth-website",
    index: "01",
    title: "Real Estate Growth Website",
    category: "Web & Lead Architecture",
    statusLabel: "Concept Demonstration",
    layout: "featured",
    description:
      "Editorial property showcase and neighbourhood discovery platform engineered for residential developers and agencies.",
    targetBusiness: "Real Estate Agencies & Developers",
    problem:
      "Cluttered listing portals load slowly on mobile and hide floor-plan clarity behind intrusive ads.",
    strategy:
      "Prioritize neighbourhood context, unit configuration filters, and direct site-visit scheduling.",
    implementation:
      "Built with Next.js App Router, responsive gallery grids, and structured WhatsApp + form enquiry capture.",
    features: [
      "Configuration & budget filtering",
      "Neighbourhood & connectivity highlights",
      "Structured brochure & site-visit intake",
    ],
    techApproach: ["Next.js", "TypeScript", "Tailwind CSS", "Technical SEO"],
  },
  {
    slug: "education-admission-website",
    index: "02",
    title: "Education Admission Website",
    category: "Web & Enrollment Flow",
    statusLabel: "Concept Demonstration",
    layout: "asymmetric",
    description:
      "Course discovery and admission enquiry portal designed for coaching institutes and training centres.",
    targetBusiness: "Coaching Institutes & Educational Centres",
    problem:
      "Parents and students repeatedly call for batch timings and syllabus outlines buried inside static PDFs.",
    strategy:
      "Organize courses, schedules, and counselling requests into a clear, mobile-first structure.",
    implementation:
      "Structured curriculum matrix paired with accessible multi-field admission enquiry capture.",
    features: [
      "Course & batch schedule comparison",
      "Guided admission enquiry capture",
      "Mobile-first readability",
    ],
    techApproach: ["Next.js", "Semantic HTML", "Accessible Forms", "Schema Markup"],
  },
  {
    slug: "restaurant-digital-presence",
    index: "03",
    title: "Restaurant Digital Presence",
    category: "Hospitality & Local SEO",
    statusLabel: "Concept Demonstration",
    layout: "device",
    description:
      "Mobile-first restaurant brand site pairing scannable digital menus with direct table and event enquiries.",
    targetBusiness: "Restaurants, Cafes & Hospitality",
    problem:
      "Restaurants relying on zoomed-in image menus or third-party apps lose direct guest engagement.",
    strategy:
      "Deliver fast-loading categorized menus, clear location hours, and direct booking links.",
    implementation:
      "Lightweight responsive UI with Framer Motion transitions and local search metadata.",
    features: [
      "Scannable mobile menu sections",
      "Table & private dining enquiry flow",
      "Local search foundations",
    ],
    techApproach: ["Responsive UI", "Next.js Image", "Local SEO", "Framer Motion"],
  },
  {
    slug: "lead-management-system",
    index: "04",
    title: "Lead Management System",
    category: "Workflow & Operations",
    statusLabel: "Internal Project",
    layout: "pipeline",
    description:
      "Centralized enquiry intake and stage-tracking workspace built to prevent missed follow-ups.",
    targetBusiness: "Consultants, Agencies & Service SMBs",
    problem:
      "Enquiries arriving across forms, WhatsApp, and email get scattered without unified ownership.",
    strategy:
      "Route validated submissions into a single stage-based pipeline with automated notifications.",
    implementation:
      "Designed for Supabase PostgreSQL + Row Level Security + provider-abstracted webhook alerts.",
    features: [
      "Stage-based enquiry tracking",
      "Validated server-side intake",
      "Role-scoped visibility",
    ],
    techApproach: ["PostgreSQL", "Row Level Security", "Server Actions", "TypeScript"],
  },
];

export const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    slug: "how-much-does-a-business-website-cost-in-hyderabad",
    category: "Web Development",
    statusLabel: "Editorial Guide",
    author: "STARKVEN Editorial Team",
    publishedAt: "2026-11-30",
    title: "How much does a business website cost in Hyderabad?",
    summary:
      "A transparent breakdown of one-page landing sites, 5-page business websites, domain registration, and hosting—and why setup and monthly services should stay separate.",
    readTime: "4 min read",
    keyPoints: [
      "One-time setup fees cover architecture, UI design, responsive development, and launch configuration (from ₹2,999 for a 3-page site, ₹4,999 for 5 pages, and ₹7,999 for 8 pages).",
      "Domain registration and paid hosting upgrades should remain in your own registrar/hosting accounts so you retain full ownership.",
      "Clarify revision rounds, WhatsApp/form integration, and basic technical SEO before starting.",
    ],
  },
  {
    slug: "what-is-included-in-a-monthly-social-media-package",
    category: "Social Media",
    statusLabel: "Editorial Guide",
    author: "STARKVEN Editorial Team",
    publishedAt: "2026-11-30",
    title: "What is included in a monthly social media package?",
    summary:
      "Understanding core asset counts (12 Instagram posts, 5 shared Reels/YouTube Shorts, and 12 X posts) and why ad spend is always separate.",
    readTime: "4 min read",
    keyPoints: [
      "Every package includes 12 Instagram posts, 5 unique edited Reels (republished as 5 YouTube Shorts), and 12 separate X posts per month.",
      "Clients supply raw video clips for reel editing; original studio shoots, photography, actors, and travel are excluded.",
      "Paid advertising management in Growth and Gold covers Instagram campaigns only, with ad spend paid directly to Meta.",
    ],
  },
  {
    slug: "how-much-should-a-small-business-spend-on-instagram-ads",
    category: "Digital Marketing",
    statusLabel: "Editorial Guide",
    author: "STARKVEN Editorial Team",
    publishedAt: "2026-11-30",
    title: "How much should a small business spend on Instagram ads?",
    summary:
      "Why starting with a modest test budget such as ₹300/day for 7 days helps you evaluate creative response safely before scaling.",
    readTime: "3 min read",
    keyPoints: [
      "A ₹300/day test for 7 days (₹2,100 total) is a practical starting point to observe real audience response—not a guaranteed platform minimum.",
      "Always run campaigns from your own Meta ad account so billing and data remain under your control.",
      "Pair paid ads with clear landing pages and fast WhatsApp/form enquiry follow-up.",
    ],
  },
  {
    slug: "what-is-business-automation-and-enquiry-capture",
    category: "Business Automation",
    statusLabel: "Editorial Guide",
    author: "STARKVEN Editorial Team",
    publishedAt: "2026-11-30",
    title: "What is business automation—and how can a business capture enquiries automatically?",
    summary:
      "Connecting website forms to validated database storage, Google Sheets, and instant email alerts without paying for unnecessary AI APIs.",
    readTime: "5 min read",
    keyPoints: [
      "Deterministic workflows (form -> validate -> save -> Google Sheets -> email alert) solve 80% of small-business lead tracking friction.",
      "Explicit monthly execution limits (such as 300 or 1,000 runs) keep automation costs predictable.",
      "AI-powered workflows should be added only when scoped, approved, and budgeted separately.",
    ],
  },
  {
    slug: "website-vs-landing-page-what-should-a-small-business-choose",
    category: "Small Business Growth",
    statusLabel: "Editorial Guide",
    author: "STARKVEN Editorial Team",
    publishedAt: "2026-11-30",
    title: "Website vs landing page: what should a small business choose?",
    summary:
      "When a focused one-page launch site is enough, and when a 5-page or 8-page website helps customers evaluate multiple services.",
    readTime: "4 min read",
    keyPoints: [
      "Choose a one-page landing website when launching quickly around a single core offer or local service.",
      "Choose a 5-page or 8-page website when you need dedicated service pages, case studies, FAQs, and stronger search structure.",
      "Both options benefit from mobile-first layouts, clear pricing, and direct WhatsApp/form enquiry paths.",
    ],
  },
];
