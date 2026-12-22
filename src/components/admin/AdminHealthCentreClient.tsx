"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FileBarChart,
  RefreshCw,
  Search,
  ShieldAlert,
} from "lucide-react";
import {
  calculateWeightedHealthScore,
  SCHEDULED_CHECK_CADENCES,
  type AuditSuiteScope,
  type HealthCheckResult,
  type HealthScoreSummary,
} from "@/lib/health/constants";

export interface HealthIncidentView {
  id: string;
  check_id: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  suppression_reason: string | null;
  resolution_notes: string | null;
  occurrence_count: number;
  first_seen_at: string;
  last_seen_at: string;
}

interface AdminHealthCentreClientProps {
  initialRunId: string;
  initialResults: HealthCheckResult[];
  initialSummary: HealthScoreSummary;
  initialIncidents: HealthIncidentView[];
  migration017Pending: boolean;
}

const AUDIT_TRIGGERS: Array<{ scope: AuditSuiteScope; label: string }> = [
  { scope: "quick", label: "Run Quick Health Check" },
  { scope: "full", label: "Run Full Health Audit" },
  { scope: "security", label: "Run Security Audit" },
  { scope: "database", label: "Run Database Audit" },
  { scope: "auth", label: "Run Authentication Audit" },
  { scope: "payment", label: "Run Payment Workflow Audit" },
  { scope: "performance", label: "Run Performance Audit" },
  { scope: "seo", label: "Run SEO Audit" },
  { scope: "accessibility", label: "Run Accessibility Audit" },
];

function statusBadgeClass(status: string): string {
  switch (status) {
    case "HEALTHY":
      return "border-emerald-300 bg-emerald-50 text-emerald-900";
    case "WARNING":
    case "NOT_CONFIGURED":
      return "border-amber-300 bg-amber-50 text-amber-900";
    case "DEGRADED":
      return "border-orange-300 bg-orange-50 text-orange-900";
    case "CRITICAL":
      return "border-rose-300 bg-rose-50 text-rose-900";
    default:
      return "border-slate-300 bg-slate-100 text-slate-800";
  }
}

