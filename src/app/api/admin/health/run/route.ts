import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import {
  persistHealthRunAndSyncIncidents,
  runHealthChecks,
  type AuditSuiteScope,
} from "@/lib/health/engine";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import { verifySameOriginRequest } from "@/lib/security/api-guards";

export const runtime = "nodejs";

const VALID_SCOPES = new Set<AuditSuiteScope>([
  "quick",
  "full",
  "security",
  "database",
  "performance",
  "auth",
  "payment",
  "seo",
  "accessibility",
]);

const lastRunByAdmin = new Map<string, number>();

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
    scope?: string;
    checkId?: string;
  };

  const scope: AuditSuiteScope =
    typeof body.scope === "string" && VALID_SCOPES.has(body.scope as AuditSuiteScope)
      ? (body.scope as AuditSuiteScope)
      : "full";
  const checkId = typeof body.checkId === "string" ? body.checkId.trim() : null;

  // Rate-limit full audits to prevent abuse (3s cooldown unless rerunning a single check)
  const now = Date.now();
  const prev = lastRunByAdmin.get(auth.profile.id) ?? 0;
  if (!checkId && now - prev < 3000) {
    return NextResponse.json(
      { ok: false, message: "Please wait a moment before triggering another full audit." },
      { status: 429 }
    );
  }
  lastRunByAdmin.set(auth.profile.id, now);

  const { runId, results, summary } = await runHealthChecks({
    supabase: auth.supabase,
    scope,
    checkId,
  });

  const persistence = await persistHealthRunAndSyncIncidents({
    supabase: auth.supabase,
    runId,
    results,
    executedByAdminId: auth.profile.id,
  });

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.profile.id,
    eventType: "health_audit_executed",
    resourceType: "health_check_executions",
    resourceId: runId,
    actionStatus: summary.criticalCount > 0 ? "failed" : "completed",
    summary: `Admin ran ${checkId ? `check ${checkId}` : `${scope} health audit`}: score ${summary.overallScore}/100 (${summary.readinessStatus}).`,
  });

  return NextResponse.json({
    ok: true,
    runId,
    scope,
    results,
    summary,
    persistence,
  });
}
