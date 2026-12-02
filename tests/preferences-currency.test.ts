import assert from "node:assert/strict";
import test from "node:test";
import {
  FULLY_TRANSLATED_LANGUAGES,
  getCountryByCode,
  getLanguageDir,
  isSupportedCountry,
  isSupportedCurrency,
  isSupportedLanguage,
  WORLD_COUNTRIES,
} from "../src/config/locale";
import { formatCurrencyAmount } from "../src/lib/currency/exchange-rates";
import { translate } from "../src/lib/i18n/dictionaries";

test("supported countries (249), languages (ja), currencies (JPY), and RTL direction validate properly", () => {
  assert.equal(WORLD_COUNTRIES.length, 249);
  assert.equal(isSupportedCountry("IN"), true);
  assert.equal(isSupportedCountry("JP"), true);
  assert.equal(isSupportedCountry("ae"), true);
  assert.equal(isSupportedCountry("XX"), false);
  assert.equal(getCountryByCode("JP").suggestedLanguage, "ja");
  assert.equal(getCountryByCode("JP").suggestedCurrency, "JPY");

  assert.equal(isSupportedLanguage("ja"), true);
  assert.equal(isSupportedLanguage("ar"), true);
  assert.equal(getLanguageDir("ar"), "rtl");
  assert.equal(getLanguageDir("ja"), "ltr");
  assert.ok(FULLY_TRANSLATED_LANGUAGES.some((l) => l.code === "ja"));

  assert.equal(isSupportedCurrency("JPY"), true);
  assert.equal(isSupportedCurrency("USD"), true);
  assert.equal(isSupportedCurrency("XYZ"), false);
});

test("translate returns localized strings including Japanese and falls back to English", () => {
  assert.equal(translate("ja", "nav.packages"), "パッケージ");
  assert.equal(translate("ar", "nav.packages"), "الباقات");
  assert.equal(translate("hi", "nav.home"), "होम");
  assert.equal(translate("pt-BR", "nav.packages"), "Packages");
});

test("formatCurrencyAmount formats JPY with zero decimals and falls back to INR when unavailable", () => {
  const unavailable = formatCurrencyAmount(17999, "JPY", {
    base: "INR",
    available: false,
    rates: null,
    source: null,
    updatedAt: null,
  });
  assert.equal(unavailable.converted, false);
  assert.equal(unavailable.effectiveCurrency, "INR");
  assert.equal(unavailable.display, "₹17,999");

  const jpy = formatCurrencyAmount(17999, "JPY", {
    base: "INR",
    available: true,
    rates: { INR: 1, JPY: 1.8 },
    source: "test",
    updatedAt: "2026-12-01T00:00:00Z",
  });
  assert.equal(jpy.converted, true);
  assert.equal(jpy.effectiveCurrency, "JPY");
  assert.ok(!jpy.display.includes("."));
});