export function AdminHealthCentreClient({
  initialRunId,
  initialResults,
  initialSummary,
  initialIncidents,
  migration017Pending,
}: AdminHealthCentreClientProps) {
  const router = useRouter();
  const [runId, setRunId] = useState(initialRunId);
  const [results, setResults] = useState<HealthCheckResult[]>(initialResults);
  const [summary, setSummary] = useState<HealthScoreSummary>(initialSummary);
  const [runningScope, setRunningScope] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [incidentBusy, setIncidentBusy] = useState<string | null>(null);

  async function triggerAudit(scope: AuditSuiteScope, checkId?: string) {
    if (runningScope) return;
    setRunningScope(checkId || scope);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/health/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, checkId }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        runId?: string;
        results?: HealthCheckResult[];
        summary?: HealthScoreSummary;
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setMsg(json.message || "Unable to run health audit.");
      } else if (json.results && json.summary) {
        if (checkId) {
          setResults((prev) => {
            const updated = prev.map(
              (item) => json.results!.find((u) => u.checkId === item.checkId) ?? item
            );
            setSummary(calculateWeightedHealthScore(updated));
            return updated;
          });
        } else {
          setResults(json.results);
          setSummary(json.summary);
        }
        if (json.runId) setRunId(json.runId);
        setMsg(
          checkId
            ? `Check ${checkId} re-executed.`
            : `Completed ${scope} audit (${json.summary.totalChecks} checks, score ${json.summary.overallScore}/100).`
        );
        router.refresh();
      }
    } catch {
      setMsg("Network error executing health check.");
    } finally {
      setRunningScope(null);
    }
  }

  async function updateIncident(
    id: string,
    status: "acknowledged" | "investigating" | "resolved" | "suppressed"
  ) {
    if (incidentBusy) return;
    let suppressionReason = "";
    if (status === "suppressed") {
      suppressionReason = window.prompt("Enter suppression reason (min 3 chars):", "") || "";
      if (suppressionReason.trim().length < 3) return;
    }
    setIncidentBusy(id);
    try {
      const res = await fetch(`/api/admin/health/incidents/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, suppressionReason: suppressionReason.trim() }),
      });
      if (res.ok) router.refresh();
    } finally {
      setIncidentBusy(null);
    }
  }

  const filteredResults = results.filter((r) => {
    if (categoryFilter !== "all" && r.category !== categoryFilter) return false;
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return (
        r.checkId.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.actualResult.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {migration017Pending ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            Running live in-memory diagnostics. Apply{" "}
            <code className="font-mono">supabase/migrations/017_website_health_intelligence_centre.sql</code>{" "}
            in Supabase SQL Editor to persist execution history, incidents, and generated report metadata.
          </p>
        </div>
      ) : null}

      {/* Prominent Critical Findings Banner (never hidden by aggregate score) */}
      {summary.criticalFindings.length > 0 ? (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 p-5 space-y-2 text-xs text-rose-950">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-rose-900">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>Critical Security / Schema Findings Active ({summary.criticalFindings.length})</span>
          </div>
          <ul className="list-disc pl-5 space-y-1">
            {summary.criticalFindings.map((f) => (
              <li key={f.checkId}>
                <strong>[{f.checkId}] {f.name}:</strong> {f.actualResult} — {f.remediation}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Top Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 text-xs">
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5">
          <p className="text-[#4A4958]">Weighted Health Score</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#111018]">
            {summary.overallScore}
            <span className="text-sm font-normal text-[#4A4958]">/100</span>
          </p>
          <p className="mt-1 font-mono text-[10px] font-bold uppercase text-[#6D28D9]">
            {summary.readinessStatus}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5">
          <p className="text-[#4A4958]">Healthy Checks</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-700">
            {summary.healthyCount} / {summary.totalChecks}
          </p>
          <p className="mt-1 text-[11px] text-[#4A4958]">Latest run: {runId.slice(0, 8)}</p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5">
          <p className="text-[#4A4958]">Critical / Degraded</p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-700">
            {summary.criticalCount + summary.degradedCount}
          </p>
          <p className="mt-1 text-[11px] text-[#4A4958]">Blocks production readiness</p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5">
          <p className="text-[#4A4958]">Warnings / Unconfigured</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-700">
            {summary.warningCount + summary.notConfiguredCount}
          </p>
          <p className="mt-1 text-[11px] text-[#4A4958]">Review before launch</p>
        </div>
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 flex flex-col justify-between">
          <div>
            <p className="text-[#4A4958]">Report Centre</p>
            <p className="mt-1 text-[11px] text-[#111018]">30 audit reports (PDF/CSV/JSON/HTML)</p>
          </div>
          <Link
            href="/admin/health/reports"
            className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#6D28D9] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#5B21B6]"
          >
            <FileBarChart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Report Centre</span>
          </Link>
        </div>
      </div>

      {/* Manual Audit Triggers */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[#111018]">Manual Health Audits</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {AUDIT_TRIGGERS.map((t) => (
            <button
              key={t.scope}
              type="button"
              disabled={Boolean(runningScope)}
              onClick={() => triggerAudit(t.scope)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-[#FAF9FE] px-3.5 py-1.5 text-xs font-semibold text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-3 w-3 ${runningScope === t.scope ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{runningScope === t.scope ? "Running..." : t.label}</span>
            </button>
          ))}
        </div>
        {msg ? <p className="text-xs font-medium text-[#6D28D9]">{msg}</p> : null}
      </div>

      {/* Detailed Check Results Table with Filters */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[#111018]">
            Diagnostic Check Results ({filteredResults.length})
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#4A4958]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search check ID or name"
                className="rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] pl-8 pr-3 py-1.5"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-2.5 py-1.5"
            >
              <option value="all">All Categories</option>
              <option value="security">Security</option>
              <option value="database">Database</option>
              <option value="payment">Payment</option>
              <option value="storage">Storage</option>
              <option value="email">Email</option>
              <option value="app">App</option>
              <option value="seo">SEO</option>
              <option value="accessibility">Accessibility</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-2.5 py-1.5"
            >
              <option value="all">All Statuses</option>
              <option value="HEALTHY">HEALTHY</option>
              <option value="WARNING">WARNING</option>
              <option value="NOT_CONFIGURED">NOT_CONFIGURED</option>
              <option value="DEGRADED">DEGRADED</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">Check ID</th>
                <th className="py-2 px-3">Name &amp; Evidence</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Actual Result</th>
                <th className="py-2 px-3">Latency</th>
                <th className="py-2 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((r) => (
                <tr key={r.checkId} className="border-b border-[#E6E4F0]/60 align-top">
                  <td className="py-2.5 pr-3 font-mono font-semibold text-[#6D28D9]">{r.checkId}</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-[#111018]">{r.name}</p>
                    <p className="text-[11px] text-[#4A4958]">{r.evidenceRef}</p>
                    {r.status !== "HEALTHY" ? (
                      <p className="mt-0.5 text-[11px] text-[#6D28D9]">Fix: {r.remediation}</p>
                    ) : null}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${statusBadgeClass(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#111018]">{r.actualResult}</td>
                  <td className="py-2.5 px-3 font-mono text-[#4A4958]">{r.durationMs}ms</td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      disabled={Boolean(runningScope)}
                      onClick={() => triggerAudit("full", r.checkId)}
                      className="rounded-full border border-[#D1CCE6] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111018] hover:border-[#6D28D9] cursor-pointer"
                    >
                      Rerun
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incidents & Alerts */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-[#111018]">
          Active &amp; Recent Incidents ({initialIncidents.length})
        </h2>
        {initialIncidents.length === 0 ? (
          <p className="flex items-center gap-1.5 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>No stored incidents recorded.</span>
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {initialIncidents.map((inc) => (
              <div
                key={inc.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3"
              >
                <div>
                  <p className="font-semibold text-[#111018]">
                    [{inc.check_id}] {inc.title} ·{" "}
                    <span className="font-mono uppercase text-[#6D28D9]">{inc.status}</span>
                  </p>
                  <p className="text-[11px] text-[#4A4958]">
                    Occurrences: {inc.occurrence_count} · Last seen:{" "}
                    {new Date(inc.last_seen_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["acknowledged", "investigating", "resolved", "suppressed"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={incidentBusy === inc.id || inc.status === st}
                      onClick={() => updateIncident(inc.id, st)}
                      className="rounded-full border border-[#D1CCE6] bg-white px-2.5 py-1 text-[10px] font-semibold capitalize text-[#111018] hover:border-[#6D28D9] disabled:opacity-40 cursor-pointer"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scheduled Checks Configuration */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-[#111018]">
          Scheduled Health Check Cadences (<code className="font-mono text-xs">/api/cron/health</code>)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">Check</th>
                <th className="py-2 px-3">Frequency</th>
                <th className="py-2 px-3">Scope</th>
                <th className="py-2 pl-3">Execution Notes</th>
              </tr>
            </thead>
            <tbody>
              {SCHEDULED_CHECK_CADENCES.map((s) => (
                <tr key={s.id} className="border-b border-[#E6E4F0]/60">
                  <td className="py-2 pr-3 font-medium text-[#111018]">{s.name}</td>
                  <td className="py-2 px-3 font-mono text-[#6D28D9]">{s.frequency}</td>
                  <td className="py-2 px-3 font-mono">{s.scope}</td>
                  <td className="py-2 pl-3 text-[#4A4958]">{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
