import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  isSupportedCountry,
  isSupportedCurrency,
  isSupportedLanguage,
  type SupportedCurrency,
  type SupportedLanguage,
} from "@/config/locale";
import { ProfileForm } from "@/components/portal/ProfileForm";
import { RegionalPreferencesForm } from "@/components/portal/RegionalPreferencesForm";

export const metadata: Metadata = {
  title: "Customer Profile",
  robots: { index: false, follow: false },
};

export default async function PortalProfilePage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, business_name, phone, website_url, country_code, country_name, preferred_language, preferred_currency, timezone, role"
    )
    .eq("id", user.id)
    .maybeSingle();

  const initialCountry = isSupportedCountry(profile?.country_code)
    ? profile.country_code.toUpperCase()
    : "IN";
  const initialLanguage: SupportedLanguage = isSupportedLanguage(
    profile?.preferred_language
  )
    ? profile.preferred_language
    : "en";
  const initialCurrency: SupportedCurrency = isSupportedCurrency(
    profile?.preferred_currency
  )
    ? profile.preferred_currency
    : "INR";
  const initialTimezone =
    typeof profile?.timezone === "string" && profile.timezone.trim()
      ? profile.timezone
      : "Asia/Kolkata";

  return (
    <div className="space-y-6">
      {profileError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-900"
        >
          Unable to load profile from Supabase ({profileError.code ?? "ERROR"}:{" "}
          {profileError.message}).
        </div>
      ) : null}

      <section className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          Account Details
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          Customer Profile
        </h1>
        <p className="mt-1 mb-6 text-sm text-[#4A4958]">
          Keep your business details updated to pre-fill future project requests.
        </p>

        <ProfileForm
          initialEmail={profile?.email ?? user.email ?? ""}
          initialFullName={profile?.full_name ?? ""}
          initialBusinessName={profile?.business_name ?? ""}
          initialPhone={profile?.phone ?? ""}
          initialWebsiteUrl={profile?.website_url ?? ""}
        />
      </section>

      <section
        id="regional-preferences"
        className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8"
      >
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          Internationalisation
        </p>
        <h2 className="mt-1 font-display text-xl font-bold text-[#111018] sm:text-2xl">
          Regional &amp; Display Preferences
        </h2>
        <p className="mt-1 mb-6 text-sm text-[#4A4958]">
          Choose your country, website language, preferred quotation currency, and
          timezone. Canonical STARKVEN prices remain stored in INR.
        </p>

        <RegionalPreferencesForm
          initialCountryCode={initialCountry}
          initialLanguage={initialLanguage}
          initialCurrency={initialCurrency}
          initialTimezone={initialTimezone}
        />
      </section>
    </div>
  );
}
