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
  question: string;
  answer: string;
}

export const GROWTH_BENEFITS: GrowthBenefit[] = [
  {
    title: "Professional Website",
    summary:
      "Builds immediate credibility, communicates your services clearly, and gives visitors an effortless way to enquire.",
    practicalOutcome: "Replaces outdated pages with fast, mobile-ready positioning.",
  },
  {
    title: "Search Engine Foundations (SEO)",
    summary:
      "Structures headings, metadata, and service pages so customers can discover relevant business information through search engines.",
    practicalOutcome: "Clean technical discoverability without artificial ranking guarantees.",
  },
  {
    title: "Social Media Systems",
    summary:
      "Builds a consistent brand presence, communicates active offers, and helps your team understand audience engagement.",
    practicalOutcome: "Repeatable weekly publishing backed by clear creative direction.",
  },
  {
    title: "Workflow Automation",
    summary:
      "Reduces repetitive manual copy-pasting and helps organise incoming customer enquiries across forms, sheets, and calendars.",
    practicalOutcome: "Faster, more consistent acknowledgements and fewer missed follow-ups.",
  },
  {
    title: "Analytics & BI",
    summary:
      "Helps business owners understand website performance, lead sources, and operational numbers to make informed decisions.",
    practicalOutcome: "Replaces fragmented manual spreadsheets with clear weekly views.",
  },
  {
    title: "Lead Management",
    summary:
      "Organises incoming enquiries in one place so sales and service teams can track status and follow-ups cleanly.",
    practicalOutcome: "Clear accountability from initial enquiry to project kickoff.",
  },
];

export const INDUSTRIES_SERVED: IndustryCase[] = [
  {
    industry: "Real Estate",
    problem: "Cluttered property portals and slow mobile pages lose serious buyer enquiries.",
    solution: "Editorial project showcases with configuration filters and direct site-visit routing.",
  },
  {
    industry: "Education & Coaching",
    problem: "Parents and students call repeatedly for batch timings and syllabus details buried in PDFs.",
    solution: "Structured course portals with clear batch schedules and guided admission intake.",
  },
  {
    industry: "Restaurants & Hospitality",
    problem: "Unreadable image menus and over-reliance on third-party apps weaken direct brand loyalty.",
    solution: "Mobile-first digital menus, local search clarity, and direct table/event enquiries.",
  },
  {
    industry: "Consultants",
    problem: "Generic websites fail to communicate domain authority or qualify prospective clients.",
    solution: "Editorial positioning, clear service scopes, and structured discovery call intake.",
  },
  {
    industry: "Startups",
    problem: "Early teams need to ship credible product sites and internal workflows quickly without bloat.",
    solution: "Modular Next.js architecture that scales smoothly from launch site to customer portal.",
  },
  {
    industry: "E-Commerce",
    problem: "Poor product discovery, slow mobile checkout pages, and disconnected sales spreadsheets.",
    solution: "High-clarity storefronts paired with automated order and revenue reporting.",
  },
  {
    industry: "Local Businesses",
    problem: "Weak local search visibility and manual WhatsApp/phone enquiry tracking.",
    solution: "Local SEO foundations, clear service pages, and organized enquiry capture.",
  },
];

export const SEVEN_STAGE_PROCESS: ProcessStage[] = [
  {
    step: "01",
    title: "Discovery",
    description: "Understand your business model, customers, and operational bottlenecks.",
  },
  {
    step: "02",
    title: "Strategy",
    description: "Define site architecture, service positioning, and technical requirements.",
  },
  {
    step: "03",
    title: "Proposal",
    description: "Agree on clear deliverables, starting scope, timeline, and payment milestones.",
  },
  {
    step: "04",
    title: "Design",
    description: "Craft responsive 2D editorial layouts, mockups, and restrained motion.",
  },
  {
    step: "05",
    title: "Development",
    description: "Engineer with TypeScript, Next.js, and verified security/SEO foundations.",
  },
  {
    step: "06",
    title: "Launch",
    description: "Cross-device testing, indexing checks, and clean production deployment.",
  },
  {
    step: "07",
    title: "Support",
    description: "Post-launch handover, maintenance options, and ongoing portal visibility.",
  },
];

export const AGENCY_FAQS: FaqItem[] = [
  {
    question: "Are the listed package prices fixed for every business?",
    answer:
      "The prices shown (such as ₹7,999 for STARKVEN Launch Website) are starting prices for standard initial scopes. Final pricing is confirmed in a written proposal after Discovery based on your exact pages, integrations, and workflows.",
  },
  {
    question: "How do payment terms work?",
    answer:
      "One-time projects typically follow a 50% initiation milestone and 50% prior to production launch. Monthly retainers such as STARKVEN Growth are billed in advance of each monthly cycle.",
  },
  {
    question: "What are typical project timelines?",
    answer:
      "Starter websites usually take 10–14 working days after content and brand asset sign-off. Automation and BI projects typically take 5–12 working days depending on data complexity.",
  },
  {
    question: "How many revisions are included?",
    answer:
      "Each starter package includes 2 structured revision rounds. Additional scope or post-approval layout changes are scoped transparently before work begins.",
  },
  {
    question: "Is ongoing maintenance included?",
    answer:
      "Every launch includes 14 days of post-launch handover and bug-fix support. Ongoing monthly maintenance, content updates, and feature additions can be added as a separate plan.",
  },
  {
    question: "Who owns the website, code, and domain?",
    answer:
      "You own your domain, brand assets, content, and agreed project deliverables upon final milestone settlement. We recommend customer-owned hosting and database accounts.",
  },
  {
    question: "What third-party charges should we expect?",
    answer:
      "Third-party costs—such as domain registration, hosting, email workspace, Power BI licenses, paid ad spend, or AI/WhatsApp API usage—are billed directly to your accounts at actuals.",
  },
  {
    question: "Can you help with hosting and deployment setup?",
    answer:
      "Yes. We configure deployment on your chosen hosting provider, connect your domain and SSL, and hand over full access without locking you into proprietary hosting.",
  },
  {
    question: "Do you guarantee search rankings, leads, or sales?",
    answer:
      "No ethical agency can guarantee search engine rankings, viral reach, or revenue figures. We guarantee clean technical execution, honest reporting, and structured conversion paths.",
  },
  {
    question: "How do we get started and track progress?",
    answer:
      "Start by submitting a brief in the Contact section or creating an account for the upcoming Client Portal. Once a project begins, milestones, deliverables, and updates are tracked transparently.",
  },
];
