"use client";

import { AlertTriangle, CheckCircle2, Circle } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  calculateMilestoneProgress,
  calculateProjectCompletion,
  getMilestoneStatusDisplay,
  getPriorityDisplay,
  isMilestoneOverdue,
  type MilestoneItemRecord,
  type MilestoneRecord,
} from "@/lib/projects/milestones";

export interface CustomerProjectCardData {
  id: string;
  project_ref: string;
  quotation_id: string;
  title: string;
  package_name: string;
  status: string;
  start_date: string | null;
  target_end_date: string | null;
  customer_summary: string;
  milestones: Array<MilestoneRecord & { items: MilestoneItemRecord[] }>;
  activityLogs: Array<{
    id: string;
    summary: string;
    created_at: string;
  }>;
}

export function CustomerMilestonesView({
  projects,
  migrationRequired,
  errorMessage,
}: {
  projects: CustomerProjectCardData[];
  migrationRequired?: boolean;
  errorMessage?: string | null;
}) {
  const { language, locale, t } = usePreferences();
  const isFr = language === "fr";

  if (migrationRequired) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-xs text-amber-950">
        {isFr
          ? "Le suivi détaillé des jalons de livraison est en cours d’activation sur ce workspace."
          : "Detailed milestone tracking is currently being provisioned for your workspace."}
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-xs text-red-900"
      >
        {isFr
          ? "Impossible de charger vos jalons pour le moment. Réessayez plus tard."
          : errorMessage}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
        {t("milestones.empty")}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {projects.map((proj) => {
        const stats = calculateProjectCompletion(proj.milestones);
        return (
          <section
            key={proj.id}
            className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E4F0] pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#6D28D9]">
                  {proj.project_ref}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#111018]">
                  {proj.title}
                </h2>
                <p className="text-xs text-[#4A4958]">
                  {proj.package_name} · Status:{" "}
                  <span className="font-mono">{proj.status}</span>
                  {proj.target_end_date ? ` · Target: ${proj.target_end_date}` : ""}
                </p>
              </div>
              <div className="text-end">
                <p className="text-xs text-[#4A4958]">{t("milestones.progressLabel")}</p>
                <p className="font-display text-xl font-bold text-[#6D28D9]">
                  {stats.completionPercent}%
                </p>
              </div>
            </div>

            {proj.customer_summary ? (
              <p className="rounded-xl bg-[#FAF9FE] p-3.5 text-xs text-[#111018]">
                {proj.customer_summary}
              </p>
            ) : null}

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4F0FF]">
              <div
                className="h-full rounded-full bg-[#6D28D9] transition-all"
                style={{ width: `${stats.completionPercent}%` }}
              />
            </div>

            {proj.milestones.length === 0 ? (
              <p className="text-xs text-[#4A4958]">
                Delivery phases and milestone checkpoints will appear here shortly.
              </p>
            ) : (
              <div className="space-y-3">
                {proj.milestones.map((ms) => {
                  const pct = calculateMilestoneProgress(ms, ms.items);
                  const statusInfo = getMilestoneStatusDisplay(ms.status, language);
                  const priorityInfo = getPriorityDisplay(ms.priority, language);
                  const overdue = isMilestoneOverdue(ms);

                  return (
                    <article
                      key={ms.id}
                      className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 space-y-2.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-sm font-bold text-[#111018]">
                            {ms.title}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${statusInfo.toneClass}`}
                          >
                            {statusInfo.label}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${priorityInfo.toneClass}`}
                          >
                            {priorityInfo.label}
                          </span>
                          {overdue ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-50 px-2 py-0.5 font-mono text-[10px] font-bold text-red-800">
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                              {t("milestones.overdueBadge")}
                            </span>
                          ) : null}
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[#6D28D9]">
                          {pct}%
                        </span>
                      </div>

                      {ms.description ? (
                        <p className="text-[#4A4958]">{ms.description}</p>
                      ) : null}

                      {ms.customer_visible_update ? (
                        <p className="rounded-lg border border-[#E6E4F0] bg-white px-3 py-2 text-[#111018]">
                          {ms.customer_visible_update}
                        </p>
                      ) : null}

                      {ms.items.length > 0 ? (
                        <ul className="space-y-1 pt-1">
                          {ms.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center gap-2 text-[#111018]"
                            >
                              {item.is_completed ? (
                                <CheckCircle2
                                  className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle
                                  className="h-3.5 w-3.5 shrink-0 text-[#717082]"
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={
                                  item.is_completed ? "line-through text-[#717082]" : ""
                                }
                              >
                                {item.label}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}

            {proj.activityLogs.length > 0 ? (
              <div className="border-t border-[#E6E4F0] pt-4 space-y-2">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#4A4958]">
                  {t("milestones.activityHeading")}
                </h3>
                <ul className="space-y-1 text-xs text-[#4A4958]">
                  {proj.activityLogs.map((a) => (
                    <li key={a.id}>
                      <span className="font-mono text-[11px]">
                        {new Date(a.created_at).toLocaleString(locale)}
                      </span>{" "}
                      — {a.summary}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
