import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  calculateWeightedHealthScore,
  runHealthChecks,
  SCHEDULED_CHECK_CADENCES,
} from "@/lib/health/engine";
import {
  buildHealthReportPayload,
  HEALTH_REPORT_TYPES,
  renderHealthReportCsv,
  renderHealthReportHtml,
  renderHealthReportPdf,
} from "@/lib/health/reports";
import { GET as cronHealthGet } from "@/app/api/cron/health/route";

const ROOT = process.cwd();

test("Health Centre: Weighted score blocks READY FOR PRODUCTION when any CRITICAL finding exists", () => {
  const summary = calculateWeightedHealthScore([
    {
      checkId: "APP-01",
      category: "app",
      name: "App",
      description: "",
      executionMethod: "",
      expectedResult: "",
      actualResult: "OK",
      status: "HEALTHY",
      severity: "INFO",
      durationMs: 1,
      evidenceRef: "",
      errorRedacted: null,
      remediation: "",
      checkVersion: "1.0.0",
      executedAt: new Date().toISOString(),
    },
    {
      checkId: "DB-03",
      category: "database",
      name: "DB",
      description: "",
      executionMethod: "",
      expectedResult: "",
      actualResult: "Missing table",
      status: "CRITICAL",
      severity: "CRITICAL",
      durationMs: 2,
      evidenceRef: "",
      errorRedacted: "Missing",
      remediation: "Apply 016",
      checkVersion: "1.0.0",
      executedAt: new Date().toISOString(),
    },
  ]);

  assert.equal(summary.criticalCount, 1);
  assert.equal(summary.readinessStatus, "NOT READY FOR PRODUCTION");
  assert.equal(summary.criticalFindings.length, 1);
});

test("Health Centre: Live engine runs non-DB checks, exports 30 report types in PDF/CSV/JSON/HTML & secures cron", async () => {
  const { results, summary } = await runHealthChecks({
    supabase: null,
    scope: "full",
  });
  assert.ok(results.length >= 10);
  assert.equal(HEALTH_REPORT_TYPES.length, 30);
  assert.ok(SCHEDULED_CHECK_CADENCES.length >= 10);

  const payload = buildHealthReportPayload({
    reportType: HEALTH_REPORT_TYPES[0],
    scope: "full",
    results,
    summary,
  });
  assert.ok(payload.reportCode.startsWith("STK-RPT-"));

  const csv = renderHealthReportCsv(payload);
  assert.ok(csv.startsWith("\uFEFFReportCode,"));

  const html = renderHealthReportHtml(payload);
  assert.ok(html.includes(payload.reportCode));

  const pdf = await renderHealthReportPdf(payload);
  assert.ok(Buffer.from(pdf).toString("latin1").startsWith("%PDF-"));

  // Cron endpoint rejects unauthorized caller
  const unauthRes = await cronHealthGet(
    new Request("http://localhost:3000/api/cron/health", { method: "GET" })
  );
  assert.equal(unauthRes.status, 401);

  const mig017 = fs.readFileSync(
    path.join(ROOT, "supabase/migrations/017_website_health_intelligence_centre.sql"),
    "utf8"
  );
  assert.ok(mig017.includes("health_check_executions"));
  assert.ok(mig017.includes("health_incidents"));
  assert.ok(mig017.includes("health_reports"));
  assert.ok(mig017.includes("public.is_admin()"));
});
