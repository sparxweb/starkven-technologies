import type { Metadata } from "next";
import { getSupabasePublicConfig, sanitizeNextPath } from "@/lib/supabase/config";
import { getServerTranslator } from "@/lib/i18n/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export const metadata: Metadata = {
  title: "Verify Email Address",
  robots: { index: false, follow: false },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email.trim() : "";
  const rawNext = typeof params.next === "string" ? params.next : undefined;
  const nextPath = sanitizeNextPath(rawNext, "/portal/request-project");
  const { configured, missing, invalidUrl } = getSupabasePublicConfig();
  const { lang, t } = await getServerTranslator();

  return (
    <AuthShell
      badge={t("auth.verifyBadge")}
      title={t("auth.verifyTitle")}
      description={t("auth.verifyDesc")}
      bullets={
        lang === "fr"
          ? [
              "Collez directement le code complet à 8 chiffres depuis votre boîte mail",
              "Les codes à usage unique expirent automatiquement et ne sont pas réutilisables",
              "Après vérification, les connexions suivantes utilisent e-mail et mot de passe",
            ]
          : [
              "Supports full 8-digit paste from your inbox",
              "One-time codes expire automatically and cannot be reused",
              "After verification, future logins use email & password only",
            ]
      }
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <VerifyEmailForm
        configured={configured}
        initialEmail={email}
        nextPath={nextPath}
      />
    </AuthShell>
  );
}
