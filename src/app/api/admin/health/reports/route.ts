import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { runHealthChecks, type AuditSuiteScope } from "@/lib/health/engine";
import {
  buildHealthReportPayload,
  HEALTH_REPORT_TYPES,
  renderHealthReportCsv,
  renderHealthReportHtml,
  renderHealthReportPdf,
  type HealthReportFormat,
} from "@/lib/health/reports";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";

export const runtime = "nodejs";

function scopeForReportType(reportType: string): AuditSuiteScope {
  const lower = reportType.toLowerCase();
  if (lower.includes("security") || lower.includes("rls") || lower.includes("rbac") || lower.includes("auth")) {
    return "security";
  }
  if (lower.includes("database") || lower.includes("migration") || lower.includes("backup")) {
    return "database";
  }
  if (lower.includes("payment") || lower.includes("quotation") || lower.includes("receipt")) {
    return "payment";
  }
  if (lower.includes("seo") || lower.includes("aio")) return "seo";
  if (lower.includes("accessibility")) return "accessibility";
  return "full";
}

export async function GET(request: Request) {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const url = new URL(request.url);
  const requestedType = url.searchParams.get("type") || HEALTH_REPORT_TYPES[0];
  const reportType = HEALTH_REPORT_TYPES.includes(requestedType as (typeof HEALTH_REPORT_TYPES)[number])
    ? requestedType
    : HEALTH_REPORT_TYPES[0];

  const rawFormat = (url.searchParams.get("format") || "json").toLowerCase();
  const format: HealthReportFormat =
    rawFormat === "csv" || rawFormat === "html" || rawFormat === "pdf" ? rawFormat : "json";

  const scope = scopeForReportType(reportType);
  const { results, summary } = await runHealthChecks({
    supabase: auth.supabase,
    scope,
  });

  const payload = buildHealthReportPayload({
    reportType,
    scope,
    results,
    summary,
  });

  // Persist report metadata safely if Migration 017 is applied
  const { error: persistErr } = await auth.supabase.from("health_reports").insert({
    report_code: payload.reportCode,
    report_type: payload.reportTitle,
    format,
    environment: payload.environment,
    checks_executed: payload.checksExecuted,
    checks_passed: payload.checksPassed,
    checks_failed: payload.checksFailed,
    warnings_count: payload.warningsCount,
    not_tested_count: payload.notTestedCount,
    overall_score: payload.overallScore,
    readiness_status: payload.readinessStatus,
    summary_json: { auditScope: payload.auditScope },
    generated_by: auth.profile.id,
  });
  if (persistErr) {
    console.warn("[health/reports] Unable to persist report metadata:", persistErr.code || "DB_ERR");
  }

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.profile.id,
    eventType: "health_report_generated",
    resourceType: "health_reports",
    resourceId: payload.reportCode,
    actionStatus: "completed",
    summary: `Admin generated ${payload.reportTitle} (${format.toUpperCase()}) — ${payload.reportCode}.`,
  });

  const safeFileBase = payload.reportCode.replace(/[^A-Za-z0-9_-]/g, "");

  if (format === "csv") {
    return new NextResponse(renderHealthReportCsv(payload), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${safeFileBase}.csv"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  if (format === "html") {
    return new NextResponse(renderHealthReportHtml(payload), {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `inline; filename="${safeFileBase}.html"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  if (format === "pdf") {
    const pdfBytes = await renderHealthReportPdf(payload);
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileBase}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Content-Disposition": `attachment; filename="${safeFileBase}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
