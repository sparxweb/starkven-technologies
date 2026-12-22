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

export async function PATCH(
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

  const { id: milestoneId } = await context.params;
  if (!isValidUuid(milestoneId)) {
    return NextResponse.json({ ok: false, message: "Invalid milestone identifier." }, { status: 400 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    startDate?: string | null;
    dueDate?: string | null;
    customerVisibleUpdate?: string;
    addChecklistLabel?: string;
    toggleChecklistItemId?: string;
    toggleChecklistCompleted?: boolean;
    deleteChecklistItemId?: string;
    notifyCustomerEmail?: boolean;
  };

  const { data: existing, error: fetchErr } = await auth.supabase
    .from("project_milestones")
    .select("*")
    .eq("id", milestoneId)
    .maybeSingle();

  if (fetchErr) {
    if (isMissingSchemaError(fetchErr)) {
      return NextResponse.json(
        { ok: false, code: "MIGRATION_REQUIRED", message: "Apply Migration 010 to update milestones." },
        { status: 503 }
      );
    }
    return NextResponse.json({ ok: false, message: "Error loading milestone." }, { status: 500 });
  }
  if (!existing) {
    return NextResponse.json({ ok: false, message: "Milestone not found." }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim().length >= 2) {
    updates.title = body.title.trim().slice(0, 160);
  }
  if (typeof body.description === "string") {
    updates.description = body.description.trim().slice(0, 2000);
  }
  if (typeof body.status === "string") {
    const cleanStatus = body.status.trim() as MilestoneStatus;
    if (!MILESTONE_STATUSES.includes(cleanStatus)) {
      return NextResponse.json({ ok: false, message: "Invalid milestone status." }, { status: 400 });
    }
    updates.status = cleanStatus;
    updates.completed_at = cleanStatus === "completed" ? new Date().toISOString() : null;
  }
  if (typeof body.priority === "string") {
    const cleanPriority = body.priority.trim() as MilestonePriority;
    if (!MILESTONE_PRIORITIES.includes(cleanPriority)) {
      return NextResponse.json({ ok: false, message: "Invalid milestone priority." }, { status: 400 });
    }
    updates.priority = cleanPriority;
  }
  if ("startDate" in body) {
    updates.start_date =
      typeof body.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate.trim())
        ? body.startDate.trim()
        : null;
  }
  if ("dueDate" in body) {
    updates.due_date =
      typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate.trim())
        ? body.dueDate.trim()
        : null;
  }
  if (typeof body.customerVisibleUpdate === "string") {
    updates.customer_visible_update = body.customerVisibleUpdate.trim().slice(0, 1000);
  }

  let updated = existing;
  if (Object.keys(updates).length > 0) {
    const { data: saved, error: updErr } = await auth.supabase
      .from("project_milestones")
      .update(updates)
      .eq("id", milestoneId)
      .select("*")
      .single();
    if (updErr || !saved) {
      return NextResponse.json({ ok: false, message: "Failed to update milestone." }, { status: 500 });
    }
    updated = saved;
  }

  // Handle checklist mutations with explicit error validation & activity logging
  let checklistMutated = false;
  if (typeof body.addChecklistLabel === "string" && body.addChecklistLabel.trim()) {
    const { error: chkAddErr } = await auth.supabase.from("project_milestone_items").insert({
      milestone_id: milestoneId,
      project_id: existing.project_id,
      customer_id: existing.customer_id,
      label: body.addChecklistLabel.trim().slice(0, 200),
      is_completed: false,
    });
    if (chkAddErr) {
      return NextResponse.json({ ok: false, message: "Failed to add checklist item." }, { status: 500 });
    }
    checklistMutated = true;
  }
  if (typeof body.toggleChecklistItemId === "string" && body.toggleChecklistItemId.trim()) {
    const isCompleted = Boolean(body.toggleChecklistCompleted);
    const { error: chkTogErr } = await auth.supabase
      .from("project_milestone_items")
      .update({
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date().toISOString() : null,
      })
      .eq("id", body.toggleChecklistItemId.trim())
      .eq("milestone_id", milestoneId);
    if (chkTogErr) {
      return NextResponse.json({ ok: false, message: "Failed to update checklist item." }, { status: 500 });
    }
    checklistMutated = true;
  }
  if (typeof body.deleteChecklistItemId === "string" && body.deleteChecklistItemId.trim()) {
    const { error: chkDelErr } = await auth.supabase
      .from("project_milestone_items")
      .delete()
      .eq("id", body.deleteChecklistItemId.trim())
      .eq("milestone_id", milestoneId);
    if (chkDelErr) {
      return NextResponse.json({ ok: false, message: "Failed to delete checklist item." }, { status: 500 });
    }
    checklistMutated = true;
  }

  const { data: project } = await auth.supabase
    .from("projects")
    .select("id, project_ref, quotation_id")
    .eq("id", existing.project_id)
    .maybeSingle();

  const statusChanged = Boolean(updates.status && updates.status !== existing.status);
  const visibleUpdateChanged =
    typeof updates.customer_visible_update === "string" &&
    updates.customer_visible_update !== (existing.customer_visible_update || "");

  if (statusChanged || visibleUpdateChanged || checklistMutated) {
    await auth.supabase.from("project_activity_logs").insert({
      project_id: existing.project_id,
      milestone_id: milestoneId,
      customer_id: existing.customer_id,
      actor_id: auth.user.id,
      actor_role: "admin",
      event_type: statusChanged
        ? "milestone_status_changed"
        : checklistMutated
          ? "milestone_checklist_updated"
          : "milestone_updated",
      summary: statusChanged
        ? `Milestone "${updated.title}" changed from ${existing.status} to ${updated.status}.`
        : checklistMutated
          ? `Checklist updated on milestone "${updated.title}".`
          : `Customer-visible update posted on milestone "${updated.title}".`,
      is_internal: false,
    });
  }

  if (statusChanged || visibleUpdateChanged) {
    await createCustomerNotification(
      {
        customerId: existing.customer_id,
        eventType: "milestone_updated",
        title: `Milestone Update: ${updated.title}`,
        body: `${project?.project_ref ?? "Project"} · Status: ${updated.status}${updated.customer_visible_update ? ` — ${updated.customer_visible_update}` : ""}`,
        href: `/portal/milestones`,
      },
      auth.supabase
    );

    if (body.notifyCustomerEmail) {
      const { data: profile } = await auth.supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", existing.customer_id)
        .maybeSingle();
      if (profile?.email && project) {
        const lang = await lookupCustomerPreferredLanguage(auth.supabase, existing.customer_id);
        await sendProjectMilestoneNotificationEmail({
          supabase: auth.supabase,
          quotationId: project.quotation_id,
          projectId: project.id,
          projectRef: project.project_ref,
          milestoneTitle: updated.title,
          statusLabel: getMilestoneStatusDisplay(updated.status, lang).label,
          updateSummary: updated.customer_visible_update || updated.description || "",
          customerName: profile.full_name || "Customer",
          customerEmail: profile.email,
          lang,
        });
      }
    }
  }

  return NextResponse.json({ ok: true, milestone: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const { id: milestoneId } = await context.params;
  const { data: existing } = await auth.supabase
    .from("project_milestones")
    .select("id, project_id, customer_id, title")
    .eq("id", milestoneId)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ ok: false, message: "Milestone not found." }, { status: 404 });
  }

  const { error: delErr } = await auth.supabase
    .from("project_milestones")
    .delete()
    .eq("id", milestoneId);

  if (delErr) {
    return NextResponse.json({ ok: false, message: "Failed to delete milestone." }, { status: 500 });
  }

  await auth.supabase.from("project_activity_logs").insert({
    project_id: existing.project_id,
    customer_id: existing.customer_id,
    actor_id: auth.user.id,
    actor_role: "admin",
    event_type: "milestone_deleted",
    summary: `Milestone "${existing.title}" removed.`,
    is_internal: false,
  });

  return NextResponse.json({ ok: true });
}
