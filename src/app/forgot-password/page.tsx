import type { Metadata } from "next";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getServerTranslator } from "@/lib/i18n/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Password Recovery (OTP)",
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage() {
  const { configured, missing, invalidUrl } = getSupabasePublicConfig();
  const { t } = await getServerTranslator();

  return (
    <AuthShell
      badge={t("auth.forgotBadge")}
      title={t("auth.forgotTitle")}
      description={t("auth.forgotDesc")}
      bullets={[t("auth.forgotB1"), t("auth.forgotB2"), t("auth.forgotB3")]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <ForgotPasswordForm configured={configured} />
    </AuthShell>
  );
}
