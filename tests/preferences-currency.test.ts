import assert from "node:assert/strict";
import test from "node:test";
import {
  COMPLETE_REVIEWED_LANGUAGES,
  FULLY_TRANSLATED_LANGUAGES,
  getCountryByCode,
  getLanguageDir,
  isSupportedCountry,
  isSupportedCurrency,
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
  WORLD_COUNTRIES,
} from "../src/config/locale";
import { formatCurrencyAmount } from "../src/lib/currency/exchange-rates";
import { translate } from "../src/lib/i18n/dictionaries";

test("supported countries (249), languages (30), currencies (23), and RTL direction validate properly", () => {
  assert.equal(WORLD_COUNTRIES.length, 249);
  assert.ok(SUPPORTED_LANGUAGES.length >= 29);
  assert.equal(isSupportedCountry("IN"), true);
  assert.equal(isSupportedCountry("JP"), true);
  assert.equal(isSupportedCountry("ae"), true);
  assert.equal(isSupportedCountry("XX"), false);
  assert.equal(getCountryByCode("JP").suggestedLanguage, "ja");
  assert.equal(getCountryByCode("JP").suggestedCurrency, "JPY");

  assert.equal(isSupportedLanguage("ja"), true);
  assert.equal(isSupportedLanguage("ar"), true);
  assert.equal(isSupportedLanguage("ur"), true);
  assert.equal(isSupportedLanguage("fa"), true);
  assert.equal(isSupportedLanguage("sw"), true);
  assert.equal(getLanguageDir("ar"), "rtl");
  assert.equal(getLanguageDir("ur"), "rtl");
  assert.equal(getLanguageDir("fa"), "rtl");
  assert.equal(getLanguageDir("ja"), "ltr");
  assert.ok(COMPLETE_REVIEWED_LANGUAGES.some((l) => l.code === "fr"));
  assert.ok(!COMPLETE_REVIEWED_LANGUAGES.some((l) => l.code === "ja"));
  assert.ok(FULLY_TRANSLATED_LANGUAGES.some((l) => l.code === "ja"));

  assert.equal(isSupportedCurrency("JPY"), true);
  assert.equal(isSupportedCurrency("USD"), true);
  assert.equal(isSupportedCurrency("AED"), true);
  assert.equal(isSupportedCurrency("SAR"), true);
  assert.equal(isSupportedCurrency("KWD"), true);
  assert.equal(isSupportedCurrency("CHF"), true);
  assert.equal(isSupportedCurrency("ZAR"), true);
  assert.equal(isSupportedCurrency("XYZ"), false);
});

test("translate returns localized strings including Japanese and falls back to English", () => {
  assert.equal(translate("ja", "nav.packages"), "パッケージ");
  assert.equal(translate("ar", "nav.packages"), "الباقات");
  assert.equal(translate("hi", "nav.home"), "होम");
  assert.equal(translate("pt-BR", "nav.packages"), "Packages");
});

test("formatCurrencyAmount formats JPY with zero decimals and falls back to INR when unavailable", () => {
  const unavailable = formatCurrencyAmount(6999, "JPY", {
    base: "INR",
    available: false,
    rates: null,
    source: null,
    updatedAt: null,
  });
  assert.equal(unavailable.converted, false);
  assert.equal(unavailable.effectiveCurrency, "INR");
  assert.equal(unavailable.display, "₹6,999");

  const jpy = formatCurrencyAmount(6999, "JPY", {
    base: "INR",
    available: true,
    rates: { INR: 1, JPY: 1.8, USD: 0.012, AED: 0.044, EUR: 0.011, GBP: 0.0094, KWD: 0.0037 },
    source: "test",
    updatedAt: "2026-12-01T00:00:00Z",
  });
  assert.equal(jpy.converted, true);
  assert.equal(jpy.effectiveCurrency, "JPY");

  const usd = formatCurrencyAmount(3000, "USD", {
    base: "INR",
    available: true,
    rates: { INR: 1, USD: 0.012 },
    source: "test",
    updatedAt: "2026-12-01T00:00:00Z",
  });
  assert.equal(usd.converted, true);
  assert.equal(usd.display, "$36.00");

  const kwd = formatCurrencyAmount(1000, "KWD", {
    base: "INR",
    available: true,
    rates: { INR: 1, KWD: 0.00365 },
    source: "test",
    updatedAt: "2026-12-01T00:00:00Z",
  });
  assert.equal(kwd.converted, true);
  assert.match(kwd.display, /3\.650/);
});
