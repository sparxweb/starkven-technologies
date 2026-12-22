import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { runHealthChecks } from "@/lib/health/engine";
import {
  AdminHealthCentreClient,
  type HealthIncidentView,
} from "@/components/admin/AdminHealthCentreClient";

export const metadata: Metadata = {
  title: "Website Health & Intelligence Centre",
  robots: { index: false, follow: false },
};

export default async function AdminHealthPage() {
  const supabase = await createSupabaseServerClient();
  const [{ runId, results, summary }, incRes] = await Promise.all([
    runHealthChecks({ supabase, scope: "full" }),
    supabase
      ? supabase
          .from("health_incidents")
          .select("*")
          .order("last_seen_at", { ascending: false })
          .limit(30)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const migration017Pending = isMissingSchemaError(incRes.error);
  const incidents: HealthIncidentView[] = migration017Pending
    ? []
    : ((incRes.data ?? []) as HealthIncidentView[]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          Operations &amp; Telemetry
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          Website Health &amp; Intelligence Centre
        </h1>
        <p className="mt-1 text-xs text-[#4A4958]">
          Live diagnostics across Supabase schema, RLS security, payment &amp; receipt authenticity, storage, email readiness, SEO, and accessibility.
        </p>
      </div>

      <AdminHealthCentreClient
        initialRunId={runId}
        initialResults={results}
        initialSummary={summary}
        initialIncidents={incidents}
        migration017Pending={migration017Pending}
      />
    </div>
  );
}
