import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  getMilestoneStatusDisplay,
  MILESTONE_PRIORITIES,
  MILESTONE_STATUSES,
  type MilestonePriority,
  type MilestoneStatus,
} from "@/lib/projects/milestones";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { createCustomerNotification } from "@/lib/notifications/service";
import {
  lookupCustomerPreferredLanguage,
  sendProjectMilestoneNotificationEmail,
} from "@/lib/email/quotations";
import { isValidUuid, verifySameOriginRequest } from "@/lib/security/api-guards";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const { id: projectId } = await context.params;
  if (!isValidUuid(projectId)) {
    return NextResponse.json({ ok: false, message: "Invalid project identifier." }, { status: 400 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    startDate?: string | null;
    dueDate?: string | null;
    customerVisibleUpdate?: string;
    checklistLabels?: string[];
    notifyCustomerEmail?: boolean;
  };

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : "";
  if (title.length < 2) {
    return NextResponse.json(
      { ok: false, message: "Milestone name must be at least 2 characters." },
      { status: 400 }
    );
  }

  const status = MILESTONE_STATUSES.includes(body.status as MilestoneStatus)
    ? (body.status as MilestoneStatus)
    : "not_started";
  const priority = MILESTONE_PRIORITIES.includes(body.priority as MilestonePriority)
    ? (body.priority as MilestonePriority)
    : "medium";
  const startDate =
    typeof body.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate.trim())
      ? body.startDate.trim()
      : null;
  const dueDate =
    typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate.trim())
      ? body.dueDate.trim()
      : null;

  const { data: project, error: projErr } = await auth.supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (projErr) {
    if (isMissingSchemaError(projErr)) {
      return NextResponse.json(
        { ok: false, code: "MIGRATION_REQUIRED", message: "Apply Migration 010 to manage milestones." },
        { status: 503 }
      );
    }
    return NextResponse.json({ ok: false, message: "Error loading project." }, { status: 500 });
  }
  if (!project) {
    return NextResponse.json({ ok: false, message: "Project not found." }, { status: 404 });
  }

  const { data: existingMilestones } = await auth.supabase
    .from("project_milestones")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1);

  const nextSort = ((existingMilestones?.[0]?.sort_order as number | undefined) ?? -1) + 1;

  const { data: milestone, error: msErr } = await auth.supabase
    .from("project_milestones")
    .insert({
      project_id: projectId,
      customer_id: project.customer_id,
      title,
      description:
        typeof body.description === "string" ? body.description.trim().slice(0, 2000) : "",
      status,
      priority,
      start_date: startDate,
      due_date: dueDate,
      completed_at: status === "completed" ? new Date().toISOString() : null,
      sort_order: nextSort,
      customer_visible_update:
        typeof body.customerVisibleUpdate === "string"
          ? body.customerVisibleUpdate.trim().slice(0, 1000)
          : "",
    })
    .select("*")
    .single();

  if (msErr || !milestone) {
    return NextResponse.json(
      { ok: false, message: "Failed to create milestone." },
      { status: 500 }
    );
  }

  const cleanChecklist = Array.isArray(body.checklistLabels)
    ? body.checklistLabels
        .map((s) => String(s || "").trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, 30)
    : [];

  let createdItems = [];
  if (cleanChecklist.length > 0) {
    const { data: itemsData, error: itemsErr } = await auth.supabase
      .from("project_milestone_items")
      .insert(
        cleanChecklist.map((label, idx) => ({
          milestone_id: milestone.id,
          project_id: projectId,
          customer_id: project.customer_id,
          label,
          is_completed: false,
          sort_order: idx,
        }))
      )
      .select("*");
    if (itemsErr) {
      return NextResponse.json(
        { ok: false, message: "Milestone saved, but failed adding checklist items." },
        { status: 500 }
      );
    }
    createdItems = itemsData ?? [];
  }

  await Promise.all([
    auth.supabase.from("project_activity_logs").insert({
      project_id: projectId,
      milestone_id: milestone.id,
      customer_id: project.customer_id,
      actor_id: auth.user.id,
      actor_role: "admin",
      event_type: "milestone_created",
      summary: `Milestone "${title}" added (${status}).`,
      is_internal: false,
    }),
    createCustomerNotification(
      {
        customerId: project.customer_id,
        eventType: "milestone_updated",
        title: `New Milestone: ${title}`,
        body: `Added to ${project.project_ref}${dueDate ? ` (due ${dueDate})` : ""}.`,
        href: `/portal/milestones`,
      },
      auth.supabase
    ),
  ]);

  if (body.notifyCustomerEmail) {
    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", project.customer_id)
      .maybeSingle();
    if (profile?.email) {
      const lang = await lookupCustomerPreferredLanguage(auth.supabase, project.customer_id);
      await sendProjectMilestoneNotificationEmail({
        supabase: auth.supabase,
        quotationId: project.quotation_id,
        projectId,
        projectRef: project.project_ref,
        milestoneTitle: title,
        statusLabel: getMilestoneStatusDisplay(status, lang).label,
        updateSummary: milestone.customer_visible_update || milestone.description || "",
        customerName: profile.full_name || "Customer",
        customerEmail: profile.email,
        lang,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    milestone: { ...milestone, items: createdItems },
  });
}
