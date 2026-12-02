export interface GrowthBenefit {
  title: string;
  summary: string;
  practicalOutcome: string;
}

export interface IndustryCase {
  industry: string;
  problem: string;
  solution: string;
}

export interface ProcessStage {
  step: string;
  title: string;
  description: string;
}

export interface FaqItem {
  topic: string;
  question: string;
  answer: string;
}

export const GROWTH_BENEFITS: GrowthBenefit[] = [
  {
    title: "Stronger Digital Presence",
    summary:
      "Establish a cohesive, credible agency-grade impression across your website and social channels.",
    practicalOutcome: "Replaces fragmented links with clear positioning.",
  },
  {
    title: "Consistent Online Content",
    summary:
      "Publish 30 core posts and 10 edited reels every month across Instagram, YouTube Shorts, and X per package.",
    practicalOutcome: "Structured monthly content calendar and approval workflow.",
  },
  {
    title: "Better Customer Enquiry Management",
    summary:
      "Capture website enquiries cleanly with WhatsApp buttons, validated forms, and automated notifications.",
    practicalOutcome: "Fewer missed enquiries and faster follow-ups.",
  },
  {
    title: "Professional Business Website",
    summary:
      "Give visitors fast mobile access to your services, transparent pricing, and contact options.",
    practicalOutcome: "Works 24/7 as a clear digital storefront.",
  },
  {
    title: "More Organised Business Processes",
    summary:
      "Reduce manual copy-pasting with scope-bounded Google Sheets and email notification workflows.",
    practicalOutcome: "Saves team time on repetitive intake tasks.",
  },
  {
    title: "Better Reporting & Visibility",
    summary:
      "Review monthly activity reports, campaign summaries, and clean BI dashboards.",
    practicalOutcome: "Data-informed decisions without guaranteed-ranking claims.",
  },
];

export const INDUSTRIES_SERVED: IndustryCase[] = [
  {
    industry: "Real Estate",
    problem: "Cluttered portals and slow mobile pages lose serious buyer enquiries.",
    solution: "Editorial project showcases with unit filters and direct site-visit routing.",
  },
  {
    industry: "Education & Coaching",
    problem: "Students and parents repeatedly call for batch timings buried in PDFs.",
    solution: "Structured course portals with clear schedules and guided admission forms.",
  },
  {
    industry: "Restaurants",
    problem: "Unreadable image menus and aggregator dependency weaken direct brand loyalty.",
    solution: "Mobile-first digital menus, local SEO hygiene, and direct table enquiries.",
  },
  {
    industry: "Consultants",
    problem: "Generic websites fail to communicate expertise or qualify discovery calls.",
    solution: "Editorial positioning, clear service scopes, and structured enquiry intake.",
  },
  {
    industry: "Startups & SMBs",
    problem: "Growing teams need credible web presence and organized lead workflows fast.",
    solution: "Modular Next.js foundations that scale cleanly into a customer portal.",
  },
  {
    industry: "E-Commerce & Local Businesses",
    problem: "Weak local discoverability and scattered spreadsheet sales tracking.",
    solution: "Clean service pages, local SEO foundations, and automated BI reporting.",
  },
];

export const HOW_WE_WORK_STEPS: ProcessStage[] = [
  {
    step: "01",
    title: "Discovery",
    description: "Understand your business, audience, and operational bottlenecks.",
  },
  {
    step: "02",
    title: "Planning",
    description: "Define package scope, site architecture, content plan, and milestones.",
  },
  {
    step: "03",
    title: "Design",
    description: "Craft responsive layouts, typography hierarchy, and 2D motion.",
  },
  {
    step: "04",
    title: "Development",
    description: "Build with Next.js, TypeScript, SEO structure, and workflow automation.",
  },
  {
    step: "05",
    title: "Launch",
    description: "Cross-device testing, domain connection, and production deployment.",
  },
  {
    step: "06",
    title: "Improvement",
    description: "Monthly reporting, content iteration, and ongoing portal visibility.",
  },
];

