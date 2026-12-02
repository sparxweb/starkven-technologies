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
      "Included in STARKVEN Launch (1-page), Growth (up to 5 pages), and Gold (up to 8 pages), or scoped as a custom build.",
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
    title: "Digital Marketing & Growth",
    tagline: "30 monthly posts, 10 reels, organic publishing & Instagram-only paid ads.",
    description:
      "Consistent creative direction across Instagram, YouTube Shorts, and X (per package), paired with Instagram ad campaign setup, monitoring, and monthly reporting.",
    businessProblem:
      "Businesses struggle with irregular posting, disjointed visuals, and unmeasured campaign activity.",
    proposedSolution:
      "Monthly content calendars, 30 core posts + 10 edited reels (from client-supplied raw footage), and Instagram-only paid campaign management.",
    limitations:
      "Paid advertising included in packages is strictly for Instagram only (YouTube and X paid ads are excluded). Ad spend is paid directly to Meta, and we never guarantee rankings or sales.",
    pricingApproach:
      "Included in STARKVEN Launch (₹17,999/mo intro; ₹24,999/mo regular), Growth (₹29,999/mo intro; ₹39,999/mo regular), and Gold (₹44,999/mo intro; ₹59,999/mo regular).",
    deliverables: [
      "30 social media posts & 10 reels / month",
      "Content calendar, captions & creative design",
      "Instagram, YouTube Shorts & X organic publishing",
      "Instagram campaign setup & management (IG only)",
      "Monthly performance & activity reporting",
    ],
    processSteps: [
      "Brand tone & monthly topic planning",
      "30 posts + 10 reels calendar creation",
      "Client review & up to 2 revision rounds",
      "Scheduled organic publishing & IG campaign setup",
      "Monthly performance & activity reporting",
    ],
    requiredToStart: [
      "Instagram, YouTube & X account access",
      "Raw video clips & product/team photos supplied by your team",
      "Meta Ad Account setup (customer pays Meta directly for ad spend)",
    ],
    serviceFaqs: [
      {
        question: "Do packages include on-site video shoots?",
        answer:
          "No. Reels are edited from client-supplied raw footage. Original shoots, actors, locations, and travel are excluded.",
      },
      {
        question: "Which platforms receive paid ad management?",
        answer:
          "Paid advertising included in STARKVEN packages covers Instagram only. YouTube and X paid ads are excluded.",
      },
    ],
    visualType: "campaign",
  },
  {
    id: "automation",
    slug: "automation",
    number: "03",
    title: "AI & Business Automation",
    tagline: "Scope-bounded workflows organizing enquiries and eliminating manual copy-pasting.",
    description:
      "Website lead capture connected to Google Sheets, email notifications, appointment workflows, and customer enquiry routing—with AI-powered automation as a separately priced upgrade.",
    businessProblem:
      "Teams lose hours manually copying leads between forms, spreadsheets, and emails, delaying follow-ups.",
    proposedSolution:
      "Provider-abstracted automation pipelines (supporting webhooks, Make, or n8n) with tracked execution counts and clear monthly caps.",
    limitations:
      "Basic automation is capped at 300 executions/month (Growth) or 1,000 executions/month (Gold). AI-powered workflows require explicit limits, customer approval, and separate API billing.",
    pricingApproach:
      "1 basic workflow in Growth, up to 2 in Gold; custom AI workflows quoted separately.",
    deliverables: [
      "Website lead capture & Google Sheets automation",
      "Email notifications & appointment workflows",
      "Customer enquiry routing & basic FAQ assistants",
      "Business process automation",
      "AI-powered automation (separately priced upgrade)",
    ],
    ruleVsAiNote:
      "Rule-based automation executes deterministic triggers (form -> Google Sheet -> email notification) within included monthly execution caps. AI-powered automation (such as LLM FAQ classification or drafting) requires separate AI model API billing, explicit token caps, and customer approval.",
    processSteps: [
      "Map current enquiry & spreadsheet bottlenecks",
      "Separate deterministic rules from optional AI steps",
      "Configure webhook/automation flow with execution limits",
      "Test failure handling & duplicate safeguards",
      "Monitor monthly execution counts",
    ],
    requiredToStart: [
      "Target Google Sheet / email inbox / calendar destinations",
      "Sample enquiry fields & routing rules",
      "Customer API key & budget approval (only if AI upgrade is chosen)",
    ],
    serviceFaqs: [
      {
        question: "What counts as a workflow execution?",
        answer:
          "Each triggered run (for example, one submitted enquiry routed to Google Sheets and email) counts toward the monthly execution cap (300 in Growth, 1,000 in Gold).",
      },
      {
        question: "Are AI API or WhatsApp API costs included?",
        answer:
          "No. Third-party AI model APIs, WhatsApp Business API charges, and external automation tool plans are billed separately.",
      },
    ],
    visualType: "workflow",
  },
  {
    id: "data-analytics",
    slug: "data-analytics",
    number: "04",
    title: "Data & Business Intelligence",
    tagline: "Clean spreadsheets and interactive Power BI dashboards for weekly clarity.",
    description:
      "Excel automation, data cleaning, Power BI dashboards, sales analytics, and monthly performance analysis turning scattered exports into clear reporting.",
    businessProblem:
      "Founders and managers spend hours every week reconciling inconsistent CSVs and manual Excel sheets.",
    proposedSolution:
      "Standardized data cleaning pipelines, automated Excel preparation, and clear Power BI KPI visualizations.",
    limitations:
      "Microsoft Power BI Pro / Fabric licenses and paid ERP/CRM connectors remain separately billed if required.",
    pricingApproach:
      "Scoped per dashboard or reporting requirement; monthly performance analysis included in Growth and Gold.",
    deliverables: [
      "Excel automation & data cleaning",
      "Power BI dashboards & data visualisation",
      "Business reports & sales analytics",
      "Monthly performance analysis",
    ],
    processSteps: [
      "Audit raw Excel, CSV & export formats",
      "Standardize cleaning & deduplication rules",
      "Build KPI data model & visual dashboard",
      "Validate figures against source sheets",
      "Deliver handover & monthly review cadence",
    ],
    requiredToStart: [
      "Sample anonymized CSV / Excel exports",
      "List of 5–10 core weekly KPIs you want tracked",
      "Power BI workspace / viewer license details (if cloud sharing is required)",
    ],
    serviceFaqs: [
      {
        question: "Do I need a paid Power BI license?",
        answer:
          "Power BI Desktop viewing/local files work without paid seats, while cloud workspace sharing typically requires Microsoft Power BI Pro licenses billed directly by Microsoft.",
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
  {
    slug: "business-intelligence-dashboard",
    index: "05",
    title: "Business Intelligence Dashboard",
    category: "Data & Analytics",
    statusLabel: "Concept Demonstration",
    layout: "dashboard",
    description:
      "Executive KPI and sales reporting workspace replacing manual weekly spreadsheet merges.",
    targetBusiness: "SMBs, Retail & Multi-Branch Teams",
    problem:
      "Managers lose hours each week reconciling inconsistent CSVs without unified trend visibility.",
    strategy:
      "Standardize source data cleaning first, then present focused weekly KPIs.",
    implementation:
      "Automated Excel/CSV preparation feeding a structured Power BI data model (demonstration sample data).",
    features: [
      "Automated data cleaning",
      "Revenue & category drill-downs",
      "Weekly KPI variance view",
    ],
    techApproach: ["Power BI", "Data Modelling", "Excel Automation", "ETL"],
  },
  {
    slug: "ai-customer-support-assistant",
    index: "06",
    title: "AI Customer Support Assistant",
    category: "AI & Automation",
    statusLabel: "Concept Demonstration",
    layout: "assistant",
    description:
      "Grounded FAQ assistant answering routine service questions and routing structured enquiries.",
    targetBusiness: "High-Enquiry Service Businesses",
    problem:
      "Small teams cannot answer repetitive timing and scope questions outside office hours.",
    strategy:
      "Constrain responses to verified business docs with explicit token/usage caps and human handoff.",
    implementation:
      "Structured prompt pipeline with intake capture and webhook escalation (separately quoted upgrade).",
    features: [
      "Grounded FAQ responses",
      "Structured lead capture",
      "Clean human handoff summary",
    ],
    techApproach: ["Structured Output", "Usage Limits", "Webhook Routing", "Validation"],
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
      "One-time setup fees cover architecture, UI design, responsive development, and launch configuration (from ₹4,999 for a 1-page site to ₹9,999–₹19,999 for multi-page sites).",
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
      "Understanding core asset counts (30 posts and 10 reels), cross-posting across Instagram, YouTube Shorts, and X, and why ad spend is always separate.",
    readTime: "4 min read",
    keyPoints: [
      "30 posts and 10 reels represent core monthly feed creatives and edited short-form videos—cross-posted across supported channels without inflating cost.",
      "Clients supply raw video clips for reel editing; original studio shoots and actors are scoped separately.",
      "Paid advertising management in STARKVEN packages covers Instagram campaigns only, with ad spend paid directly to Meta.",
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
