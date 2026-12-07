"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  getLanguageDir,
  isSupportedCurrency,
  isSupportedLanguage,
  type SupportedCurrency,
  type SupportedLanguage,
} from "@/config/locale";
import { translate, type TranslationKey } from "@/lib/i18n/dictionaries";
import { getLanguageLocale } from "@/lib/i18n/locale-helpers";
import { resolveLocalePrefix } from "@/lib/i18n/locale-routing";
import {
  formatCurrencyAmount,
  type ExchangeRateSnapshot,
} from "@/lib/currency/exchange-rates";

export interface CustomerPreferencesState {
  countryCode: string;
  language: SupportedLanguage;
  currency: SupportedCurrency;
  timezone: string;
}

interface PreferencesContextValue extends CustomerPreferencesState {
  dir: "ltr" | "rtl";
  locale: string;
  exchangeRates: ExchangeRateSnapshot | null;
  setLanguage: (lang: SupportedLanguage) => void;
  setCurrency: (curr: SupportedCurrency) => void;
  applyPreferences: (next: Partial<CustomerPreferencesState>) => void;
  t: (key: TranslationKey) => string;
  formatPrice: (amountInr: number) => {
    display: string;
    converted: boolean;
    effectiveCurrency: SupportedCurrency;
    rateUsed: number | null;
  };
}

const PreferencesContext = createContext<PreferencesContextValue>({
  countryCode: "IN",
  language: "en",
  currency: "INR",
  timezone: "Asia/Kolkata",
  dir: "ltr",
  locale: "en-IN",
  exchangeRates: null,
  setLanguage: () => {},
  setCurrency: () => {},
  applyPreferences: () => {},
  t: (key) => translate("en", key),
  formatPrice: (amountInr) => formatCurrencyAmount(amountInr, "INR", null, "en-IN"),
});

function setClientCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
}

function setClientStorage(name: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(name, value);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function PreferencesProvider({
  initialPreferences,
  initialRates,
  children,
}: {
  initialPreferences: CustomerPreferencesState;
  initialRates: ExchangeRateSnapshot | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const initialKey = `${initialPreferences.countryCode}|${initialPreferences.language}|${initialPreferences.currency}|${initialPreferences.timezone}`;
  const [prevInitialKey, setPrevInitialKey] = useState(initialKey);
  const [prefs, setPrefs] = useState<CustomerPreferencesState>(initialPreferences);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRateSnapshot | null>(
    initialRates
  );

  if (prevInitialKey !== initialKey) {
    setPrevInitialKey(initialKey);
    setPrefs(initialPreferences);
  }

  const dir = getLanguageDir(prefs.language);
  const locale = getLanguageLocale(prefs.language);

  useEffect(() => {
    document.documentElement.lang = prefs.language;
    document.documentElement.dir = dir;
    setClientCookie("starkven_lang", prefs.language);
    setClientStorage("starkven_lang", prefs.language);
  }, [prefs.language, dir]);

  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    let active = true;
    const hasCookieLang = document.cookie.includes("starkven_lang=");
    const storedLang = !hasCookieLang ? window.localStorage.getItem("starkven_lang") : null;
    const nextLang =
      storedLang && isSupportedLanguage(storedLang) && storedLang !== prefs.language
        ? storedLang
        : null;

    const hasCookieCurr = document.cookie.includes("starkven_currency=");
    const storedCurr = !hasCookieCurr
      ? window.localStorage.getItem("starkven_currency")
      : null;
    const nextCurr =
      storedCurr && isSupportedCurrency(storedCurr) && storedCurr !== prefs.currency
        ? storedCurr
        : null;

    if (!nextLang && !nextCurr) return;

    if (nextLang) {
      setClientCookie("starkven_lang", nextLang);
    }
    if (nextCurr) {
      setClientCookie("starkven_currency", nextCurr);
    }

    void Promise.resolve().then(() => {
      if (!active) return;
      setPrefs((prev) => ({
        ...prev,
        language: nextLang ?? prev.language,
        currency: nextCurr ?? prev.currency,
      }));
      router.refresh();
    });

    return () => {
      active = false;
    };
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setClientCookie("starkven_currency", prefs.currency);
    setClientStorage("starkven_currency", prefs.currency);
    if (prefs.currency !== "INR" && !exchangeRates?.available) {
      fetch("/api/currency/rates")
        .then((res) => (res.ok ? res.json() : null))
        .then((snapshot: ExchangeRateSnapshot | null) => {
          if (snapshot) setExchangeRates(snapshot);
        })
        .catch(() => {});
    }
  }, [prefs.currency, exchangeRates?.available]);

  const setLanguage = useCallback(
    (language: SupportedLanguage) => {
      setClientCookie("starkven_lang", language);
      setClientStorage("starkven_lang", language);
      if (typeof document !== "undefined") {
        document.documentElement.lang = language;
        document.documentElement.dir = getLanguageDir(language);
      }
      setPrefs((prev) => ({ ...prev, language }));
      if (typeof window !== "undefined") {
        const prefixMatch = resolveLocalePrefix(window.location.pathname);
        if (prefixMatch) {
          const suffix = prefixMatch.strippedPath === "/" ? "" : prefixMatch.strippedPath;
          const nextUrl =
            language === "en" ? prefixMatch.strippedPath : `/${language}${suffix}`;
          router.push(`${nextUrl}${window.location.search}`);
          return;
        }
      }
      router.refresh();
    },
    [router]
  );

  const setCurrency = useCallback(
    (currency: SupportedCurrency) => {
      setClientCookie("starkven_currency", currency);
      setClientStorage("starkven_currency", currency);
      setPrefs((prev) => ({ ...prev, currency }));
      router.refresh();
    },
    [router]
  );

  const applyPreferences = useCallback(
    (next: Partial<CustomerPreferencesState>) => {
      if (next.language) {
        setClientCookie("starkven_lang", next.language);
        setClientStorage("starkven_lang", next.language);
      }
      if (next.currency) {
        setClientCookie("starkven_currency", next.currency);
        setClientStorage("starkven_currency", next.currency);
      }
      setPrefs((prev) => ({ ...prev, ...next }));
      router.refresh();
    },
    [router]
  );

  const t = useCallback(
    (key: TranslationKey) => translate(prefs.language, key),
    [prefs.language]
  );

  const formatPrice = useCallback(
    (amountInr: number) =>
      formatCurrencyAmount(
        amountInr,
        prefs.currency,
        exchangeRates,
        prefs.language === "en" ? undefined : locale
      ),
    [prefs.currency, prefs.language, exchangeRates, locale]
  );

  const value = useMemo<PreferencesContextValue>(
    () => ({
      ...prefs,
      dir,
      locale,
      exchangeRates,
      setLanguage,
      setCurrency,
      applyPreferences,
      t,
      formatPrice,
    }),
    [prefs, dir, locale, exchangeRates, setLanguage, setCurrency, applyPreferences, t, formatPrice]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
