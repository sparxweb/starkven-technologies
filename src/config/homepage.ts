export interface ServiceDivisionDetail {
  id: string;
  number: string;
  title: string;
  description: string;
  businessProblem: string;
  proposedSolution: string;
  whyItMatters: string;
  deliverables: string[];
  visualType: "browser" | "campaign" | "workflow" | "analytics";
  ctaLabel: string;
}

export interface ConceptProject {
  slug: string;
  index: string;
  title: string;
  category: string;
  label: string;
  layout: "featured" | "asymmetric" | "device" | "pipeline" | "dashboard" | "assistant";
  concept: string;
  targetBusiness: string;
  problem: string;
  solution: string;
  features: string[];
  techApproach: string[];
  whatItProves: string;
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

export const ABOUT_CONTENT = {
  eyebrow: "About STARKVEN",
  headline: "Good ideas deserve better execution.",
  intro:
    "STARKVEN Technologies is an emerging digital growth and technology agency. We help businesses establish a credible digital presence, streamline customer acquisition, automate repetitive workflows, and turn operational data into clear decisions.",
  whyTogetherTitle: "Why Design & Engineering Belong Together",
  whyTogetherBody:
    "When visual design is separated from software engineering, businesses end up with websites that look polished in static slides but break on mobile, load slowly, or fail to connect with real operations. At STARKVEN, editorial design and systems engineering happen in the same room.",
  vision:
    "To build practical, enduring digital systems that help ambitious businesses operate with clarity and confidence.",
  mission:
    "To unite thoughtful interface design, reliable web engineering, practical AI automation, and structured business intelligence into one cohesive partner.",
  principles: [
    {
      code: "01",
      title: "Clarity Over Decoration",
      description:
        "We use typography, hierarchy, and whitespace to make your value proposition unmistakable within seconds.",
    },
    {
      code: "02",
      title: "Systems That Connect",
      description:
        "A website should not sit isolated from your business. Enquiries, follow-ups, and reporting should flow together cleanly.",
    },
    {
      code: "03",
      title: "Honest, Emerging Craft",
      description:
        "We never invent client rosters, awards, or inflated metrics. Every project is scoped around real deliverables and maintainable code.",
    },
    {
      code: "04",
      title: "Built for Growth",
      description:
        "Start with a high-performing web presence and expand cleanly into automation workflows, CRM pipelines, or BI dashboards.",
    },
  ],
  processNarrative: [
    {
      step: "01",
      title: "Discovery",
      detail: "Understand the business model, customer journey, and operational friction.",
    },
    {
      step: "02",
      title: "Architecture",
      detail: "Define information hierarchy, SEO structure, and technical scope.",
    },
    {
      step: "03",
      title: "Design",
      detail: "Craft editorial layouts, responsive mockups, and restrained 2D motion.",
    },
    {
      step: "04",
      title: "Engineering",
      detail: "Build with clean TypeScript, fast server rendering, and accessible markup.",
    },
    {
      step: "05",
      title: "Launch & Refine",
      detail: "Verify across real devices and iterate based on live usage.",
    },
  ],
} as const;

export const SERVICE_DIVISIONS: ServiceDivisionDetail[] = [
  {
    id: "web-digital-presence",
    number: "01",
    title: "Web & Digital Presence",
    description:
      "We design and engineer responsive business websites, landing pages, and industry-specific portals built for speed, clarity, and search readiness.",
    businessProblem:
      "Prospective customers judge credibility within seconds. Slow templates, cluttered navigation, and vague messaging cost businesses qualified enquiries every day.",
    proposedSolution:
      "Custom Next.js web architecture with editorial typography, mobile-first layouts, clean technical SEO, and structured conversion paths.",
    whyItMatters:
      "A well-engineered website acts as your most reliable 24/7 representative across desktop and mobile.",
    deliverables: [
      "Business websites",
      "Landing pages",
      "Portfolio websites",
      "Real estate websites",
      "Coaching & education websites",
      "Restaurant websites",
      "Responsive redesign",
      "Technical SEO foundations",
    ],
    visualType: "browser",
    ctaLabel: "Discuss Web & Digital Presence",
  },
  {
    id: "digital-marketing-growth",
    number: "02",
    title: "Digital Marketing & Growth",
    description:
      "Structured content systems, creative direction, local search foundations, and campaign landing pages designed to build consistent visibility.",
    businessProblem:
      "Many businesses post inconsistently without a content calendar, clear visual identity, or dedicated landing pages to capture interest.",
    proposedSolution:
      "Coordinated content planning, branded creative graphics, local SEO hygiene, and transparent digital performance reporting.",
    whyItMatters:
      "Consistent, well-structured communication compounds brand familiarity across local and digital channels without relying on empty ranking promises.",
    deliverables: [
      "Social media content",
      "Creative graphics",
      "Reels & content planning",
      "Content calendars",
      "Basic SEO",
      "Local SEO",
      "Campaign landing pages",
      "Performance reports",
    ],
    visualType: "campaign",
    ctaLabel: "Discuss Digital Marketing",
  },
  {
    id: "ai-business-automation",
    number: "03",
    title: "AI & Business Automation",
    description:
      "Practical workflow automation and grounded FAQ assistants that capture leads, schedule appointments, and eliminate repetitive manual data entry.",
    businessProblem:
      "Small and mid-sized teams lose hours copying enquiries between forms, spreadsheets, and calendars—and miss after-hours customer questions.",
    proposedSolution:
      "Connected 2D workflow pipelines that validate incoming enquiries, answer routine FAQs from verified business docs, trigger notifications, and update records automatically.",
    whyItMatters:
      "Faster, consistent responses improve customer experience while freeing your team to focus on high-value client work.",
    deliverables: [
      "Customer enquiry automation",
      "FAQ assistants",
      "Lead capture workflows",
      "Appointment workflows",
      "Notifications",
      "Spreadsheet automation",
      "Document workflows",
      "Business process automation",
    ],
    visualType: "workflow",
    ctaLabel: "Discuss AI & Automation",
  },
  {
    id: "data-business-intelligence",
    number: "04",
    title: "Data & Business Intelligence",
    description:
      "Data cleaning, Excel automation, and interactive Power BI dashboards that transform scattered spreadsheets into decision-ready operational clarity.",
    businessProblem:
      "Leadership teams spend hours reconciling inconsistent CSVs and manual Excel sheets every week without a unified view of revenue or pipeline health.",
    proposedSolution:
      "Standardized data models, automated spreadsheet preparation, and executive Power BI dashboards tailored to your core KPIs.",
    whyItMatters:
      "Clean, timely reporting lets founders and managers spot bottlenecks early and make grounded operational decisions.",
    deliverables: [
      "Excel automation",
      "Data cleaning",
      "Power BI dashboards",
      "Business reporting",
      "KPI monitoring",
      "Data visualisation",
      "Business insights",
    ],
    visualType: "analytics",
    ctaLabel: "Discuss Data & BI",
  },
];

export const CONCEPT_PROJECTS: ConceptProject[] = [
  {
    slug: "real-estate-growth-website",
    index: "01",
    title: "Real Estate Growth Website",
    category: "Web & Lead Architecture",
    label: "Concept Demonstration",
    layout: "featured",
    concept:
      "Editorial property showcase and neighbourhood discovery platform built for residential and commercial developers.",
    targetBusiness: "Real Estate Agencies & Property Developers",
    problem:
      "Property buyers struggle with slow, ad-cluttered listing portals that hide floor plans and delay site-visit scheduling.",
    solution:
      "A clean, fast-loading showcase featuring configuration filters, locality context, and direct site-visit enquiry routing.",
    features: [
      "Configuration & budget filtering",
      "Neighbourhood & connectivity highlights",
      "Structured brochure & site-visit intake",
    ],
    techApproach: ["Next.js App Router", "TypeScript", "Tailwind CSS", "Technical SEO"],
    whatItProves:
      "Demonstrates how STARKVEN structures high-trust property storytelling alongside frictionless mobile lead capture.",
  },
  {
    slug: "education-admission-website",
    index: "02",
    title: "Education Admission Website",
    category: "Web & Enrollment Flow",
    label: "Concept Demonstration",
    layout: "asymmetric",
    concept:
      "Program discovery and admission intake portal for coaching institutes and training centres.",
    targetBusiness: "Coaching Centres & Educational Institutions",
    problem:
      "Students and parents repeatedly call for basic batch timings, syllabus outlines, and admission steps buried in static PDFs.",
    solution:
      "An accessible academic portal presenting clear course comparisons, batch schedules, and guided counselling requests.",
    features: [
      "Course & batch schedule matrix",
      "Guided admission enquiry form",
      "Mobile-first readability for parents",
    ],
    techApproach: ["Next.js", "Semantic HTML", "Accessible Forms", "Schema Markup"],
    whatItProves:
      "Demonstrates information architecture that reduces repetitive admission queries and clarifies academic offerings.",
  },
  {
    slug: "restaurant-digital-presence",
    index: "03",
    title: "Restaurant Digital Presence",
    category: "Hospitality & Local SEO",
    label: "Concept Demonstration",
    layout: "device",
    concept:
      "Mobile-first restaurant brand site pairing scannable digital menus with direct table and catering enquiries.",
    targetBusiness: "Restaurants, Cafes & Hospitality Brands",
    problem:
      "Many restaurants depend solely on third-party aggregator listings or zoomed-in PDF menus that frustrate mobile diners.",
    solution:
      "A lightweight editorial website with categorized digital menus, hours, location clarity, and direct reservation intake.",
    features: [
      "Fast, readable mobile menu sections",
      "Table & private event enquiry flow",
      "Local search metadata foundations",
    ],
    techApproach: ["Responsive UI", "Next.js Image", "Local SEO", "GSAP Reveals"],
    whatItProves:
      "Demonstrates brand-consistent hospitality design that encourages direct guest engagement.",
  },
  {
    slug: "lead-management-system",
    index: "04",
    title: "Lead Management System",
    category: "Workflow & Operations",
    label: "Concept Demonstration",
    layout: "pipeline",
    concept:
      "Centralized enquiry intake and stage-tracking workspace built for small sales and service teams.",
    targetBusiness: "Consultants, Agencies & Service SMBs",
    problem:
      "Enquiries arriving across web forms, WhatsApp, and email get lost or forgotten without a single source of truth.",
    solution:
      "A structured pipeline tracking enquiries from initial receipt through proposal, approval, and active delivery.",
    features: [
      "Stage-based enquiry tracking",
      "Validated server-side intake",
      "Role-scoped customer & team access",
    ],
    techApproach: ["PostgreSQL", "Row Level Security", "Server Actions", "TypeScript"],
    whatItProves:
      "Demonstrates STARKVEN's ability to connect public marketing sites to secure, database-backed operational workflows.",
  },
  {
    slug: "business-intelligence-dashboard",
    index: "05",
    title: "Business Intelligence Dashboard",
    category: "Data & Analytics",
    label: "Concept Demonstration",
    layout: "dashboard",
    concept:
      "Executive KPI and revenue reporting workspace replacing manual weekly spreadsheet consolidation.",
    targetBusiness: "Growing SMBs, Retail & Multi-Branch Teams",
    problem:
      "Managers spend hours merging inconsistent Excel exports every week and still lack clear visibility into margins and trends.",
    solution:
      "Automated data cleaning paired with an interactive Power BI dashboard surfacing revenue, pipeline, and category performance.",
    features: [
      "Automated data cleaning pipeline",
      "Revenue & category breakdown views",
      "Weekly KPI variance tracking",
    ],
    techApproach: ["Power BI", "Data Modelling", "Excel Automation", "ETL Workflows"],
    whatItProves:
      "Demonstrates practical data engineering and clear executive visualization using clearly labelled demonstration data.",
  },
  {
    slug: "ai-customer-support-assistant",
    index: "06",
    title: "AI Customer Support Assistant",
    category: "AI & Automation",
    label: "Concept Demonstration",
    layout: "assistant",
    concept:
      "Grounded conversational assistant that answers routine service FAQs and captures structured enquiries 24/7.",
    targetBusiness: "High-Enquiry Service Businesses & Startups",
    problem:
      "Small teams cannot answer repetitive timing, pricing, and process questions instantly outside business hours.",
    solution:
      "A scoped assistant grounded in verified business documentation that resolves common questions and routes complex requests to staff.",
    features: [
      "Grounded FAQ responses from verified docs",
      "Structured contact & requirement capture",
      "Clean escalation summary for human teams",
    ],
    techApproach: ["LLM Workflows", "Structured Output", "Webhook Routing", "Validation"],
    whatItProves:
      "Demonstrates responsible, practical AI integration focused on real customer service utility.",
  },
];

export const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    slug: "why-every-business-needs-a-professional-website",
    category: "Web Engineering",
    statusLabel: "Editorial Preview",
    title: "Why every business needs a professional website—even in an era of social feeds",
    summary:
      "Social profiles are rented attention. A structured, fast website gives prospective clients clarity, credibility, and a reliable path to enquire.",
    readTime: "Preview · 4 min read",
    keyPoints: [
      "Your website is the only digital channel where you control structure, messaging, and conversion flow completely.",
      "Clear service explanations and fast mobile performance reduce friction for serious buyers.",
      "Technical SEO foundations make your business discoverable when customers actively search for solutions.",
    ],
  },
  {
    slug: "how-automation-reduces-repetitive-business-work",
    category: "AI & Automation",
    statusLabel: "Editorial Preview",
    title: "How practical automation reduces repetitive business work without overcomplicating operations",
    summary:
      "Before adopting complex AI, most growing teams benefit immediately from automating enquiry routing, confirmations, and spreadsheet updates.",
    readTime: "Preview · 5 min read",
    keyPoints: [
      "Identify manual copy-paste handoffs between website forms, messaging apps, and spreadsheets.",
      "Use structured validation and notifications so every enquiry receives a timely acknowledgement.",
      "Keep human oversight in the loop for pricing, proposals, and nuanced client conversations.",
    ],
  },
  {
    slug: "turning-business-data-into-useful-decisions",
    category: "Business Intelligence",
    statusLabel: "Editorial Preview",
    title: "Turning scattered business data into useful weekly decisions",
    summary:
      "Clean data definitions and simple, consistent dashboards matter far more than complex charts nobody checks.",
    readTime: "Preview · 4 min read",
    keyPoints: [
      "Standardize how leads, sales, and expenses are recorded before building visualizations.",
      "Automate recurring Excel merges to eliminate manual formula errors.",
      "Design executive views around a focused set of actionable operational metrics.",
    ],
  },
  {
    slug: "digital-growth-for-local-businesses",
    category: "Digital Growth",
    statusLabel: "Editorial Preview",
    title: "Digital growth foundations for local businesses in competitive cities",
    summary:
      "How real estate agencies, coaching centres, and restaurants can pair local search clarity with consistent content systems.",
    readTime: "Preview · 4 min read",
    keyPoints: [
      "Align website service pages with the exact neighbourhoods and services customers search for.",
      "Maintain a realistic weekly content calendar rather than sporadic bursts.",
      "Connect campaign links to dedicated, fast-loading landing pages.",
    ],
  },
  {
    slug: "what-makes-a-good-landing-page",
    category: "Technology Strategy",
    statusLabel: "Editorial Preview",
    title: "What makes a good landing page convert without manipulative gimmicks",
    summary:
      "Strong hierarchy, honest proof of capability, clear scope, and an effortless enquiry path outperform artificial urgency.",
    readTime: "Preview · 3 min read",
    keyPoints: [
      "Answer what you do, who it is for, and what problem it solves above the fold.",
      "Replace vague buzzwords with concrete deliverables and realistic demonstrations.",
      "Make the next step—booking a call or sending a brief—obvious and friction-free.",
    ],
  },
];
