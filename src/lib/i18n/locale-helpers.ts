import type { SupportedLanguage } from "@/config/locale";

const LOCALE_BY_LANGUAGE: Record<SupportedLanguage, string> = {
  en: "en-IN",
  "en-US": "en-US",
  "en-GB": "en-GB",
  fr: "fr-FR",
  hi: "hi-IN",
  ar: "ar-AE",
  es: "es-ES",
  de: "de-DE",
  ja: "ja-JP",
  "pt-BR": "pt-BR",
  "zh-CN": "zh-CN",
  ko: "ko-KR",
  it: "it-IT",
  nl: "nl-NL",
  ru: "ru-RU",
  tr: "tr-TR",
  id: "id-ID",
  vi: "vi-VN",
  th: "th-TH",
};

export function getLanguageLocale(lang: SupportedLanguage): string {
  return LOCALE_BY_LANGUAGE[lang] ?? "en-IN";
}
