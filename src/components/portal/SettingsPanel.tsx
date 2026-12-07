"use client";

import { KeyRound, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Button } from "@/components/ui/Button";

export function SettingsPanel({ email }: { email: string }) {
  const { signOut: handleAuthSignOut } = useAuth();
  const { t } = usePreferences();

  async function signOut() {
    await handleAuthSignOut();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-5">
        <div className="flex items-center gap-2 font-display text-base font-bold text-[#111018]">
          <KeyRound className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <span>{t("portal.passwordRecoveryCardTitle")}</span>
        </div>
        <p className="mt-1.5 text-sm text-[#4A4958]">
          {t("portal.passwordRecoveryCardDesc")} (<strong>{email}</strong>)
        </p>
        <div className="mt-4">
          <Button href="/forgot-password" variant="outline" size="sm">
            {t("portal.openPasswordRecovery")}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-5">
        <div className="flex items-center gap-2 font-display text-base font-bold text-[#111018]">
          <LogOut className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <span>{t("portal.sessionControlTitle")}</span>
        </div>
        <p className="mt-1.5 text-sm text-[#4A4958]">
          {t("portal.sessionControlDesc")}
        </p>
        <div className="mt-4">
          <Button type="button" variant="outline" size="sm" onClick={signOut}>
            {t("portal.signOutNow")}
          </Button>
        </div>
      </div>
    </div>
  );
}
