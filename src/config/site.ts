export interface NavItem {
  label: string;
  href: string;
}

export const STARKVEN_CONTACT_EMAIL = "starkventech@gmail.com";

export const SITE_CONFIG = {
  name: "STARKVEN Technologies",
  shortName: "STARKVEN",
  tagline: "Building Ideas. Engineering the Future.",
  description:
    "Digital presence and social media growth agency helping small businesses, startups, and local brands in India build websites and consistent monthly content.",
  location: "Hyderabad, India — Serving India & International Clients",
  email: STARKVEN_CONTACT_EMAIL,
  socialLinks: [
    { label: "Instagram", href: "https://www.instagram.com/starkventech/", note: "Profile link configurable in Admin" },
    { label: "YouTube", href: "https://www.youtube.com/@STARKVEN", note: "Channel link configurable in Admin" },
    { label: "X", href: "https://x.com/starkventech", note: "Profile link configurable in Admin" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/starkven-tech-b5122a454/", note: "Company link configurable in Admin" },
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

export const AUTH_NAV_ITEMS = [
  { label: "Login", href: "/login" },
  { label: "Create Account", href: "/signup" },
] as const;

export const FOOTER_NAVIGATION = {
  company: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Packages", href: "/packages" },
    { label: "Work", href: "/work" },
    { label: "Growth", href: "/growth" },
    { label: "Insights", href: "/insights" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],
  services: [
    { label: "Business Websites", href: "/services/web-development" },
    { label: "Social Media & Reels", href: "/services/digital-marketing" },
    { label: "Instagram Advertising", href: "/packages" },
    { label: "Custom Quote", href: "/contact" },
  ],
  legalAndPortal: [
    { label: "Client Login", href: "/login" },
    { label: "Create Account", href: "/signup" },
    { label: "Contact Us", href: "/contact" },
    { label: "FAQ", href: "/faq" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms & Conditions", href: "/terms" },
  ],
} as const;
