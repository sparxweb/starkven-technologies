import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import type { ReactNode } from "react";
import { SITE_CONFIG } from "@/config/site";
import {
  getLanguageDir,
  isSupportedCountry,
  isSupportedCurrency,
  isSupportedLanguage,
  type SupportedCurrency,
  type SupportedLanguage,
} from "@/config/locale";
import {
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
  getSiteUrl,
} from "@/lib/seo";
import { getInrExchangeRates } from "@/lib/currency/exchange-rates";
import { translate } from "@/lib/i18n/dictionaries";
import { getServerLanguage } from "@/lib/i18n/server";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AuthProvider, type AuthUserSummary } from "@/components/auth/AuthProvider";
import {
  PreferencesProvider,
  type CustomerPreferencesState,
} from "@/components/providers/PreferencesProvider";
import { IntroPreloader } from "@/components/layout/IntroPreloader";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { TranslationCoverageBanner } from "@/components/i18n/TranslationCoverageBanner";
import { RootChrome } from "@/components/layout/RootChrome";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import "./globals.css";

const OG_LOCALE_BY_LANG: Record<string, string> = {
  fr: "fr_FR",
  ar: "ar_AE",
  ur: "ur_PK",
  en: "en_IN",
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: SITE_CONFIG.name,
      template: `%s | ${SITE_CONFIG.name}`,
    },
    description: SITE_CONFIG.description,
    alternates: {
      canonical: getSiteUrl(),
    },
    openGraph: {
      title: SITE_CONFIG.name,
      description: SITE_CONFIG.description,
      url: getSiteUrl(),
      siteName: SITE_CONFIG.name,
      locale: OG_LOCALE_BY_LANG[lang] ?? "en_IN",
      type: "website",
    },
  };
}

const THEME_INIT_SCRIPT = `
(function() {
  try {
    document.documentElement.classList.add('light');
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
  } catch (e) {}
})();
`;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const orgJsonLd = buildOrganizationJsonLd();
  const websiteJsonLd = buildWebsiteJsonLd();
  const headerStore = await headers();
  const headerLang = headerStore.get("x-starkven-lang");
  const cookieStore = await cookies();

  const cookieLang = cookieStore.get("starkven_lang")?.value;
  const cookieCurrency = cookieStore.get("starkven_currency")?.value;
  const resolvedInitialLang: SupportedLanguage = isSupportedLanguage(headerLang)
    ? headerLang
    : isSupportedLanguage(cookieLang)
      ? cookieLang
      : "en";

  let initialPreferences: CustomerPreferencesState = {
    countryCode: "IN",
    language: resolvedInitialLang,
    currency: isSupportedCurrency(cookieCurrency) ? cookieCurrency : "INR",
    timezone: "Asia/Kolkata",
  };

  let initialUser: AuthUserSummary | null = null;
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user && isEmailVerifiedUser(user)) {
        const metaName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name.trim()
            : "";
        initialUser = {
          id: user.id,
          email: user.email ?? "",
          fullName: metaName,
        };

        const { data: profilePrefs } = await supabase
          .from("profiles")
          .select("country_code, preferred_language, preferred_currency, timezone")
          .eq("id", user.id)
          .maybeSingle();

        if (profilePrefs) {
          initialPreferences = {
            countryCode: isSupportedCountry(profilePrefs.country_code)
              ? profilePrefs.country_code.toUpperCase()
              : initialPreferences.countryCode,
            language: isSupportedLanguage(headerLang)
              ? headerLang
              : isSupportedLanguage(cookieLang)
                ? cookieLang
                : isSupportedLanguage(profilePrefs.preferred_language)
                  ? (profilePrefs.preferred_language as SupportedLanguage)
                  : initialPreferences.language,
            currency: isSupportedCurrency(cookieCurrency)
              ? cookieCurrency
              : isSupportedCurrency(profilePrefs.preferred_currency)
                ? (profilePrefs.preferred_currency as SupportedCurrency)
                : initialPreferences.currency,
            timezone:
              typeof profilePrefs.timezone === "string" && profilePrefs.timezone.trim()
                ? profilePrefs.timezone
                : initialPreferences.timezone,
          };
        }
      }
    }
  } catch {
    initialUser = null;
  }

  const initialRates =
    initialPreferences.currency !== "INR" ? await getInrExchangeRates() : null;
  const htmlDir = getLanguageDir(initialPreferences.language);

  return (
    <html
      lang={initialPreferences.language}
      dir={htmlDir}
      suppressHydrationWarning
      className="light"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-bg text-text-primary">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          {translate(initialPreferences.language, "common.skipToContent")}
        </a>
        <ThemeProvider>
          <AuthProvider initialUser={initialUser}>
            <PreferencesProvider
              initialPreferences={initialPreferences}
              initialRates={initialRates}
            >
              <RootChrome
                preloader={<IntroPreloader />}
                navbar={<Navbar />}
                banner={<TranslationCoverageBanner />}
                footer={<Footer />}
              >
                {children}
              </RootChrome>
            </PreferencesProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
