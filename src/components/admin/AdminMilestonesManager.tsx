"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  calculateMilestoneProgress,
  calculateProjectCompletion,
  getMilestoneStatusDisplay,
  getPriorityDisplay,
  isMilestoneOverdue,
  MILESTONE_PRIORITIES,
  MILESTONE_STATUSES,
  PROJECT_STATUSES,
  type MilestoneItemRecord,
  type MilestonePriority,
  type MilestoneRecord,
  type ProjectStatus,
} from "@/lib/projects/milestones";

export interface ProjectRecordView {
  id: string;
  project_ref: string;
  quotation_id: string;
  title: string;
  package_name: string;
  status: ProjectStatus;
  start_date: string | null;
  target_end_date: string | null;
  customer_summary: string;
}

export interface InternalNoteRecordView {
  id: string;
  note: string;
  created_at: string;
}

export interface ActivityLogRecordView {
  id: string;
  actor_role: string;
  event_type: string;
  summary: string;
  is_internal: boolean;
  created_at: string;
}

interface AdminMilestonesManagerProps {
  quotationId: string;
  quoteRef: string;
  currentQuotationStatus: string;
  currentPaymentStatus: string;
  migrationRequired: boolean;
  initialProject: ProjectRecordView | null;
  initialMilestones: Array<MilestoneRecord & { items: MilestoneItemRecord[] }>;
  initialInternalNotes: InternalNoteRecordView[];
  initialActivityLogs: ActivityLogRecordView[];
}