export const AGENCY_FAQS: FaqItem[] = [
  {
    topic: "Pricing",
    question: "How are STARKVEN packages structured and priced?",
    answer:
      "We offer three clear packages—Launch (₹4,999 setup + ₹17,999/mo introductory, ₹24,999/mo regular), Growth (₹9,999 setup + ₹29,999/mo introductory, ₹39,999/mo regular), and Gold (₹19,999 setup + ₹44,999/mo introductory, ₹59,999/mo regular). One-time setup fees and monthly service fees are always displayed separately, and applicable taxes such as GST apply.",
  },
  {
    topic: "Content deliverables",
    question: "Are 30 posts and 10 reels included in every package?",
    answer:
      "Yes. All three packages include 30 core social media feed creatives and 10 edited reels per month. Cross-posting the same approved content to supported platforms (Instagram, YouTube Shorts, and X per package) does not multiply the asset count. Clients supply raw video footage; original shoots, actors, locations, and travel are not included.",
  },
  {
    topic: "Advertising costs",
    question: "Is my Instagram ad budget included in the monthly fee?",
    answer:
      "No. Paid advertising in our packages covers Instagram campaign setup and management only (not YouTube or X paid ads). Your advertising budget is paid directly by you to Meta from your own ad account. We suggest a starting test such as ₹300/day for 7 days, which is a suggested test budget rather than a universal Meta minimum.",
  },
  {
    topic: "Website domain",
    question: "Who buys and owns the website domain?",
    answer:
      "You purchase and own your domain registration directly in your registrar account. Custom domain connection is included in STARKVEN Growth and Gold; Launch includes a free deployment subdomain.",
  },
  {
    topic: "Hosting",
    question: "Are hosting charges included?",
    answer:
      "Starter deployments can use included free-tier hosting where eligible. Paid hosting upgrades are billed separately unless explicitly included in a written arrangement.",
  },
  {
    topic: "Revisions",
    question: "How do content and design revisions work?",
    answer:
      "Each monthly content batch includes two reasonable revision rounds through a structured content calendar and approval workflow. Additional revisions or out-of-scope work are quoted separately for your approval.",
  },
  {
    topic: "Delivery",
    question: "What are typical website delivery timelines?",
    answer:
      "Launch one-page websites typically deliver within 7–10 working days after content sign-off. Growth (up to 5 pages) and Gold (up to 8 pages) typically take 12–21 working days depending on scope and assets.",
  },
  {
    topic: "Automation",
    question: "What are the execution limits on included automations?",
    answer:
      "STARKVEN Growth includes 1 basic workflow (up to 300 executions/month). STARKVEN Gold includes up to 2 basic workflows (up to 1,000 combined executions/month). Paid AI APIs, WhatsApp Business API charges, and third-party automation tools are billed separately.",
  },
  {
    topic: "Payment",
    question: "How do setup and monthly payments work?",
    answer:
      "Setup fees are settled at project initiation, and monthly service fees are billed in advance of each monthly cycle. Any external paid services require customer approval.",
  },
  {
    topic: "Customer dashboard",
    question: "What will the STARKVEN Customer Dashboard provide?",
    answer:
      "In upcoming phases, verified clients will log into /portal to track projects, deliverables, website status, authorized Instagram insights, content approvals, automation usage, and monthly reports.",
  },
  {
    topic: "Getting started",
    question: "How do I start a project with STARKVEN Technologies?",
    answer:
      "Choose Launch, Growth, Gold, or a custom scope, estimate your setup and recurring budget, and submit your requirements via our Contact page. We confirm deliverables, timelines, and third-party prerequisites in writing before work begins.",
  },
  {
    topic: "AI API charges",
    question: "Are AI model APIs and WhatsApp API fees included?",
    answer:
      "No. Rule-based workflows run within your package execution cap, whereas AI-powered features (LLM classification or drafting) and WhatsApp Business API usage are billed separately at provider rates with your approval.",
  },
  {
    topic: "Website maintenance",
    question: "What does website maintenance cover?",
    answer:
      "STARKVEN Gold includes ongoing minor text/image updates, dependency/uptime checks, and form verification. Major feature additions or full redesigns are scoped separately.",
  },
  {
    topic: "Communication",
    question: "How does STARKVEN communicate during active monthly work?",
    answer:
      "Each client receives structured milestone updates, a monthly content calendar approval check-in, and written monthly activity reporting via email and scheduled review calls.",
  },
];
