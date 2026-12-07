import { cookies, headers } from "next/headers";
import { isSupportedLanguage, type SupportedLanguage } from "@/config/locale";
import { translate, type TranslationKey } from "@/lib/i18n/dictionaries";
import { getLanguageLocale } from "@/lib/i18n/locale-helpers";

export { getLanguageLocale };

export async function getServerLanguage(): Promise<SupportedLanguage> {
  const headerStore = await headers();
  const headerLang = headerStore.get("x-starkven-lang");
  if (isSupportedLanguage(headerLang)) {
    return headerLang;
  }

  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("starkven_lang")?.value;
  return isSupportedLanguage(cookieLang) ? cookieLang : "en";
}

export async function getServerTranslator() {
  const lang = await getServerLanguage();
  const locale = getLanguageLocale(lang);
  const t = (key: TranslationKey) => translate(lang, key);
  return { lang, locale, t };
}
