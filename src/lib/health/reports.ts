import { randomBytes } from "node:crypto";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { escapeCsvCell } from "@/lib/admin/csv";
import type { HealthCheckResult, HealthScoreSummary } from "@/lib/health/constants";

export const HEALTH_REPORT_TYPES = [
  "Complete Website Health Report",
  "Executive System Status Report",
  "Frontend Functionality Report",
  "Backend Architecture Report",
  "API Endpoint Report",
  "Authentication and Session Report",
  "Authorization and RBAC Report",
  "Supabase Database Report",
  "Database Integrity Report",
  "RLS Security Report",
  "Database Performance Report",
  "Migration Status Report",
  "Backup and Recovery Readiness Report",
  "Complete Security Audit",
  "Dependency Vulnerability Report",
  "Payment Workflow Report",
  "Quotation and Billing Report",
  "Receipt Verification Report",
  "Email Delivery Report",
  "Storage Health Report",
  "Performance and Core Web Vitals Report",
  "Scalability Readiness Report",
  "Load Test Report",
  "SEO Report",
  "AIO Discoverability Report",
  "Accessibility Report",
  "External Integration Report",
  "Error and Exception Report",
  "Incident History Report",
  "Complete Production Readiness Report",
] as const;

export type HealthReportType = (typeof HEALTH_REPORT_TYPES)[number];
export type HealthReportFormat = "json" | "csv" | "html" | "pdf";

export function generateReportCode(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const hex = randomBytes(3).toString("hex").toUpperCase();
  return `STK-RPT-${y}${m}${d}-${hex}`;
}

export interface GeneratedHealthReportPayload {
  reportCode: string;
  reportTitle: string;
  generatedAtIso: string;
  timezone: string;
  appVersion: string;
  environment: string;
  auditScope: string;
  checksExecuted: number;
  checksPassed: number;
  checksFailed: number;
  warningsCount: number;
  notTestedCount: number;
  overallScore: number;
  readinessStatus: HealthScoreSummary["readinessStatus"];
  disclaimer: string;
  results: HealthCheckResult[];
}

export function buildHealthReportPayload(params: {
  reportType: string;
  scope: string;
  results: HealthCheckResult[];
  summary: HealthScoreSummary;
}): GeneratedHealthReportPayload {
  const now = new Date();
  return {
    reportCode: generateReportCode(now),
    reportTitle: params.reportType,
    generatedAtIso: now.toISOString(),
    timezone: "UTC (ISO-8601)",
    appVersion: "0.1.0",
    environment: process.env.NODE_ENV || "production",
    auditScope: params.scope,
    checksExecuted: params.summary.totalChecks,
    checksPassed: params.summary.healthyCount,
    checksFailed: params.summary.criticalCount + params.summary.degradedCount,
    warningsCount: params.summary.warningCount + params.summary.notConfiguredCount,
    notTestedCount: params.results.filter((r) => r.status === "UNKNOWN").length,
    overallScore: params.summary.overallScore,
    readinessStatus: params.summary.readinessStatus,
    disclaimer:
      "Internal operational diagnostics report issued by STARKVEN Technologies based strictly on executed automated checks. This is not an independent compliance certification or third-party penetration test certificate.",
    results: params.results,
  };
}

