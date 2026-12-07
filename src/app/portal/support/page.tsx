import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { ContactForm } from "@/components/marketing/ContactForm";

export const metadata: Metadata = {
  title: "Support & Help",
  robots: { index: false, follow: false },
};

export default async function PortalSupportPage() {
  const { t } = await getServerTranslator();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <h1 className="font-display text-2xl font-bold text-[#111018]">
          {t("portal.supportHeading")}
        </h1>
        <p className="mt-1 text-xs text-[#4A4958]">{t("portal.supportSubtitle")}</p>
      </div>

      <ContactForm
        sourcePage="/portal/support"
        defaultFullName={profile?.full_name || ""}
        defaultEmail={profile?.email || user.email || ""}
      />
    </div>
  );
}
