import type { Metadata } from "next";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getServerTranslator } from "@/lib/i18n/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  const { configured, missing, invalidUrl } = getSupabasePublicConfig();
  const { t } = await getServerTranslator();

  return (
    <AuthShell
      badge={t("auth.resetBadge")}
      title={t("auth.resetTitle")}
      description={t("auth.resetDesc")}
      bullets={[t("auth.resetB1"), t("auth.resetB2"), t("auth.resetB3")]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <ResetPasswordForm configured={configured} />
    </AuthShell>
  );
}
