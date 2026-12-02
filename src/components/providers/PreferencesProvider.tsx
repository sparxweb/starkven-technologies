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
import {
  getLanguageDir,
  type SupportedCurrency,
  type SupportedLanguage,
} from "@/config/locale";
import { translate, type TranslationKey } from "@/lib/i18n/dictionaries";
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
  exchangeRates: null,
  setLanguage: () => {},
  setCurrency: () => {},
  applyPreferences: () => {},
  t: (key) => translate("en", key),
  formatPrice: (amountInr) => formatCurrencyAmount(amountInr, "INR", null),
});

function setClientCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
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

  useEffect(() => {
    document.documentElement.lang = prefs.language;
    document.documentElement.dir = dir;
    setClientCookie("starkven_lang", prefs.language);
  }, [prefs.language, dir]);

  useEffect(() => {
    setClientCookie("starkven_currency", prefs.currency);
    if (prefs.currency !== "INR" && !exchangeRates?.available) {
      fetch("/api/currency/rates")
        .then((res) => (res.ok ? res.json() : null))
        .then((snapshot: ExchangeRateSnapshot | null) => {
          if (snapshot) setExchangeRates(snapshot);
        })
        .catch(() => {});
    }
  }, [prefs.currency, exchangeRates?.available]);

  const setLanguage = useCallback((language: SupportedLanguage) => {
    setPrefs((prev) => ({ ...prev, language }));
  }, []);

  const setCurrency = useCallback((currency: SupportedCurrency) => {
    setPrefs((prev) => ({ ...prev, currency }));
  }, []);

  const applyPreferences = useCallback((next: Partial<CustomerPreferencesState>) => {
    setPrefs((prev) => ({ ...prev, ...next }));
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translate(prefs.language, key),
    [prefs.language]
  );

  const formatPrice = useCallback(
    (amountInr: number) => formatCurrencyAmount(amountInr, prefs.currency, exchangeRates),
    [prefs.currency, exchangeRates]
  );

  const value = useMemo<PreferencesContextValue>(
    () => ({
      ...prefs,
      dir,
      exchangeRates,
      setLanguage,
      setCurrency,
      applyPreferences,
      t,
      formatPrice,
    }),
    [prefs, dir, exchangeRates, setLanguage, setCurrency, applyPreferences, t, formatPrice]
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
