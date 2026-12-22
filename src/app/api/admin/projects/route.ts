import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { verifySameOriginRequest } from "@/lib/security/api-guards";
import {
  createAdminNotification,
  createCustomerNotification,
} from "@/lib/notifications/service";

export async function GET() {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const { data, error } = await auth.supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json({ ok: true, migrationRequired: true, projects: [] });
    }
    return NextResponse.json({ ok: false, message: "Unable to query projects." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, migrationRequired: false, projects: data ?? [] });
}

export async function POST(request: Request) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    quotationId?: string;
    title?: string;
    startDate?: string;
    targetEndDate?: string;
  };

  const quotationId = typeof body.quotationId === "string" ? body.quotationId.trim() : "";
  if (!quotationId) {
    return NextResponse.json(
      { ok: false, message: "quotationId is required." },
      { status: 400 }
    );
  }

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : null;
  const startDate =
    typeof body.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate.trim())
      ? body.startDate.trim()
      : new Date().toISOString().slice(0, 10);
  const targetEndDate =
    typeof body.targetEndDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.targetEndDate.trim())
      ? body.targetEndDate.trim()
      : null;

  const { data: rpcData, error: rpcError } = await auth.supabase.rpc(
    "admin_create_project_from_quotation",
    {
      p_quotation_id: quotationId,
      p_title: title || null,
      p_start_date: startDate,
      p_target_end_date: targetEndDate,
    }
  );

  if (rpcError || !rpcData) {
    if (isMissingSchemaError(rpcError)) {
      return NextResponse.json(
        {
          ok: false,
          code: "MIGRATION_REQUIRED",
          message: "Apply supabase/migrations/010_master_completion_operations_and_i18n.sql to enable dedicated project creation.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, message: rpcError?.message || "Unable to create delivery project." },
      { status: 400 }
    );
  }

  const resObj = rpcData as {
    duplicate?: boolean;
    project?: {
      id: string;
      project_ref: string;
      customer_id: string;
      title: string;
    };
  };

  if (!resObj.duplicate && resObj.project) {
    await Promise.all([
      createCustomerNotification(
        {
          customerId: resObj.project.customer_id,
          eventType: "project_created",
          title: `Project Activated: ${resObj.project.project_ref}`,
          body: `Your project "${resObj.project.title}" has been created and is ready for milestone tracking.`,
          href: `/portal/milestones`,
        },
        auth.supabase
      ),
      createAdminNotification(
        {
          eventType: "project_created",
          title: `Project Created: ${resObj.project.project_ref}`,
          body: resObj.project.title,
          entityType: "project",
          entityId: resObj.project.id,
          href: `/admin/projects/${quotationId}`,
        },
        auth.supabase
      ),
    ]);
  }

  return NextResponse.json({
    ok: true,
    duplicate: Boolean(resObj.duplicate),
    project: resObj.project ?? null,
  });
}
