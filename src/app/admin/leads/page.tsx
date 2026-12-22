import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";
import { getServerTranslator } from "@/lib/i18n/server";
import { AdminLeadsClient, type LeadEnquiryRow } from "@/components/admin/AdminLeadsClient";

export const metadata: Metadata = {
  title: "Admin Leads & Enquiries",
  robots: { index: false, follow: false },
};

export default async function AdminLeadsPage() {
  const { lang, t } = await getServerTranslator();
  const isFr = lang === "fr";
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("contact_enquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const migrationRequired = isMissingSchemaError(error);
  const queryError = error && !migrationRequired ? error : null;
  const leads = (migrationRequired || queryError ? [] : data ?? []) as LeadEnquiryRow[];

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

      {queryError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {isFr
                ? "Impossible de charger les demandes de contact depuis Supabase."
                : "Unable to load leads from Supabase."}
            </p>
            <p className="mt-0.5 text-[11px]">
              {sanitizeApiErrorMessage(queryError, "Verify table permissions and migrations.")}
            </p>
          </div>
        </div>
      ) : (
        <AdminLeadsClient leads={leads} migrationRequired={migrationRequired} />
      )}
    </div>
  );
}
