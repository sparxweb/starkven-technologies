"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Globe, Loader2, Search } from "lucide-react";
import {
  COMMON_TIMEZONES,
  getCountryByCode,
  SUPPORTED_CURRENCIES,
  SUPPORTED_LANGUAGES,
  WORLD_COUNTRIES,
  type SupportedCurrency,
  type SupportedLanguage,
} from "@/config/locale";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Button } from "@/components/ui/Button";

interface RegionalPreferencesFormProps {
  initialCountryCode: string;
  initialLanguage: SupportedLanguage;
  initialCurrency: SupportedCurrency;
  initialTimezone: string;
}

export function RegionalPreferencesForm({
  initialCountryCode,
  initialLanguage,
  initialCurrency,
  initialTimezone,
}: RegionalPreferencesFormProps) {
  const router = useRouter();
  const { applyPreferences, t } = usePreferences();

  const [countryCode, setCountryCode] = useState(initialCountryCode || "IN");
  const [countrySearch, setCountrySearch] = useState("");
  const [language, setLanguage] = useState<SupportedLanguage>(initialLanguage || "en");
  const [languageSearch, setLanguageSearch] = useState("");
  const [currency, setCurrency] = useState<SupportedCurrency>(initialCurrency || "INR");
  const [timezone, setTimezone] = useState(initialTimezone || "Asia/Kolkata");
  const [timezoneSearch, setTimezoneSearch] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const selectedCountry = useMemo(() => getCountryByCode(countryCode), [countryCode]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return WORLD_COUNTRIES;
    const matches = WORLD_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
    if (matches.some((c) => c.code === selectedCountry.code)) {
      return matches;
    }
    return [selectedCountry, ...matches];
  }, [countrySearch, selectedCountry]);

  const filteredLanguages = useMemo(() => {
    const q = languageSearch.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [languageSearch]);

  const filteredTimezones = useMemo(() => {
    const base = COMMON_TIMEZONES.includes(timezone)
      ? COMMON_TIMEZONES
      : [timezone, ...COMMON_TIMEZONES];
    const q = timezoneSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter((tz) => tz.toLowerCase().includes(q));
  }, [timezone, timezoneSearch]);

  function handleCountryChange(nextCode: string) {
    setCountryCode(nextCode);
    setSaved(false);
  }

  function applySuggestedDefaults() {
    setLanguage(selectedCountry.suggestedLanguage);
    setCurrency(selectedCountry.suggestedCurrency);
    setTimezone(selectedCountry.suggestedTimezone);
    setSaved(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);

    try {
      const response = await fetch("/api/portal/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countryCode,
          preferredLanguage: language,
          preferredCurrency: currency,
          timezone,
        }),
      });

      const payload = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !payload.ok) {
        setError(payload.message ?? t("profile.regionalSaveError"));
        return;
      }

      applyPreferences({
        countryCode,
        language,
        currency,
        timezone,
      });
      setSaved(true);
      router.refresh();
    } catch {
      setError(t("profile.regionalNetworkError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {saved ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{t("profile.regionalSaved")}</span>
        </div>
      ) : null}

      {/* 1. Country / Region (Searchable ISO 3166-1) */}
      <div className="space-y-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="regional-country"
            className="text-sm font-medium text-[#111018]"
          >
            {t("profile.countryLabel")}
          </label>
          <span className="font-mono text-[11px] font-semibold text-[#6D28D9]">
            {selectedCountry.flag} {selectedCountry.code}
          </span>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-2.5 start-3 h-4 w-4 text-[#717082]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={countrySearch}
            onChange={(e) => setCountrySearch(e.target.value)}
            placeholder={t("profile.searchCountryPlaceholder")}
            aria-label={t("profile.searchCountryAria")}
            className="w-full rounded-lg border border-[#D1CCE6] bg-white py-2 pe-3 ps-9 text-xs text-[#111018] placeholder:text-[#717082] focus:border-[#6D28D9] focus:outline-none"
          />
        </div>

        <select
          id="regional-country"
          name="country_code"
          value={countryCode}
          onChange={(e) => handleCountryChange(e.target.value)}
          className="w-full rounded-lg border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
        >
          {filteredCountries.length > 0 ? (
            filteredCountries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.flag} {country.name} ({country.code})
              </option>
            ))
          ) : (
            <option value={countryCode}>
              {selectedCountry.flag} {selectedCountry.name} ({selectedCountry.code})
            </option>
          )}
        </select>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#4A4958]">
          <span>
            {t("profile.suggestedFor")} {selectedCountry.name} ({selectedCountry.code}):{" "}
            {selectedCountry.suggestedLanguage.toUpperCase()} ·{" "}
            {selectedCountry.suggestedCurrency} · {selectedCountry.suggestedTimezone}
          </span>
          <button
            type="button"
            onClick={applySuggestedDefaults}
            className="font-semibold text-[#6D28D9] hover:underline cursor-pointer"
          >
            {t("profile.applySuggested")}
          </button>
        </div>
      </div>

      {/* 2. Website Language & 3. Preferred Currency */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="regional-language"
            className="block text-sm font-medium text-[#111018]"
          >
            {t("profile.languageLabel")}
          </label>
          <input
            type="search"
            value={languageSearch}
            onChange={(e) => setLanguageSearch(e.target.value)}
            placeholder={t("profile.searchLanguagePlaceholder")}
            aria-label={t("profile.searchLanguageAria")}
            className="w-full rounded-lg border border-[#D1CCE6] bg-white px-3 py-1.5 text-xs text-[#111018] placeholder:text-[#717082] focus:border-[#6D28D9] focus:outline-none"
          />
          <select
            id="regional-language"
            name="preferred_language"
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value as SupportedLanguage);
              setSaved(false);
            }}
            className="w-full rounded-lg border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          >
            {(filteredLanguages.length > 0 ? filteredLanguages : SUPPORTED_LANGUAGES).map(
              (lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label} — {lang.nativeLabel} ({lang.code})
                  {lang.dir === "rtl" ? " [RTL]" : ""}
                  {lang.translationStatus === "unavailable"
                    ? ` — ${t("profile.englishFallbackPending")}`
                    : lang.translationStatus === "partial"
                      ? " (Partial)"
                      : ""}
                </option>
              )
            )}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="regional-currency"
            className="block text-sm font-medium text-[#111018]"
          >
            {t("profile.currencyLabel")}
          </label>
          <select
            id="regional-currency"
            name="preferred_currency"
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value as SupportedCurrency);
              setSaved(false);
            }}
            className="w-full rounded-lg border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          >
            {SUPPORTED_CURRENCIES.map((curr) => (
              <option key={curr.code} value={curr.code}>
                {curr.code} — {curr.name} ({curr.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Timezone (Optional, Searchable) */}
      <div className="space-y-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="regional-timezone"
            className="text-sm font-medium text-[#111018]"
          >
            {t("profile.timezoneLabel")}
          </label>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#4A4958]">
            <Globe className="h-3.5 w-3.5 text-[#6D28D9]" aria-hidden="true" />
            <span>{timezone}</span>
          </span>
        </div>

        <input
          type="search"
          value={timezoneSearch}
          onChange={(e) => setTimezoneSearch(e.target.value)}
          placeholder={t("profile.filterTimezonesPlaceholder")}
          aria-label={t("profile.filterTimezonesAria")}
          className="w-full rounded-lg border border-[#D1CCE6] bg-white px-3 py-2 text-xs text-[#111018] placeholder:text-[#717082] focus:border-[#6D28D9] focus:outline-none"
        />

        <select
          id="regional-timezone"
          name="timezone"
          value={timezone}
          onChange={(e) => {
            setTimezone(e.target.value);
            setSaved(false);
          }}
          className="w-full rounded-lg border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
        >
          {filteredTimezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" size="md" disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{t("profile.savingRegional")}</span>
          </>
        ) : (
          <span>{t("profile.saveRegional")}</span>
        )}
      </Button>
    </form>
  );
}
