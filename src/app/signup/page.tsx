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
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create Client Account",
  robots: { index: false, follow: false },
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next : undefined;
  const nextPath = sanitizeNextPath(rawNext, "/portal/request-project");

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (isEmailVerifiedUser(user)) {
      redirect(sanitizeNextPath(rawNext, "/portal"));
    }
  }

  const { configured, missing, invalidUrl } = getSupabasePublicConfig();
  const { t } = await getServerTranslator();

  return (
    <AuthShell
      badge={t("auth.signupBadge")}
      title={t("auth.signupTitle")}
      description={t("auth.signupDesc")}
      bullets={[t("auth.signupB1"), t("auth.signupB2"), t("auth.signupB3")]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <SignupForm configured={configured} nextPath={nextPath} />
    </AuthShell>
  );
}
