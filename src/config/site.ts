export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: "STARKVEN Technologies",
  shortName: "STARKVEN",
  tagline: "Building Ideas. Engineering the Future.",
  description:
    "We design digital experiences, build intelligent systems and create growth-focused solutions that help businesses move forward.",
  location: "Hyderabad, India — Local & International Engagements",
  email: "hello@starkventechnologies.com",
} as const;

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "/#home" },
  { id: "about", label: "About", href: "/#about" },
  { id: "services", label: "Services", href: "/#services" },
  { id: "packages", label: "Packages", href: "/#packages" },
  { id: "work", label: "Work", href: "/#work" },
  { id: "growth", label: "Growth", href: "/#growth" },
  { id: "insights", label: "Insights", href: "/#insights" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export const AUTH_NAV_ITEMS = {
  login: { label: "Login", href: "/login" },
  signup: { label: "Create Account", href: "/signup" },
  portal: { label: "Client Portal", href: "/login?portal=dashboard" },
} as const;

export const FOOTER_NAVIGATION = {
  explore: [
    { label: "Home", href: "/#home" },
    { label: "About", href: "/#about" },
    { label: "Packages", href: "/#packages" },
    { label: "Work", href: "/#work" },
    { label: "Growth & FAQs", href: "/#growth" },
    { label: "Insights", href: "/#insights" },
  ],
  divisions: [
    { label: "Web & Digital Presence", href: "/#services" },
    { label: "Digital Marketing & Growth", href: "/#services" },
    { label: "AI & Business Automation", href: "/#services" },
    { label: "Data & Business Intelligence", href: "/#services" },
  ],
  portal: [
    { label: "Login", href: "/login" },
    { label: "Create Account", href: "/signup" },
    { label: "Client Portal", href: "/login?portal=dashboard" },
    { label: "Start a Project", href: "/#contact" },
  ],
} as const;
