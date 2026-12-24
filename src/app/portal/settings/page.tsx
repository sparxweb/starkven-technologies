import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { SettingsPanel } from "@/components/portal/SettingsPanel";
import { PrivacyControlsCard } from "@/components/portal/PrivacyControlsCard";

export const metadata: Metadata = {
  title: "Portal Settings",
  robots: { index: false, follow: false },
};

export default async function PortalSettingsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ t }, { data: { user } }] = await Promise.all([
    getServerTranslator(),
    supabase.auth.getUser(),
  ]);
  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          {t("portal.settings")}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          {t("portal.settingsTitle")}
        </h1>
        <p className="mt-1 mb-6 text-sm text-[#4A4958]">
          {t("portal.settingsDesc")}
        </p>

        <SettingsPanel email={user.email ?? ""} />
      </div>

      <PrivacyControlsCard userEmail={user.email ?? ""} />
    </div>
  );
}
