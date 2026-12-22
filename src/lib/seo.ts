import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { isSupportedLanguage, type SupportedLanguage } from "@/config/locale";
import { getLanguageLocale } from "@/lib/i18n/locale-helpers";

export const INDEXABLE_LOCALES: readonly SupportedLanguage[] = [
  "en",
  "fr",
  "ar",
  "ur",
];

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return "https://starkventechnologies.com";
}

export function buildLocalizedAlternates(path: string, lang: SupportedLanguage = "en") {
  const baseUrl = getSiteUrl();
  const cleanPath = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const canonical =
    lang === "en" ? `${baseUrl}${cleanPath}` : `${baseUrl}/${lang}${cleanPath}`;

  const languages: Record<string, string> = {
    "x-default": `${baseUrl}${cleanPath || "/"}`,
  };
  for (const loc of INDEXABLE_LOCALES) {
    languages[loc] = loc === "en" ? `${baseUrl}${cleanPath || "/"}` : `${baseUrl}/${loc}${cleanPath}`;
  }

  return { canonical, languages };
}

export function buildPageMetadata({
  title,
  description,
  path = "/",
  lang = "en",
  noIndex = false,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path?: string;
  lang?: SupportedLanguage;
  noIndex?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const resolvedLang: SupportedLanguage = isSupportedLanguage(lang) ? lang : "en";
  const alternates = buildLocalizedAlternates(path, resolvedLang);
  const ogLocale = getLanguageLocale(resolvedLang).replace("-", "_");
  const fullSocialTitle =
    absoluteTitle || title === SITE_CONFIG.name ? title : `${title} | ${SITE_CONFIG.name}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: noIndex ? { canonical: alternates.canonical } : alternates,
    openGraph: {
      title: fullSocialTitle,
      description,
      url: alternates.canonical,
      siteName: SITE_CONFIG.name,
      locale: ogLocale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullSocialTitle,
      description,
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export function buildOrganizationJsonLd() {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url,
    logo: `${url}/brand/starkven-logo.webp`,
    description: SITE_CONFIG.description,
    email: SITE_CONFIG.email,
    areaServed: ["Hyderabad, India", "India", "International"],
  };
}

export function buildWebsiteJsonLd() {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url,
    description: SITE_CONFIG.description,
  };
}
