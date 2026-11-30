import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/portal/ProfileForm";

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

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, full_name, business_name, phone, website_url")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8">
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
    </div>
  );
}
