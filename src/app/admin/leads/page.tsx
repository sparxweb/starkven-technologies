import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { getServerTranslator } from "@/lib/i18n/server";
import { AdminLeadsClient, type LeadEnquiryRow } from "@/components/admin/AdminLeadsClient";

export const metadata: Metadata = {
  title: "Admin Leads & Enquiries",
  robots: { index: false, follow: false },
};

export default async function AdminLeadsPage() {
  const { t } = await getServerTranslator();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("contact_enquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const migrationRequired = isMissingSchemaError(error);
  const leads = (migrationRequired ? [] : data ?? []) as LeadEnquiryRow[];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          {t("admin.leadsEyebrow")}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          {t("admin.leadsHeading")} ({leads.length})
        </h1>
      </div>

      <AdminLeadsClient leads={leads} migrationRequired={migrationRequired} />
    </div>
  );
}
