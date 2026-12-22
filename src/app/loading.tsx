import { getServerTranslator } from "@/lib/i18n/server";
import { BrandLogo } from "@/components/brand/BrandLogo";

export default async function AppLoading() {
  const { t } = await getServerTranslator();

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[40vh] items-center justify-center p-8"
    >
      <div className="flex flex-col items-center gap-3">
        <BrandLogo size="xs" priority />
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#E6E4F0] border-t-[#6D28D9]" />
        <p className="font-mono text-xs font-medium text-[#4A4958]">
          {t("system.loadingLabel")}
        </p>
      </div>
    </div>
  );
}