export function renderHealthReportCsv(payload: GeneratedHealthReportPayload): string {
  const headers = [
    "ReportCode",
    "GeneratedAt",
    "CheckID",
    "Category",
    "Name",
    "Status",
    "Severity",
    "DurationMs",
    "ExpectedResult",
    "ActualResult",
    "EvidenceRef",
    "Remediation",
  ];
  const lines = [headers.join(",")];
  for (const r of payload.results) {
    lines.push(
      [
        escapeCsvCell(payload.reportCode),
        escapeCsvCell(payload.generatedAtIso),
        escapeCsvCell(r.checkId),
        escapeCsvCell(r.category),
        escapeCsvCell(r.name),
        escapeCsvCell(r.status),
        escapeCsvCell(r.severity),
        escapeCsvCell(String(r.durationMs)),
        escapeCsvCell(r.expectedResult),
        escapeCsvCell(r.actualResult),
        escapeCsvCell(r.evidenceRef),
        escapeCsvCell(r.remediation),
      ].join(",")
    );
  }
  return "\uFEFF" + lines.join("\r\n");
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderHealthReportHtml(payload: GeneratedHealthReportPayload): string {
  const rows = payload.results
    .map(
      (r) => `
      <tr>
        <td><code>${esc(r.checkId)}</code></td>
        <td>${esc(r.category)}</td>
        <td><strong>${esc(r.name)}</strong><br/><small>${esc(r.description)}</small></td>
        <td><strong>${esc(r.status)}</strong></td>
        <td>${esc(r.severity)}</td>
        <td>${esc(r.actualResult)}</td>
        <td>${esc(r.remediation)}</td>
      </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(payload.reportTitle)} — ${esc(payload.reportCode)}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111018; margin: 32px; line-height: 1.5; }
    .hdr { background: #111018; color: #fff; padding: 20px 24px; border-radius: 10px; }
    .meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 18px 0; background: #faf9fe; padding: 14px; border: 1px solid #e6e4f0; border-radius: 8px; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 16px; }
    th, td { border: 1px solid #e6e4f0; padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #f4f0ff; color: #6d28d9; }
    .note { margin-top: 18px; font-size: 11px; color: #4a4958; }
  </style>
</head>
<body>
  <div class="hdr">
    <p style="margin:0;font-size:11px;letter-spacing:0.12em;color:#c4b5fd;">STARKVEN TECHNOLOGIES — HEALTH INTELLIGENCE CENTRE</p>
    <h1 style="margin:6px 0 0;font-size:20px;">${esc(payload.reportTitle)}</h1>
  </div>
  <div class="meta">
    <div><strong>Report ID:</strong> ${esc(payload.reportCode)}</div>
    <div><strong>Generated:</strong> ${esc(payload.generatedAtIso)}</div>
    <div><strong>Environment:</strong> ${esc(payload.environment)} (v${esc(payload.appVersion)})</div>
    <div><strong>Overall Score:</strong> ${payload.overallScore}/100</div>
    <div><strong>Readiness Gate:</strong> ${esc(payload.readinessStatus)}</div>
    <div><strong>Counts:</strong> ${payload.checksPassed} Passed · ${payload.checksFailed} Failed · ${payload.warningsCount} Warnings</div>
  </div>
  <table>
    <thead>
      <tr><th>Check ID</th><th>Category</th><th>Check</th><th>Status</th><th>Severity</th><th>Actual Result</th><th>Remediation</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="note">${esc(payload.disclaimer)}</p>
</body>
</html>`;
}

export async function renderHealthReportPdf(payload: GeneratedHealthReportPayload): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595.28, 841.89]);
  const margin = 42;
  let y = 800;

  page.drawRectangle({ x: margin, y: y - 48, width: 511, height: 52, color: rgb(0.067, 0.063, 0.094) });
  page.drawText("STARKVEN TECHNOLOGIES — HEALTH REPORT", {
    x: margin + 12,
    y: y - 20,
    size: 12,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(`${payload.reportTitle} | ${payload.reportCode}`, {
    x: margin + 12,
    y: y - 36,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.8, 0.76, 0.95),
  });
  y -= 68;

  const summaryLines = [
    `Generated: ${payload.generatedAtIso} | Environment: ${payload.environment} | Version: ${payload.appVersion}`,
    `Readiness Gate: ${payload.readinessStatus} | Weighted Score: ${payload.overallScore}/100`,
    `Checks: ${payload.checksExecuted} executed, ${payload.checksPassed} passed, ${payload.checksFailed} failed, ${payload.warningsCount} warnings`,
  ];
  for (const line of summaryLines) {
    page.drawText(line.replace(/[^\x20-\x7E]/g, " "), {
      x: margin,
      y,
      size: 9,
      font: fontBold,
      color: rgb(0.067, 0.063, 0.094),
    });
    y -= 14;
  }
  y -= 8;

  let activePage = page;
  for (const r of payload.results) {
    if (y < 70) {
      activePage = doc.addPage([595.28, 841.89]);
      y = 800;
    }
    const line = `[${r.checkId}] ${r.status} (${r.severity}) - ${r.name}: ${r.actualResult}`
      .replace(/[^\x20-\x7E]/g, " ")
      .slice(0, 96);
    activePage.drawText(line, {
      x: margin,
      y,
      size: 8,
      font: fontRegular,
      color: r.status === "CRITICAL" ? rgb(0.7, 0.1, 0.15) : rgb(0.15, 0.15, 0.2),
    });
    y -= 13;
  }

  activePage.drawText(payload.disclaimer.slice(0, 110), {
    x: margin,
    y: 34,
    size: 7.5,
    font: fontRegular,
    color: rgb(0.35, 0.35, 0.42),
  });
  return doc.save();
}
