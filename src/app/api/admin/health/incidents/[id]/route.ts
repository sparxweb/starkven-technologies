import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import { isValidUuid, sanitizeApiErrorMessage, verifySameOriginRequest } from "@/lib/security/api-guards";

export const runtime = "nodejs";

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

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ ok: false, message: "Invalid incident identifier." }, { status: 400 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    status?: "acknowledged" | "investigating" | "resolved" | "suppressed";
    resolutionNotes?: string;
    suppressionReason?: string;
  };

  if (
    body.status !== "acknowledged" &&
    body.status !== "investigating" &&
    body.status !== "resolved" &&
    body.status !== "suppressed"
  ) {
    return NextResponse.json({ ok: false, message: "Invalid incident status." }, { status: 400 });
  }

  const suppressionReason =
    typeof body.suppressionReason === "string" ? body.suppressionReason.trim().slice(0, 300) : "";
  if (body.status === "suppressed" && suppressionReason.length < 3) {
    return NextResponse.json(
      { ok: false, message: "Provide a suppression reason (at least 3 characters)." },
      { status: 400 }
    );
  }

  const resolutionNotes =
    typeof body.resolutionNotes === "string" ? body.resolutionNotes.trim().slice(0, 500) : "";

  const { error } = await auth.supabase
    .from("health_incidents")
    .update({
      status: body.status,
      assigned_admin: auth.profile.id,
      suppression_reason: body.status === "suppressed" ? suppressionReason : null,
      resolution_notes: resolutionNotes || null,
      resolved_at: body.status === "resolved" ? new Date().toISOString() : null,
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(error, "Unable to update incident.") },
      { status: 400 }
    );
  }

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.profile.id,
    eventType: "health_incident_updated",
    resourceType: "health_incidents",
    resourceId: id,
    actionStatus: "completed",
    summary: `Admin marked health incident ${id} as ${body.status}.`,
  });

  return NextResponse.json({ ok: true, status: body.status });
}
