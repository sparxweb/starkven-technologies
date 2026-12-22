import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import {
  isValidUuid,
  sanitizeApiErrorMessage,
  verifySameOriginRequest,
} from "@/lib/security/api-guards";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";

const ALLOWED_STATUSES = new Set([
  "new",
  "contacted",
  "qualified",
  "converted",
  "archived",
]);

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
    return NextResponse.json(
      { ok: false, message: "Invalid lead identifier." },
      { status: 400 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    status?: string;
    adminNotes?: string;
  };

  const updatePayload: Record<string, string> = {};
  if (typeof body.status === "string") {
    const cleanStatus = body.status.trim().toLowerCase();
    if (!ALLOWED_STATUSES.has(cleanStatus)) {
      return NextResponse.json(
        { ok: false, message: "Invalid lead status value." },
        { status: 400 }
      );
    }
    updatePayload.status = cleanStatus;
  }
  if (typeof body.adminNotes === "string") {
    updatePayload.admin_notes = body.adminNotes.trim().slice(0, 2000);
  }

  if (Object.keys(updatePayload).length === 0) {
    return NextResponse.json(
      { ok: false, message: "No valid fields supplied." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("contact_enquiries")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json(
        { ok: false, code: "MIGRATION_REQUIRED", message: "Apply Migration 010 to manage leads." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(error, "Unable to update lead record.") },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ ok: false, message: "Lead not found." }, { status: 404 });
  }

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.user.id,
    eventType: "lead_updated",
    resourceType: "contact_enquiries",
    resourceId: id,
    actionStatus: "completed",
    summary: `Updated lead ${id}${updatePayload.status ? ` status -> ${updatePayload.status}` : ""}`,
    after: {
      status: updatePayload.status ?? null,
      notesUpdated: Boolean(updatePayload.admin_notes !== undefined),
    },
  });

  return NextResponse.json({ ok: true, lead: data });
}
