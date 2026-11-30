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
      "Establish a cohesive, trustworthy brand impression across your website and social channels.",
    practicalOutcome: "Replaces fragmented links with clear positioning.",
  },
  {
    title: "Consistent Online Content",
    summary:
      "Maintain regular publishing across Instagram, YouTube Shorts, and X according to your package.",
    practicalOutcome: "Repeatable monthly content calendar and creative direction.",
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
      "Give visitors fast mobile access to your services, pricing clarity, and contact options.",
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
    practicalOutcome: "Data-informed decisions without guaranteed-ranking gimmicks.",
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
      "We offer three clear packages—Launch (₹4,999 setup + ₹4,999/mo), Growth (₹7,999 setup + ₹8,999/mo), and Gold (₹14,999 setup + ₹14,999/mo). One-time setup fees and monthly service fees are always displayed separately, and GST/taxes apply as applicable.",
  },
  {
    topic: "Advertising costs",
    question: "Is my Instagram ad budget included in the monthly fee?",
    answer:
      "No. Paid advertising in our packages covers Instagram campaign setup and basic management only (not YouTube or X paid ads). Your advertising budget is paid directly by you to Meta via your own ad account. We suggest an initial test budget such as ₹300/day for 7 days, though actual platform minimums vary.",
  },
  {
    topic: "Website domain",
    question: "Who buys and owns the website domain?",
    answer:
      "You purchase and own your domain registration directly in your registrar account. Domain connection and DNS configuration are included in STARKVEN Growth and Gold; Launch includes a free deployment subdomain.",
  },
  {
    topic: "Hosting",
    question: "Are hosting charges included?",
    answer:
      "Starter deployments can use included free-tier hosting where eligible. Paid hosting upgrades or dedicated hosting environments are billed separately unless explicitly included in a written agreement.",
  },
  {
    topic: "Revisions",
    question: "How do design and content revisions work?",
    answer:
      "Each website and monthly content batch includes structured revision rounds agreed during project planning. Requests outside the agreed scope are quoted transparently for your approval before work starts.",
  },
  {
    topic: "Delivery",
    question: "What are typical delivery timelines?",
    answer:
      "Launch one-page websites typically deliver within 7–10 working days after content sign-off. Growth (up to 5 pages) and Gold (up to 8 pages) typically take 12–21 working days depending on scope and assets.",
  },
  {
    topic: "Automation",
    question: "What are the limits on included business automations?",
    answer:
      "STARKVEN Growth includes 1 basic automation (up to 300 workflow executions/month). STARKVEN Gold includes up to 2 basic automations (up to 1,000 combined executions/month). Paid AI APIs, WhatsApp Business API charges, and third-party automation subscriptions are billed separately.",
  },
  {
    topic: "Monthly services",
    question: "Which platforms are covered under monthly social media?",
    answer:
      "Organic content publishing covers Instagram and YouTube Shorts in Launch, and Instagram, YouTube Shorts, and X in Growth and Gold. Paid ad management included in packages is strictly for Instagram.",
  },
  {
    topic: "Payment",
    question: "How do setup and monthly payments work?",
    answer:
      "Setup fees are settled at project kickoff/milestones, and monthly service retainers are billed in advance of each monthly cycle. Any optional third-party costs are approved by you first.",
  },
  {
    topic: "Customer dashboard",
    question: "What will the STARKVEN Customer Dashboard provide?",
    answer:
      "In upcoming phases, verified clients will log into /portal to track project milestones, deliverables, website status, authorized Instagram insights, automation usage, and monthly reports.",
  },
];
