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
      "From single-page launch sites to multi-page business platforms, we build fast, mobile-first websites with WhatsApp enquiry integration, validated contact forms, and clean technical SEO.",
    businessProblem:
      "Outdated templates, slow mobile load times, and unclear service pages cause prospective clients to leave before making contact.",
    proposedSolution:
      "Custom Next.js App Router architecture with editorial typography, responsive device layouts, and structured enquiry capture.",
    limitations:
      "Domain registration, paid hosting upgrades, and paid third-party plugins/APIs are separate from agency setup fees.",
    pricingApproach:
      "Included in STARKVEN Launch (1-page), Growth (up to 5 pages), and Gold (up to 8 pages), or scoped as a custom build.",
    deliverables: [
      "Landing page development",
      "Business website development",
      "Real estate websites",
      "Restaurant websites",
      "Coaching institute websites",
      "Portfolio websites",
      "Website redesign & maintenance",
      "WhatsApp integration & contact forms",
      "Basic SEO & responsive design",
    ],
    visualType: "browser",
  },
  {
    id: "digital-marketing",
    slug: "digital-marketing",
    number: "02",
    title: "Digital Marketing & Growth",
    tagline: "Structured organic publishing and focused Instagram campaign management.",
    description:
      "Consistent creative direction across Instagram, YouTube Shorts, and X (per package), paired with basic Instagram ad campaign setup and transparent monthly activity reporting.",
    businessProblem:
      "Businesses struggle with irregular posting, disjointed visuals, and unmeasured campaign activity.",
    proposedSolution:
      "Planned content calendars, branded graphics, short-form reels, and Instagram-only paid campaign setup backed by monthly reporting.",
    limitations:
      "Paid advertising included in packages is strictly for Instagram only (YouTube and X paid ads are not included). Ad spend is paid directly by the client to Meta, and we never guarantee rankings, followers, or sales.",
    pricingApproach:
      "Bundled monthly in STARKVEN Launch (₹4,999/mo), Growth (₹8,999/mo), and Gold (₹14,999/mo).",
    deliverables: [
      "Instagram posts & Instagram reels",
      "YouTube Shorts & X organic posts (by package)",
      "Content calendars & captions",
      "Creative designs",
      "Instagram ad campaign setup",
      "Basic Instagram campaign management",
      "Monthly activity reports",
    ],
    visualType: "campaign",
  },
  {
    id: "business-automation",
    slug: "business-automation",
    number: "03",
    title: "AI & Business Automation",
    tagline: "Scope-bounded workflows that organize enquiries and reduce repetitive tasks.",
    description:
      "Practical automation connecting website enquiries to Supabase, Google Sheets, email notifications, and appointment workflows—with AI-powered assistants available as separately quoted upgrades.",
    businessProblem:
      "Teams waste hours manually copying leads between forms, sheets, and emails, leading to delayed follow-ups.",
    proposedSolution:
      "Provider-abstracted automation pipelines (supporting webhooks, Make, or n8n) with tracked run counts and clear monthly execution caps.",
    limitations:
      "Basic automation is capped at 300 runs/month (Growth) or 1,000 runs/month (Gold). AI-powered workflows require explicit usage limits, customer approval, and separate API billing.",
    pricingApproach:
      "1 basic workflow included in Growth, up to 2 in Gold; custom AI workflows quoted separately.",
    deliverables: [
      "Website enquiry automation",
      "Lead capture & Google Sheets workflows",
      "Email & follow-up notifications",
      "Appointment workflows",
      "Basic FAQ assistants",
      "Customer enquiry routing",
      "Business process automation",
      "AI-powered workflows (separate quote)",
    ],
    visualType: "workflow",
  },
  {
    id: "data-intelligence",
    slug: "data-intelligence",
    number: "04",
    title: "Data & Business Intelligence",
    tagline: "Clean spreadsheets and interactive Power BI dashboards for clearer decisions.",
    description:
      "We clean fragmented operational data, automate recurring Excel tasks, and design Power BI dashboards and monthly sales/performance reports.",
    businessProblem:
      "Founders and managers spend hours every week reconciling inconsistent CSVs and manual Excel sheets.",
    proposedSolution:
      "Standardized data cleaning pipelines, automated Excel preparation, and clear Power BI KPI visualizations.",
    limitations:
      "Microsoft Power BI Pro / Fabric licenses and paid ERP/CRM connectors remain separately billed if required.",
    pricingApproach:
      "Scoped per dashboard or reporting requirement; monthly performance reporting included in Growth and Gold.",
    deliverables: [
      "Excel automation",
      "Data cleaning",
      "Power BI dashboards",
      "Business reports",
      "Data visualisation",
      "Sales reporting",
      "Monthly performance analysis",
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
    slug: "why-every-business-needs-a-professional-website",
    category: "Web Engineering",
    statusLabel: "Editorial Preview",
    title: "Why every business needs a professional website—beyond social media profiles",
    summary:
      "Social feeds are rented attention. A fast, structured website gives prospective clients clarity and a reliable path to enquire.",
    readTime: "Preview · 4 min read",
    keyPoints: [
      "Your website is the only channel where you control navigation, hierarchy, and conversion flow.",
      "Clean mobile responsiveness and WhatsApp/form integration reduce enquiry friction.",
      "Technical SEO foundations help customers discover your services when actively searching.",
    ],
  },
  {
    slug: "organic-vs-paid-instagram-strategy",
    category: "Digital Growth",
    statusLabel: "Editorial Preview",
    title: "Separating organic content cadence from focused Instagram advertising",
    summary:
      "How small businesses can pair consistent organic posts across Instagram, YouTube Shorts, and X with disciplined Instagram ad tests.",
    readTime: "Preview · 4 min read",
    keyPoints: [
      "Organic content builds familiarity and demonstrates expertise over time.",
      "Starting with a modest, transparent Instagram test budget (e.g., ₹300/day for 7 days) lets you observe real response before scaling.",
      "Always keep ad spend under your own Meta ad account for full ownership and billing clarity.",
    ],
  },
  {
    slug: "how-automation-reduces-repetitive-work",
    category: "AI & Automation",
    statusLabel: "Editorial Preview",
    title: "Practical enquiry automation before complex AI",
    summary:
      "Connecting website forms to Google Sheets, Supabase, and instant email alerts eliminates manual copy-pasting immediately.",
    readTime: "Preview · 5 min read",
    keyPoints: [
      "Start with deterministic, low-cost workflows before introducing paid AI APIs.",
      "Track workflow execution counts and failures so limits are never exceeded silently.",
      "Reserve AI workflows for clearly scoped FAQ or triage tasks with customer approval.",
    ],
  },
  {
    slug: "turning-business-data-into-useful-decisions",
    category: "Business Intelligence",
    statusLabel: "Editorial Preview",
    title: "Turning scattered spreadsheets into weekly operational visibility",
    summary:
      "Clean data definitions and focused Power BI views matter far more than overcrowded metric walls.",
    readTime: "Preview · 4 min read",
    keyPoints: [
      "Standardize how enquiries, sales, and expenses are logged before charting.",
      "Automate recurring Excel merges to remove manual formula errors.",
      "Review a focused weekly dashboard to spot bottlenecks early.",
    ],
  },
];
