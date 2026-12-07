import type { SupportedLanguage } from "@/config/locale";

const LOCALE_BY_LANGUAGE: Record<SupportedLanguage, string> = {
  en: "en-IN",
  "en-US": "en-US",
  "en-GB": "en-GB",
  fr: "fr-FR",
  ar: "ar-AE",
  es: "es-ES",
  de: "de-DE",
  ja: "ja-JP",
  pt: "pt-PT",
  "pt-BR": "pt-BR",
  it: "it-IT",
  nl: "nl-NL",
  hi: "hi-IN",
  ur: "ur-PK",
  bn: "bn-BD",
  ta: "ta-IN",
  te: "te-IN",
  "zh-CN": "zh-CN",
  "zh-TW": "zh-TW",
  ko: "ko-KR",
  ru: "ru-RU",
  tr: "tr-TR",
  id: "id-ID",
  ms: "ms-MY",
  th: "th-TH",
  vi: "vi-VN",
  pl: "pl-PL",
  uk: "uk-UA",
  fa: "fa-IR",
  sw: "sw-KE",
};

export function getLanguageLocale(lang: SupportedLanguage): string {
  return LOCALE_BY_LANGUAGE[lang] ?? "en-IN";
}
