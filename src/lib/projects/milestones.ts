export type ProjectStatus =
  | "not_started"
  | "in_progress"
  | "under_review"
  | "completed"
  | "on_hold"
  | "cancelled";

export type MilestoneStatus =
  | "not_started"
  | "in_progress"
  | "under_review"
  | "completed"
  | "blocked";

export type MilestonePriority = "low" | "medium" | "high" | "critical";

export const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "not_started",
  "in_progress",
  "under_review",
  "completed",
  "on_hold",
  "cancelled",
] as const;

export const MILESTONE_STATUSES: readonly MilestoneStatus[] = [
  "not_started",
  "in_progress",
  "under_review",
  "completed",
  "blocked",
] as const;

export const MILESTONE_PRIORITIES: readonly MilestonePriority[] = [
  "low",
  "medium",
  "high",
  "critical",
] as const;

export interface MilestoneItemRecord {
  id: string;
  milestone_id: string;
  project_id?: string;
  label: string;
  is_completed: boolean;
  completed_at?: string | null;
  sort_order?: number;
}

export interface MilestoneRecord {
  id: string;
  project_id: string;
  customer_id?: string;
  title: string;
  description: string;
  status: MilestoneStatus;
  priority: MilestonePriority;
  start_date: string | null;
  due_date: string | null;
  completed_at?: string | null;
  sort_order?: number;
  customer_visible_update: string;
  created_at?: string;
  updated_at?: string;
  items?: MilestoneItemRecord[];
}

export interface ProjectSummaryStats {
  totalMilestones: number;
  completedMilestones: number;
  inProgressMilestones: number;
  blockedMilestones: number;
  overdueMilestones: number;
  totalChecklistItems: number;
  completedChecklistItems: number;
  completionPercent: number;
}

export function isMilestoneOverdue(
  milestone: Pick<MilestoneRecord, "due_date" | "status">,
  todayIso?: string
): boolean {
  if (!milestone.due_date || milestone.status === "completed") {
    return false;
  }
  const referenceDate = (todayIso ?? new Date().toISOString()).slice(0, 10);
  const due = String(milestone.due_date).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(due) && due < referenceDate;
}

export function calculateMilestoneProgress(
  milestone: Pick<MilestoneRecord, "status">,
  items: ReadonlyArray<Pick<MilestoneItemRecord, "is_completed">> = []
): number {
  if (milestone.status === "completed") {
    return 100;
  }
  if (items.length > 0) {
    const done = items.filter((item) => item.is_completed).length;
    return Math.round((done / items.length) * 100);
  }
  switch (milestone.status) {
    case "under_review":
      return 80;
    case "in_progress":
      return 45;
    case "blocked":
    case "not_started":
    default:
      return 0;
  }
}

export function calculateProjectCompletion(
  milestones: ReadonlyArray<
    Pick<MilestoneRecord, "id" | "status" | "due_date"> & {
      items?: ReadonlyArray<Pick<MilestoneItemRecord, "is_completed">>;
    }
  >,
  itemsByMilestone?: Map<string, ReadonlyArray<Pick<MilestoneItemRecord, "is_completed">>>,
  todayIso?: string
): ProjectSummaryStats {
  const totalMilestones = milestones.length;
  if (totalMilestones === 0) {
    return {
      totalMilestones: 0,
      completedMilestones: 0,
      inProgressMilestones: 0,
      blockedMilestones: 0,
      overdueMilestones: 0,
      totalChecklistItems: 0,
      completedChecklistItems: 0,
      completionPercent: 0,
    };
  }

  let completedMilestones = 0;
  let inProgressMilestones = 0;
  let blockedMilestones = 0;
  let overdueMilestones = 0;
  let totalChecklistItems = 0;
  let completedChecklistItems = 0;
  let progressSum = 0;

  for (const ms of milestones) {
    const items = itemsByMilestone?.get(ms.id) ?? ms.items ?? [];
    if (ms.status === "completed") completedMilestones += 1;
    if (ms.status === "in_progress" || ms.status === "under_review") {
      inProgressMilestones += 1;
    }
    if (ms.status === "blocked") blockedMilestones += 1;
    if (isMilestoneOverdue(ms, todayIso)) overdueMilestones += 1;

    totalChecklistItems += items.length;
    completedChecklistItems += items.filter((i) => i.is_completed).length;
    progressSum += calculateMilestoneProgress(ms, items);
  }

  return {
    totalMilestones,
    completedMilestones,
    inProgressMilestones,
    blockedMilestones,
    overdueMilestones,
    totalChecklistItems,
    completedChecklistItems,
    completionPercent: Math.round(progressSum / totalMilestones),
  };
}

export function getMilestoneStatusDisplay(
  status: string,
  lang: string = "en"
): { label: string; toneClass: string } {
  const isFr = lang === "fr";
  switch (status) {
    case "completed":
      return {
        label: isFr ? "Terminé" : "Completed",
        toneClass: "border-emerald-300 bg-emerald-50 text-emerald-900",
      };
    case "under_review":
      return {
        label: isFr ? "En révision" : "Under Review",
        toneClass: "border-[#C4B5FD] bg-[#F4F0FF] text-[#6D28D9]",
      };
    case "in_progress":
      return {
        label: isFr ? "En cours" : "In Progress",
        toneClass: "border-sky-300 bg-sky-50 text-sky-900",
      };
    case "blocked":
      return {
        label: isFr ? "Bloqué" : "Blocked",
        toneClass: "border-red-300 bg-red-50 text-red-900",
      };
    default:
      return {
        label: isFr ? "Non démarré" : "Not Started",
        toneClass: "border-[#D1CCE6] bg-[#FAF9FE] text-[#4A4958]",
      };
  }
}

export function getPriorityDisplay(
  priority: string,
  lang: string = "en"
): { label: string; toneClass: string } {
  const isFr = lang === "fr";
  switch (priority) {
    case "critical":
      return {
        label: isFr ? "Critique" : "Critical",
        toneClass: "border-red-300 bg-red-50 text-red-800",
      };
    case "high":
      return {
        label: isFr ? "Haute" : "High",
        toneClass: "border-amber-300 bg-amber-50 text-amber-900",
      };
    case "low":
      return {
        label: isFr ? "Basse" : "Low",
        toneClass: "border-[#E6E4F0] bg-white text-[#4A4958]",
      };
    default:
      return {
        label: isFr ? "Moyenne" : "Medium",
        toneClass: "border-[#D1CCE6] bg-[#FAF9FE] text-[#111018]",
      };
  }
}

/**
 * Projects customer-safe fields ONLY, stripping internal admin notes or system identifiers.
 */
export function sanitizeCustomerProjectView<T extends Record<string, unknown>>(row: T) {
  const safe = { ...row };
  delete safe.internal_notes;
  delete safe.admin_notes;
  delete safe.created_by;
  return safe;
}
