import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import { BRIEF_PIPELINE_STAGES, type BriefPipelineStage } from "@/lib/briefs/pricing";
import { isValidUuid, sanitizeApiErrorMessage, verifySameOriginRequest } from "@/lib/security/api-guards";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, code: auth.code, message: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ ok: false, message: "Invalid brief identifier." }, { status: 400 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    status?: string;
    internalNotes?: string;
  };

  if (
    typeof body.status !== "string" ||
    !BRIEF_PIPELINE_STAGES.includes(body.status as BriefPipelineStage)
  ) {
    return NextResponse.json({ ok: false, message: "Invalid pipeline stage." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("project_briefs")
    .update({
      status: body.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(error, "Unable to update brief status.") },
      { status: 400 }
    );
  }

  // Persist optional admin-only note in the isolated table (never exposed to customers)
  const noteText =
    typeof body.internalNotes === "string" ? body.internalNotes.trim().slice(0, 2000) : "";
  if (noteText.length > 0) {
    const { error: noteErr } = await auth.supabase
      .from("project_brief_admin_notes")
      .insert({
        brief_id: id,
        author_id: auth.profile.id,
        note: noteText,
      });
    if (noteErr) {
      return NextResponse.json(
        { ok: false, message: sanitizeApiErrorMessage(noteErr, "Status updated, but failed to save admin note.") },
        { status: 400 }
      );
    }
  }

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.profile.id,
    eventType: "project_brief_status_updated",
    resourceType: "project_briefs",
    resourceId: id,
    actionStatus: "completed",
    summary: `Admin moved project brief ${id} to ${body.status}.`,
  });

  return NextResponse.json({ ok: true, status: body.status });
}
