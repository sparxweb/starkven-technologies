import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SettingsPanel } from "@/components/portal/SettingsPanel";

export const metadata: Metadata = {
  title: "Portal Settings",
  robots: { index: false, follow: false },
};

export default async function PortalSettingsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  return (
    <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
        Security &amp; Preferences
      </p>
      <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
        Account Settings
      </h1>
      <p className="mt-1 mb-6 text-sm text-[#4A4958]">
        Manage password recovery and active portal sessions.
      </p>

      <SettingsPanel email={user.email ?? ""} />
    </div>
  );
}
