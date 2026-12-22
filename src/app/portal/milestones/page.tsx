import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { getServerTranslator } from "@/lib/i18n/server";
import {
  sanitizeCustomerProjectView,
  type MilestoneItemRecord,
  type MilestoneRecord,
} from "@/lib/projects/milestones";
import {
  CustomerMilestonesView,
  type CustomerProjectCardData,
} from "@/components/portal/CustomerMilestonesView";

export const metadata: Metadata = {
  title: "Project Milestones",
  robots: { index: false, follow: false },
};

export default async function PortalMilestonesPage() {
  const { t } = await getServerTranslator();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: rawProjects, error: projErr } = await supabase
    .from("projects")
    .select("id, project_ref, quotation_id, customer_id, title, package_name, status, start_date, target_end_date, customer_summary, created_at")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false });

  const migrationRequired = isMissingSchemaError(projErr);
  const queryError = projErr && !migrationRequired ? "Unable to load project milestones right now." : null;
  const projectList = migrationRequired || queryError ? [] : rawProjects ?? [];

  let cards: CustomerProjectCardData[] = [];
  if (projectList.length > 0) {
    const projectIds = projectList.map((p) => p.id);
    const [{ data: milestones }, { data: items }, { data: logs }] = await Promise.all([
      supabase
        .from("project_milestones")
        .select("*")
        .in("project_id", projectIds)
        .eq("customer_id", user.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("project_milestone_items")
        .select("*")
        .in("project_id", projectIds)
        .eq("customer_id", user.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("project_activity_logs")
        .select("id, project_id, summary, created_at")
        .in("project_id", projectIds)
        .eq("customer_id", user.id)
        .eq("is_internal", false)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);

    const itemsByMs = new Map<string, MilestoneItemRecord[]>();
    for (const item of (items ?? []) as MilestoneItemRecord[]) {
      const list = itemsByMs.get(item.milestone_id) ?? [];
      list.push(item);
      itemsByMs.set(item.milestone_id, list);
    }

    cards = projectList.map((p) => {
      const safe = sanitizeCustomerProjectView(p);
      const projMilestones = ((milestones ?? []) as MilestoneRecord[])
        .filter((m) => m.project_id === p.id)
        .map((m) => ({
          ...m,
          items: itemsByMs.get(m.id) ?? [],
        }));
      const projLogs = (logs ?? []).filter((l) => l.project_id === p.id);

      return {
        id: String(safe.id),
        project_ref: String(safe.project_ref),
        quotation_id: String(safe.quotation_id),
        title: String(safe.title),
        package_name: String(safe.package_name || ""),
        status: String(safe.status),
        start_date: safe.start_date ? String(safe.start_date) : null,
        target_end_date: safe.target_end_date ? String(safe.target_end_date) : null,
        customer_summary: String(safe.customer_summary || ""),
        milestones: projMilestones,
        activityLogs: projLogs,
      };
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <h1 className="font-display text-2xl font-bold text-[#111018]">
          {t("milestones.title")}
        </h1>
        <p className="mt-1 text-xs text-[#4A4958]">{t("milestones.subtitle")}</p>
      </div>

      <CustomerMilestonesView
        projects={cards}
        migrationRequired={migrationRequired}
        errorMessage={queryError}
      />
    </div>
  );
}
