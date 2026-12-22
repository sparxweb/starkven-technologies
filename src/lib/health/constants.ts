export type HealthStatus =
  | "HEALTHY"
  | "WARNING"
  | "DEGRADED"
  | "CRITICAL"
  | "UNKNOWN"
  | "NOT_CONFIGURED";

export type HealthSeverity = "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type HealthCategory =
  | "app"
  | "database"
  | "security"
  | "auth"
  | "payment"
  | "storage"
  | "email"
  | "seo"
  | "accessibility"
  | "performance";

export type AuditSuiteScope =
  | "quick"
  | "full"
  | "security"
  | "database"
  | "performance"
  | "auth"
  | "payment"
  | "seo"
  | "accessibility";

export interface HealthCheckResult {
  checkId: string;
  category: HealthCategory;
  name: string;
  description: string;
  executionMethod: string;
  expectedResult: string;
  actualResult: string;
  status: HealthStatus;
  severity: HealthSeverity;
  durationMs: number;
  evidenceRef: string;
  errorRedacted: string | null;
  remediation: string;
  checkVersion: string;
  executedAt: string;
}

export interface HealthScoreSummary {
  overallScore: number;
  readinessStatus:
    | "READY FOR PRODUCTION"
    | "READY WITH ACCEPTED RISKS"
    | "NOT READY FOR PRODUCTION";
  criticalCount: number;
  warningCount: number;
  degradedCount: number;
  healthyCount: number;
  notConfiguredCount: number;
  totalChecks: number;
  categoryWeights: Record<string, number>;
  criticalFindings: HealthCheckResult[];
}

export const SCHEDULED_CHECK_CADENCES: ReadonlyArray<{
  id: string;
  name: string;
  frequency: string;
  scope: AuditSuiteScope;
  note: string;
}> = [
  {
    id: "sched-availability",
    name: "Basic application & critical API availability",
    frequency: "Every 5 minutes",
    scope: "quick",
    note: "Requires external cron trigger (/api/cron/health)",
  },
  {
    id: "sched-db-conn",
    name: "Database connectivity & latency",
    frequency: "Every 5 minutes",
    scope: "database",
    note: "Non-destructive SELECT check",
  },
  {
    id: "sched-errors",
    name: "Error and failure summary",
    frequency: "Every 15 minutes",
    scope: "quick",
    note: "Checks incident & email failure counters",
  },
  {
    id: "sched-auth",
    name: "Authentication & RBAC smoke test",
    frequency: "Every 30 minutes",
    scope: "auth",
    note: "Verifies server-side guards",
  },
  {
    id: "sched-storage",
    name: "Storage accessibility (`payment-assets`)",
    frequency: "Every 30 minutes",
    scope: "full",
    note: "Verifies private bucket reachability",
  },
  {
    id: "sched-email",
    name: "Email provider health",
    frequency: "Every 30 minutes",
    scope: "full",
    note: "Checks Resend domain & mode",
  },
  {
    id: "sched-payment",
    name: "Payment & receipt configuration",
    frequency: "Every 1 hour",
    scope: "payment",
    note: "Verifies Google Form URL & CSPRNG receipt signing",
  },
  {
    id: "sched-security",
    name: "Security configuration audit",
    frequency: "Daily",
    scope: "security",
    note: "Verifies CSP, RBAC, isolation & secrets",
  },
  {
    id: "sched-seo-a11y",
    name: "SEO & WCAG accessibility checks",
    frequency: "Weekly",
    scope: "seo",
    note: "Verifies canonical URLs & 4-locale i18n RTL",
  },
  {
    id: "sched-full",
    name: "Full production readiness audit",
    frequency: "Weekly",
    scope: "full",
    note: "Runs all 12 diagnostic checks",
  },
];

const CATEGORY_WEIGHTS: Record<string, number> = {
  security: 0.3,
  database: 0.25,
  payment: 0.2,
  auth: 0.15,
  operations: 0.1,
};

function statusToPoints(status: HealthStatus): number {
  switch (status) {
    case "HEALTHY":
      return 100;
    case "WARNING":
    case "NOT_CONFIGURED":
      return 65;
    case "DEGRADED":
      return 35;
    case "CRITICAL":
    case "UNKNOWN":
    default:
      return 0;
  }
}

export function calculateWeightedHealthScore(
  results: HealthCheckResult[]
): HealthScoreSummary {
  const buckets: Record<string, number[]> = {
    security: [],
    database: [],
    payment: [],
    auth: [],
    operations: [],
  };

  let criticalCount = 0;
  let warningCount = 0;
  let degradedCount = 0;
  let healthyCount = 0;
  let notConfiguredCount = 0;
  const criticalFindings: HealthCheckResult[] = [];

  for (const r of results) {
    if (r.status === "CRITICAL") {
      criticalCount++;
      criticalFindings.push(r);
    } else if (r.status === "WARNING") warningCount++;
    else if (r.status === "DEGRADED") degradedCount++;
    else if (r.status === "HEALTHY") healthyCount++;
    else if (r.status === "NOT_CONFIGURED") notConfiguredCount++;

    const pts = statusToPoints(r.status);
    if (r.category === "security") buckets.security.push(pts);
    else if (r.category === "database") buckets.database.push(pts);
    else if (r.category === "payment") buckets.payment.push(pts);
    else if (r.category === "auth" || r.category === "app") buckets.auth.push(pts);
    else buckets.operations.push(pts);
  }

  let weightedSum = 0;
  let activeWeight = 0;
  for (const [key, weight] of Object.entries(CATEGORY_WEIGHTS)) {
    const arr = buckets[key];
    if (arr && arr.length > 0) {
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      weightedSum += avg * weight;
      activeWeight += weight;
    }
  }

  const overallScore = activeWeight > 0 ? Math.round(weightedSum / activeWeight) : 0;

  let readinessStatus: HealthScoreSummary["readinessStatus"] = "READY FOR PRODUCTION";
  if (criticalCount > 0 || degradedCount > 0) {
    readinessStatus = "NOT READY FOR PRODUCTION";
  } else if (warningCount > 0 || notConfiguredCount > 0) {
    readinessStatus = "READY WITH ACCEPTED RISKS";
  }

  return {
    overallScore,
    readinessStatus,
    criticalCount,
    warningCount,
    degradedCount,
    healthyCount,
    notConfiguredCount,
    totalChecks: results.length,
    categoryWeights: CATEGORY_WEIGHTS,
    criticalFindings,
  };
}
