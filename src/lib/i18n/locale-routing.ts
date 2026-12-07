import {
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from "@/config/locale";

const LANGUAGE_BY_LOWER = new Map<string, SupportedLanguage>(
  SUPPORTED_LANGUAGES.map((l) => [l.code.toLowerCase(), l.code])
);

const EXCLUDED_FIRST_SEGMENTS = new Set([
  "api",
  "_next",
  "auth",
  "portal",
  "admin",
  "login",
  "signup",
  "forgot-password",
  "reset-password",
  "verify-email",
  "about",
  "services",
  "packages",
  "work",
  "growth",
  "insights",
  "contact",
  "faq",
  "privacy",
  "terms",
  "sitemap.xml",
  "robots.txt",
]);

export interface LocalePrefixResolution {
  lang: SupportedLanguage;
  strippedPath: string;
}

export function resolveLocalePrefix(
  pathname: string
): LocalePrefixResolution | null {
  if (!pathname.startsWith("/") || pathname.startsWith("//")) return null;
  const trimmed = pathname.slice(1);
  if (!trimmed) return null;

  const slashIdx = trimmed.indexOf("/");
  const firstSegment = slashIdx === -1 ? trimmed : trimmed.slice(0, slashIdx);
  const lower = firstSegment.toLowerCase();

  if (EXCLUDED_FIRST_SEGMENTS.has(lower)) {
    return null;
  }

  const canonicalLang = LANGUAGE_BY_LOWER.get(lower);
  if (!canonicalLang) {
    return null;
  }

  const rest = slashIdx === -1 ? "/" : trimmed.slice(slashIdx);
  if (rest.startsWith("/api/") || rest === "/api" || rest.startsWith("/auth/")) {
    return null;
  }

  return {
    lang: canonicalLang,
    strippedPath: rest || "/",
  };
}
