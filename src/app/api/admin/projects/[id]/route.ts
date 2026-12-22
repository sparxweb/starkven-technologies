import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/projects/milestones";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { createCustomerNotification } from "@/lib/notifications/service";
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

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ ok: false, message: "Invalid project identifier." }, { status: 400 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    status?: string;
    title?: string;
    customerSummary?: string;
    startDate?: string | null;
    targetEndDate?: string | null;
    internalNote?: string;
  };

  const { data: existing, error: fetchErr } = await auth.supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) {
    if (isMissingSchemaError(fetchErr)) {
      return NextResponse.json(
        { ok: false, code: "MIGRATION_REQUIRED", message: "Apply Migration 010 to manage projects." },
        { status: 503 }
      );
    }
    return NextResponse.json({ ok: false, message: "Error loading project." }, { status: 500 });
  }
  if (!existing) {
    return NextResponse.json({ ok: false, message: "Project not found." }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.status === "string") {
    const cleanStatus = body.status.trim() as ProjectStatus;
    if (!PROJECT_STATUSES.includes(cleanStatus)) {
      return NextResponse.json({ ok: false, message: "Invalid project status." }, { status: 400 });
    }
    updates.status = cleanStatus;
    updates.completed_at = cleanStatus === "completed" ? new Date().toISOString() : null;
  }
  if (typeof body.title === "string" && body.title.trim().length >= 2) {
    updates.title = body.title.trim().slice(0, 160);
  }
  if (typeof body.customerSummary === "string") {
    updates.customer_summary = body.customerSummary.trim().slice(0, 2000);
  }
  if ("startDate" in body) {
    updates.start_date =
      typeof body.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate.trim())
        ? body.startDate.trim()
        : null;
  }
  if ("targetEndDate" in body) {
    updates.target_end_date =
      typeof body.targetEndDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(body.targetEndDate.trim())
        ? body.targetEndDate.trim()
        : null;
  }

  let updatedProject = existing;
  if (Object.keys(updates).length > 0) {
    const { data: saved, error: updErr } = await auth.supabase
      .from("projects")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();
    if (updErr) {
      return NextResponse.json({ ok: false, message: "Failed to update project." }, { status: 500 });
    }
    updatedProject = saved;

    if (updates.status && updates.status !== existing.status) {
      await auth.supabase.from("project_activity_logs").insert({
        project_id: id,
        customer_id: existing.customer_id,
        actor_id: auth.user.id,
        actor_role: "admin",
        event_type: "project_status_changed",
        summary: `Project status updated from ${existing.status} to ${updates.status}.`,
        is_internal: false,
      });

      if (updates.status === "completed") {
        await createCustomerNotification(
          {
            customerId: existing.customer_id,
            eventType: "project_completed",
            title: `Project Completed: ${existing.project_ref}`,
            body: `Your project "${existing.title}" has been marked completed.`,
            href: `/portal/projects/${existing.quotation_id}`,
          },
          auth.supabase
        );
      }
    }
  }

  const trimmedNote = typeof body.internalNote === "string" ? body.internalNote.trim().slice(0, 2000) : "";
  if (trimmedNote) {
    const { error: noteErr } = await auth.supabase.from("project_internal_notes").insert({
      project_id: id,
      author_id: auth.user.id,
      note: trimmedNote,
    });
    if (noteErr) {
      return NextResponse.json(
        { ok: false, message: "Unable to save internal administrative note." },
        { status: 500 }
      );
    }
    await auth.supabase.from("project_activity_logs").insert({
      project_id: id,
      customer_id: existing.customer_id,
      actor_id: auth.user.id,
      actor_role: "admin",
      event_type: "internal_note_added",
      summary: "Internal administrative note recorded.",
      is_internal: true,
    });
  }

  return NextResponse.json({ ok: true, project: updatedProject });
}
