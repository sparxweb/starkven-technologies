"use client";

import { Languages } from "lucide-react";
import { getLanguageOption } from "@/config/locale";
import { usePreferences } from "@/components/providers/PreferencesProvider";

export function TranslationCoverageBanner() {
  const { language, setLanguage, t } = usePreferences();
  const option = getLanguageOption(language);

  if (option.translationStatus === "complete_reviewed") {
    return null;
  }

  const noticeText =
    option.translationStatus === "partial"
      ? t("i18n.partialNotice")
      : t("i18n.unavailableNotice").replace("{lang}", `${option.label} (${option.nativeLabel})`);

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-[#C4B5FD]/60 bg-[#F4F0FF] px-4 py-2 text-xs text-[#111018]"
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Languages className="h-3.5 w-3.5 shrink-0 text-[#6D28D9]" aria-hidden="true" />
          <span>{noticeText}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage("en")}
            className="rounded-full border border-[#D1CCE6] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#111018] hover:border-[#6D28D9] cursor-pointer"
          >
            {t("i18n.viewInEnglish")}
          </button>
          <button
            type="button"
            onClick={() => setLanguage("fr")}
            className="rounded-full border border-[#6D28D9] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9] hover:bg-[#6D28D9] hover:text-white cursor-pointer"
          >
            {t("i18n.viewInFrench")}
          </button>
        </div>
      </div>
    </div>
  );
}
