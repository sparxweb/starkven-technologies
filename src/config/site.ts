export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: "STARKVEN Technologies",
  shortName: "STARKVEN",
  tagline: "Building Ideas. Engineering the Future.",
  description:
    "Digital Growth & Technology Agency helping businesses build stronger digital foundations across web development, marketing, automation, and data intelligence.",
  location: "Hyderabad, India — Serving India & International Clients",
  email: "hello@starkventechnologies.com",
  socialLinks: [
    { label: "Instagram", href: "https://instagram.com", note: "Profile link configurable in Admin" },
    { label: "YouTube", href: "https://youtube.com", note: "Channel link configurable in Admin" },
    { label: "X", href: "https://x.com", note: "Profile link configurable in Admin" },
    { label: "LinkedIn", href: "https://linkedin.com", note: "Company link configurable in Admin" },
  ],
} as const;

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Packages", href: "/packages" },
  { label: "Work", href: "/work" },
  { label: "Growth", href: "/growth" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

export const AUTH_NAV_ITEMS = {
  login: { label: "Login", href: "/login" },
  signup: { label: "Create Account", href: "/signup" },
} as const;

export const FOOTER_NAVIGATION = {
  company: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Packages & Estimator", href: "/packages" },
    { label: "Work", href: "/work" },
    { label: "Growth", href: "/growth" },
    { label: "Insights", href: "/insights" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],
  services: [
    { label: "Web & Digital Presence", href: "/services/web-development" },
    { label: "Digital Marketing & Growth", href: "/services/digital-marketing" },
    { label: "AI & Business Automation", href: "/services/business-automation" },
    { label: "Data & Business Intelligence", href: "/services/data-intelligence" },
  ],
  legalAndPortal: [
    { label: "Client Login", href: "/login" },
    { label: "Create Account", href: "/signup" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms & Conditions", href: "/terms" },
  ],
} as const;