export function AdminMilestonesManager({
  quotationId,
  quoteRef,
  currentQuotationStatus,
  currentPaymentStatus,
  migrationRequired,
  initialProject,
  initialMilestones,
  initialInternalNotes,
  initialActivityLogs,
}: AdminMilestonesManagerProps) {
  const router = useRouter();
  const { language, locale, t } = usePreferences();
  const isFr = language === "fr";
  const isPaid =
    currentPaymentStatus === "paid" ||
    currentPaymentStatus === "verified_paid" ||
    currentQuotationStatus === "paid";

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Create Project state
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectEnd, setNewProjectEnd] = useState("");

  // Edit Project state
  const [projStatus, setProjStatus] = useState<ProjectStatus>(
    initialProject?.status ?? "not_started"
  );
  const [projStart, setProjStart] = useState(initialProject?.start_date ?? "");
  const [projTargetEnd, setProjTargetEnd] = useState(initialProject?.target_end_date ?? "");
  const [projSummary, setProjSummary] = useState(initialProject?.customer_summary ?? "");
  const [internalNoteDraft, setInternalNoteDraft] = useState("");

  const projectSyncKey = initialProject
    ? `${initialProject.id}:${initialProject.status}:${initialProject.start_date ?? ""}:${initialProject.target_end_date ?? ""}:${initialProject.customer_summary ?? ""}`
    : "none";
  const [prevProjectSyncKey, setPrevProjectSyncKey] = useState(projectSyncKey);
  if (projectSyncKey !== prevProjectSyncKey) {
    setPrevProjectSyncKey(projectSyncKey);
    setProjStatus(initialProject?.status ?? "not_started");
    setProjStart(initialProject?.start_date ?? "");
    setProjTargetEnd(initialProject?.target_end_date ?? "");
    setProjSummary(initialProject?.customer_summary ?? "");
  }

  // Add Milestone form state
  const [msTitle, setMsTitle] = useState("");
  const [msDesc, setMsDesc] = useState("");
  const [msPriority, setMsPriority] = useState<MilestonePriority>("medium");
  const [msStart, setMsStart] = useState("");
  const [msDue, setMsDue] = useState("");
  const [msCustomerUpdate, setMsCustomerUpdate] = useState("");
  const [msChecklistRaw, setMsChecklistRaw] = useState("");
  const [msNotifyEmail, setMsNotifyEmail] = useState(false);

  // Inline checklist drafts per milestone
  const [checklistInputByMs, setChecklistInputByMs] = useState<Record<string, string>>({});
  const [updateInputByMs, setUpdateInputByMs] = useState<Record<string, string>>({});

  if (migrationRequired) {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950">
        <p className="font-mono text-[11px] font-bold uppercase tracking-wider">
          {t("milestones.title")}
        </p>
        <p className="mt-1">
          {isFr
            ? "Exécutez supabase/migrations/010_master_completion_operations_and_i18n.sql dans Supabase SQL Editor pour activer les projets de livraison, jalons, listes de contrôle et notes internes."
            : "Apply supabase/migrations/010_master_completion_operations_and_i18n.sql in Supabase SQL Editor to enable Dedicated Delivery Projects, Milestones, Checklists, and Internal Notes."}
        </p>
      </div>
    );
  }

  async function handleCreateProject(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quotationId,
          title: newProjectTitle.trim() || undefined,
          targetEndDate: newProjectEnd || undefined,
        }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.message || "Failed to create project." });
      } else {
        setFeedback({
          type: "success",
          text: isFr ? "Projet de livraison créé." : "Delivery project created.",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error creating delivery project." });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProject(e: FormEvent) {
    e.preventDefault();
    if (!initialProject) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/projects/${initialProject.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: projStatus,
          startDate: projStart || null,
          targetEndDate: projTargetEnd || null,
          customerSummary: projSummary,
        }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.message || "Failed to save project settings." });
      } else {
        setFeedback({
          type: "success",
          text: isFr ? "Projet de livraison mis à jour." : "Delivery project updated.",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error saving project." });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveInternalNote(e: FormEvent) {
    e.preventDefault();
    if (!initialProject || !internalNoteDraft.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/projects/${initialProject.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internalNote: internalNoteDraft.trim(),
        }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.message || "Failed to save internal note." });
      } else {
        setInternalNoteDraft("");
        setFeedback({
          type: "success",
          text: isFr ? "Note interne enregistrée (invisible pour le client)." : "Internal note saved (hidden from customer).",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error saving internal note." });
    } finally {
      setBusy(false);
    }
  }

  async function handleAddMilestone(e: FormEvent) {
    e.preventDefault();
    if (!initialProject) return;
    setBusy(true);
    setFeedback(null);
    const checklistLabels = msChecklistRaw
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      const res = await fetch(`/api/admin/projects/${initialProject.id}/milestones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: msTitle,
          description: msDesc,
          priority: msPriority,
          startDate: msStart || null,
          dueDate: msDue || null,
          customerVisibleUpdate: msCustomerUpdate,
          checklistLabels,
          notifyCustomerEmail: msNotifyEmail,
        }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.message || "Failed to add milestone." });
      } else {
        setMsTitle("");
        setMsDesc("");
        setMsStart("");
        setMsDue("");
        setMsCustomerUpdate("");
        setMsChecklistRaw("");
        setFeedback({
          type: "success",
          text: isFr ? "Jalon ajouté au projet." : "Milestone added to project.",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error adding milestone." });
    } finally {
      setBusy(false);
    }
  }

  async function patchMilestone(milestoneId: string, payload: Record<string, unknown>) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/milestones/${milestoneId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.message || "Milestone update failed." });
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error updating milestone." });
    } finally {
      setBusy(false);
    }
  }

  async function deleteMilestone(milestoneId: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/milestones/${milestoneId}`, { method: "DELETE" });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "error", text: json.message || "Unable to remove milestone." });
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error deleting milestone." });
    } finally {
      setBusy(false);
    }
  }

  if (!initialProject) {
    return (
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#111018]">
          {t("milestones.title")}
        </h2>
        {!isPaid ? (
          <p className="text-xs text-[#4A4958]">
            {isFr
              ? "La gestion des jalons de livraison s'active dès que le paiement vérifié est confirmé pour ce devis."
              : "Project delivery and milestone tracking activates automatically once verified payment is confirmed for this quotation."}
          </p>
        ) : (
          <form onSubmit={handleCreateProject} className="space-y-3">
            <p className="text-xs text-[#4A4958]">
              {isFr
                ? `Paiement confirmé pour ${quoteRef}. Créez le dossier de livraison dédié pour suivre les jalons et listes de contrôle.`
                : `Payment is confirmed for ${quoteRef}. Open the dedicated delivery project below to track milestones and deliverables.`}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                placeholder={isFr ? "Titre du projet (optionnel)" : "Project Title (optional)"}
                className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={newProjectEnd}
                onChange={(e) => setNewProjectEnd(e.target.value)}
                aria-label="Target end date"
                className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-[#6D28D9] px-5 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
            >
              {t("milestones.createProjectBtn")}
            </button>
          </form>
        )}
        {feedback ? (
          <p className={`text-xs font-medium ${feedback.type === "error" ? "text-red-700" : "text-emerald-700"}`}>
            {feedback.text}
          </p>
        ) : null}
      </div>
    );
  }

  const summary = calculateProjectCompletion(initialMilestones);

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role="status"
          className={`rounded-xl border p-3 text-xs font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Delivery Project Header & Summary */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4F0] pb-4">
          <div>
            <p className="font-mono text-xs font-bold text-[#6D28D9]">
              {initialProject.project_ref}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#111018]">
              {initialProject.title}
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div>
              <p className="text-[#4A4958]">{t("milestones.progressLabel")}</p>
              <p className="font-display text-lg font-bold text-[#6D28D9]">
                {summary.completionPercent}% ({summary.completedMilestones}/{summary.totalMilestones})
              </p>
            </div>
            {summary.overdueMilestones > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-50 px-3 py-1 font-mono text-[11px] font-bold text-red-800">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {summary.overdueMilestones} {t("milestones.overdueBadge")}
              </span>
            ) : null}
          </div>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4F0FF]">
          <div
            className="h-full rounded-full bg-[#6D28D9] transition-all"
            style={{ width: `${summary.completionPercent}%` }}
          />
        </div>

        <form onSubmit={handleSaveProject} className="grid gap-3 sm:grid-cols-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-[#4A4958]">
              {t("admin.thProjectStatus")}
            </label>
            <select
              value={projStatus}
              onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
              className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2"
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#4A4958]">
              {isFr ? "Date de début" : "Start Date"}
            </label>
            <input
              type="date"
              value={projStart}
              onChange={(e) => setProjStart(e.target.value)}
              className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[#4A4958]">
              {isFr ? "Date cible" : "Target End Date"}
            </label>
            <input
              type="date"
              value={projTargetEnd}
              onChange={(e) => setProjTargetEnd(e.target.value)}
              className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[#111018] px-4 py-2 font-semibold text-white hover:bg-[#2a273a] disabled:opacity-50 cursor-pointer"
            >
              {isFr ? "Enregistrer le projet" : "Save Project Settings"}
            </button>
          </div>
          <div className="sm:col-span-4">
            <textarea
              rows={2}
              value={projSummary}
              onChange={(e) => setProjSummary(e.target.value)}
              placeholder={
                isFr
                  ? "Résumé de livraison visible par le client (optionnel)..."
                  : "Customer-visible project delivery summary (optional)..."
              }
              className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
            />
          </div>
        </form>
      </div>

      {/* Milestones List + Inline Checklist Editing */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-5">
        <h3 className="font-display text-base font-bold text-[#111018]">
          {t("milestones.title")} ({initialMilestones.length})
        </h3>

        {initialMilestones.length > 0 ? (
          <div className="space-y-4">
            {initialMilestones.map((ms) => {
              const msItems = ms.items ?? [];
              const msPct = calculateMilestoneProgress(ms, msItems);
              const overdue = isMilestoneOverdue(ms);
              const statusDisplay = getMilestoneStatusDisplay(ms.status, language);
              const priorityDisplay = getPriorityDisplay(ms.priority, language);

              return (
                <article
                  key={ms.id}
                  className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display text-sm font-bold text-[#111018]">
                          {ms.title}
                        </h4>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${statusDisplay.toneClass}`}
                        >
                          {statusDisplay.label}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${priorityDisplay.toneClass}`}
                        >
                          {priorityDisplay.label}
                        </span>
                        {overdue ? (
                          <span className="rounded-full border border-red-300 bg-red-50 px-2 py-0.5 font-mono text-[10px] font-bold text-red-800">
                            {t("milestones.overdueBadge")}
                          </span>
                        ) : null}
                      </div>
                      {ms.description ? (
                        <p className="text-xs text-[#4A4958]">{ms.description}</p>
                      ) : null}
                      <p className="text-[11px] text-[#717082]">
                        {ms.due_date ? `Due: ${ms.due_date}` : "No due date"} · {msPct}%
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Status for ${ms.title}`}
                        value={ms.status}
                        disabled={busy}
                        onChange={(e) =>
                          patchMilestone(ms.id, {
                            status: e.target.value,
                            notifyCustomerEmail: msNotifyEmail,
                          })
                        }
                        className="rounded-lg border border-[#D1CCE6] bg-white px-2.5 py-1 text-xs"
                      >
                        {MILESTONE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {getMilestoneStatusDisplay(s, language).label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteMilestone(ms.id)}
                        title="Delete milestone"
                        className="rounded-lg border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Checklist Items */}
                  {msItems.length > 0 ? (
                    <ul className="space-y-1.5 border-t border-[#E6E4F0] pt-3">
                      {msItems.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.is_completed}
                              disabled={busy}
                              onChange={() =>
                                patchMilestone(ms.id, {
                                  toggleChecklistItemId: item.id,
                                  toggleChecklistCompleted: !item.is_completed,
                                })
                              }
                              className="h-3.5 w-3.5 rounded border-[#D1CCE6]"
                            />
                            <span
                              className={
                                item.is_completed
                                  ? "line-through text-[#717082]"
                                  : "text-[#111018]"
                              }
                            >
                              {item.label}
                            </span>
                          </label>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              patchMilestone(ms.id, { deleteChecklistItemId: item.id })
                            }
                            className="text-[11px] text-[#717082] hover:text-red-700 cursor-pointer"
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <input
                      type="text"
                      value={checklistInputByMs[ms.id] ?? ""}
                      onChange={(e) =>
                        setChecklistInputByMs((prev) => ({
                          ...prev,
                          [ms.id]: e.target.value,
                        }))
                      }
                      placeholder={t("milestones.addChecklistPlaceholder")}
                      className="flex-1 min-w-[180px] rounded-lg border border-[#D1CCE6] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy || !(checklistInputByMs[ms.id] || "").trim()}
                      onClick={async () => {
                        const label = (checklistInputByMs[ms.id] || "").trim();
                        if (!label) return;
                        setChecklistInputByMs((prev) => ({ ...prev, [ms.id]: "" }));
                        await patchMilestone(ms.id, { addChecklistLabel: label });
                      }}
                      className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-1.5 text-xs font-semibold text-[#6D28D9] hover:border-[#6D28D9] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="inline h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Customer-visible status update text */}
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={updateInputByMs[ms.id] ?? ms.customer_visible_update ?? ""}
                      onChange={(e) =>
                        setUpdateInputByMs((prev) => ({ ...prev, [ms.id]: e.target.value }))
                      }
                      placeholder={
                        isFr
                          ? "Note de progression visible par le client..."
                          : "Customer-visible milestone update note..."
                      }
                      className="flex-1 min-w-[200px] rounded-lg border border-[#D1CCE6] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        patchMilestone(ms.id, {
                          customerVisibleUpdate:
                            updateInputByMs[ms.id] ?? ms.customer_visible_update ?? "",
                          notifyCustomerEmail: msNotifyEmail,
                        })
                      }
                      className="rounded-lg bg-[#6D28D9] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                    >
                      <ClipboardCheck className="inline h-3.5 w-3.5 me-1" aria-hidden="true" />
                      {isFr ? "Publier la mise à jour" : "Publish Update"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[#4A4958]">{t("milestones.empty")}</p>
        )}

        {/* Create New Milestone Form */}
        <form
          onSubmit={handleAddMilestone}
          className="space-y-3 rounded-xl border border-[#C4B5FD]/70 bg-[#F4F0FF]/40 p-4 text-xs"
        >
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
            + {t("milestones.addMilestoneBtn")}
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={msTitle}
              onChange={(e) => setMsTitle(e.target.value)}
              placeholder={isFr ? "Nom du jalon" : "Milestone title"}
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2 sm:col-span-2"
            />
            <select
              value={msPriority}
              onChange={(e) => setMsPriority(e.target.value as MilestonePriority)}
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
            >
              {MILESTONE_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {getPriorityDisplay(p, language).label}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={msStart}
              onChange={(e) => setMsStart(e.target.value)}
              aria-label="Milestone start date"
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
            />
            <input
              type="date"
              value={msDue}
              onChange={(e) => setMsDue(e.target.value)}
              aria-label="Milestone due date"
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
            />
            <input
              type="text"
              value={msCustomerUpdate}
              onChange={(e) => setMsCustomerUpdate(e.target.value)}
              placeholder={isFr ? "Note client initiale (optionnel)" : "Initial customer update note"}
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
            />
          </div>
          <textarea
            rows={2}
            value={msDesc}
            onChange={(e) => setMsDesc(e.target.value)}
            placeholder={isFr ? "Description du jalon..." : "Milestone deliverables description..."}
            className="w-full rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
          />
          <textarea
            rows={2}
            value={msChecklistRaw}
            onChange={(e) => setMsChecklistRaw(e.target.value)}
            placeholder={
              isFr
                ? "Éléments de liste de contrôle (un par ligne ou séparés par virgule)"
                : "Initial checklist items (one per line or comma-separated)"
            }
            className="w-full rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-[#111018] cursor-pointer">
              <input
                type="checkbox"
                checked={msNotifyEmail}
                onChange={(e) => setMsNotifyEmail(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[#D1CCE6]"
              />
              <span>
                {isFr
                  ? "Envoyer un e-mail de notification au client (via Resend)"
                  : "Email milestone notification to customer (via Resend)"}
              </span>
            </label>
            <button
              type="submit"
              disabled={busy || msTitle.trim().length < 2}
              className="rounded-full bg-[#6D28D9] px-5 py-2 font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-40 cursor-pointer"
            >
              {t("milestones.addMilestoneBtn")}
            </button>
          </div>
        </form>
      </div>

      {/* Admin-Only Private Internal Delivery Notes & Activity History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#111018]">
            <Lock className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold">
              {t("milestones.internalNotesHeading")}
            </h3>
          </div>
          <p className="text-[11px] text-[#4A4958]">{t("milestones.internalNotesHint")}</p>
          <form onSubmit={handleSaveInternalNote} className="space-y-2">
            <textarea
              rows={2}
              value={internalNoteDraft}
              onChange={(e) => setInternalNoteDraft(e.target.value)}
              placeholder={
                isFr ? "Ajouter une note interne privée..." : "Add private internal team note..."
              }
              className="w-full rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={busy || !internalNoteDraft.trim()}
              className="rounded-full border border-[#6D28D9] px-4 py-1.5 text-xs font-semibold text-[#6D28D9] hover:bg-[#F4F0FF] disabled:opacity-40 cursor-pointer"
            >
              {isFr ? "Enregistrer la note interne" : "Save Internal Note"}
            </button>
          </form>
          {initialInternalNotes.length > 0 ? (
            <ul className="space-y-2 pt-2 text-xs">
              {initialInternalNotes.map((n) => (
                <li key={n.id} className="rounded-xl bg-[#FAF9FE] p-3">
                  <p className="text-[#111018] whitespace-pre-line">{n.note}</p>
                  <p className="mt-1 font-mono text-[10px] text-[#717082]">
                    {new Date(n.created_at).toLocaleString(locale)}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#111018]">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold">
              {t("milestones.activityHeading")}
            </h3>
          </div>
          {initialActivityLogs.length > 0 ? (
            <ul className="space-y-2 text-xs text-[#4A4958]">
              {initialActivityLogs.map((a) => (
                <li key={a.id} className="rounded-xl border border-[#E6E4F0] px-3 py-2">
                  <p className="text-[#111018]">
                    <span className="font-mono text-[11px]">
                      {new Date(a.created_at).toLocaleString(locale)}
                    </span>{" "}
                    — {a.summary}
                  </p>
                  {a.is_internal ? (
                    <span className="font-mono text-[10px] uppercase text-[#6D28D9]">
                      Internal
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#4A4958]">No activity logged yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
