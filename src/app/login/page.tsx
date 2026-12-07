import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getSupabasePublicConfig,
  isEmailVerifiedUser,
  sanitizeNextPath,
} from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Client Portal Login",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next : undefined;
  const rawError = typeof params.error === "string" ? params.error : undefined;
  const nextPath = sanitizeNextPath(rawNext, "/portal");

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (isEmailVerifiedUser(user)) {
      redirect(nextPath);
    }
  }

  const { configured, missing, invalidUrl } = getSupabasePublicConfig();
  const { lang, t } = await getServerTranslator();

  const initialError =
    rawError === "auth_callback_failed"
      ? lang === "fr"
        ? "Le lien de vérification ou de connexion est expiré ou invalide. Veuillez vous connecter ou demander un nouveau code."
        : "Verification or sign-in link expired or invalid. Please sign in or request a new link."
      : rawError === "backend_not_configured"
        ? lang === "fr"
          ? "L'authentification Supabase n'est pas encore configurée dans cet environnement."
          : "Supabase authentication is not configured yet in this environment."
        : undefined;

  return (
    <AuthShell
      badge={t("auth.loginBadge")}
      title={t("auth.loginTitle")}
      description={t("auth.loginDesc")}
      bullets={[t("auth.loginB1"), t("auth.loginB2"), t("auth.loginB3")]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <LoginForm
        configured={configured}
        nextPath={nextPath}
        initialError={initialError}
      />
    </AuthShell>
  );
}
