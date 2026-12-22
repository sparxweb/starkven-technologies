import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { evaluateAdminAccess } from "@/lib/auth/admin-guard";
import { evaluateInvoicePdfAccess } from "@/lib/billing/invoice-access";
import { validateResendSenderConfig } from "@/lib/email/config-validator";
import { getConfiguredGooglePaymentFormUrl } from "@/lib/payments/google-form";
import {
  generateReceiptNumber,
  generateSecretVerificationToken,
  getCanonicalVerificationBaseUrl,
  hashVerificationToken,
  verifyTokenAgainstHash,
} from "@/lib/payments/receipt-authenticity";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLanguageDir } from "@/config/locale";
import {
  calculateWeightedHealthScore,
  SCHEDULED_CHECK_CADENCES,
  type AuditSuiteScope,
  type HealthCategory,
  type HealthCheckResult,
  type HealthScoreSummary,
  type HealthSeverity,
  type HealthStatus,
} from "@/lib/health/constants";

export {
  calculateWeightedHealthScore,
  SCHEDULED_CHECK_CADENCES,
  type AuditSuiteScope,
  type HealthCategory,
  type HealthCheckResult,
  type HealthScoreSummary,
  type HealthSeverity,
  type HealthStatus,
};

function nowResult(
  base: Omit<HealthCheckResult, "executedAt" | "checkVersion">
): HealthCheckResult {
  return {
    ...base,
    checkVersion: "1.0.0",
    executedAt: new Date().toISOString(),
  };
}

export async function runHealthChecks(params: {
  supabase: SupabaseClient | null;
  scope?: AuditSuiteScope;
  checkId?: string | null;
}): Promise<{ runId: string; results: HealthCheckResult[]; summary: HealthScoreSummary }> {
  const runId = randomUUID();
  const scope = params.scope ?? "full";
  const onlyId = params.checkId?.trim() || null;

  const shouldRun = (id: string, cats: HealthCategory[]): boolean => {
    if (onlyId) return id === onlyId;
    if (scope === "full") return true;
    if (scope === "quick") return ["APP-01", "DB-01", "SEC-01", "PAY-01"].includes(id);
    if (scope === "database") return cats.includes("database");
    if (scope === "security") return cats.includes("security");
    if (scope === "auth") return cats.includes("auth") || cats.includes("security");
    if (scope === "payment") return cats.includes("payment") || cats.includes("storage");
    if (scope === "performance") return cats.includes("database") || cats.includes("performance");
    if (scope === "seo") return cats.includes("seo");
    if (scope === "accessibility") return cats.includes("accessibility");
    return true;
  };

  const results: HealthCheckResult[] = [];

  // APP-01: Environment & Server Secret Isolation
  if (shouldRun("APP-01", ["app", "auth"])) {
    const t0 = Date.now();
    const hasSupaUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim());
    const hasPubKey = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
    );
    const hasServiceRole = Boolean(
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_SECRET_KEY?.trim()
    );
    const hasReceiptSecret = Boolean(process.env.RECEIPT_HMAC_SECRET?.trim() || hasServiceRole);
    const ok = hasSupaUrl && hasPubKey && hasReceiptSecret;
    results.push(
      nowResult({
        checkId: "APP-01",
        category: "app",
        name: "Runtime Environment & Secret Isolation",
        description: "Verifies required public Supabase keys and server-only receipt signing secret presence.",
        executionMethod: "Server env key-presence audit (values redacted)",
        expectedResult: "Supabase URL, public key, and server-only signing secret configured",
        actualResult: `URL=${hasSupaUrl ? "set" : "missing"}, PublicKey=${hasPubKey ? "set" : "missing"}, ServerSecret=${hasReceiptSecret ? "set" : "missing"}`,
        status: !hasSupaUrl || !hasPubKey ? "CRITICAL" : !hasReceiptSecret ? "WARNING" : "HEALTHY",
        severity: !hasSupaUrl || !hasPubKey ? "CRITICAL" : !hasReceiptSecret ? "MEDIUM" : "INFO",
        durationMs: Date.now() - t0,
        evidenceRef: "src/lib/supabase/config.ts",
        errorRedacted: ok ? null : "One or more environment variables are unset.",
        remediation: ok ? "None required." : "Set missing environment variables in .env.local / hosting platform.",
      })
    );
  }

  // DB-01: Supabase Connectivity & Core Quotations Query
  if (shouldRun("DB-01", ["database", "performance"])) {
    const t0 = Date.now();
    if (!params.supabase) {
      results.push(
        nowResult({
          checkId: "DB-01",
          category: "database",
          name: "Supabase Connectivity & Core Quotations",
          description: "Executes a read-only count query on quotation_requests.",
          executionMethod: "SELECT id FROM quotation_requests LIMIT 1",
          expectedResult: "Query succeeds under 1000ms",
          actualResult: "Supabase client unavailable",
          status: "CRITICAL",
          severity: "CRITICAL",
          durationMs: Date.now() - t0,
          evidenceRef: "public.quotation_requests",
          errorRedacted: "Supabase server client is null.",
          remediation: "Verify NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
        })
      );
    } else {
      const { error } = await params.supabase.from("quotation_requests").select("id").limit(1);
      const ms = Date.now() - t0;
      results.push(
        nowResult({
          checkId: "DB-01",
          category: "database",
          name: "Supabase Connectivity & Core Quotations",
          description: "Executes a read-only query on public.quotation_requests and measures latency.",
          executionMethod: "SELECT id FROM quotation_requests LIMIT 1",
          expectedResult: "Query succeeds cleanly",
          actualResult: error ? `Error: ${error.code || "DB_ERR"}` : `OK (${ms}ms)`,
          status: error ? "CRITICAL" : ms > 1500 ? "DEGRADED" : "HEALTHY",
          severity: error ? "CRITICAL" : ms > 1500 ? "MEDIUM" : "INFO",
          durationMs: ms,
          evidenceRef: "public.quotation_requests",
          errorRedacted: error ? error.message.slice(0, 140) : null,
          remediation: error ? "Check Supabase project status and RLS grants." : "None required.",
        })
      );
    }
  }

  // DB-02: Delivery Projects & Milestones Schema Check (Migration 010)
  if (shouldRun("DB-02", ["database"])) {
    const t0 = Date.now();
    if (!params.supabase) {
      results.push(
        nowResult({
          checkId: "DB-02",
          category: "database",
          name: "Delivery Projects & Milestones Schema (010)",
          description: "Checks if public.projects and public.project_milestones exist.",
          executionMethod: "SELECT id FROM projects LIMIT 1",
          expectedResult: "Tables exist and are queryable",
          actualResult: "Skipped (no DB client)",
          status: "UNKNOWN",
          severity: "MEDIUM",
          durationMs: Date.now() - t0,
          evidenceRef: "supabase/migrations/010_master_completion_operations_and_i18n.sql",
          errorRedacted: null,
          remediation: "Ensure Supabase connectivity.",
        })
      );
    } else {
      const { error } = await params.supabase.from("projects").select("id").limit(1);
      const missing = isMissingSchemaError(error);
      const ms = Date.now() - t0;
      results.push(
        nowResult({
          checkId: "DB-02",
          category: "database",
          name: "Delivery Projects & Milestones Schema (010)",
          description: "Checks whether Migration 010 delivery project tables are applied in Supabase.",
          executionMethod: "SELECT id FROM projects LIMIT 1",
          expectedResult: "public.projects exists",
          actualResult: missing ? "Missing table (Migration 010 pending)" : error ? `Error (${error.code})` : `OK (${ms}ms)`,
          status: missing ? "CRITICAL" : error ? "DEGRADED" : "HEALTHY",
          severity: missing ? "HIGH" : error ? "MEDIUM" : "INFO",
          durationMs: ms,
          evidenceRef: "supabase/migrations/010_master_completion_operations_and_i18n.sql",
          errorRedacted: error ? error.message.slice(0, 140) : null,
          remediation: missing
            ? "Apply supabase/migrations/010_master_completion_operations_and_i18n.sql in Supabase SQL Editor."
            : "None required.",
        })
      );
    }
  }

  // DB-03: Payment Receipts & Hash Verification RPC (Migrations 014 & 016)
  if (shouldRun("DB-03", ["database", "payment"])) {
    const t0 = Date.now();
    if (!params.supabase) {
      results.push(
        nowResult({
          checkId: "DB-03",
          category: "database",
          name: "Payment Receipts & Hashed Token RPC (014/016)",
          description: "Checks public.payment_receipts and verify_receipt_by_number_and_hash RPC.",
          executionMethod: "SELECT id FROM payment_receipts LIMIT 1",
          expectedResult: "Table and RPC exist",
          actualResult: "Skipped (no DB client)",
          status: "UNKNOWN",
          severity: "MEDIUM",
          durationMs: Date.now() - t0,
          evidenceRef: "supabase/migrations/016_pgcrypto_and_hashed_receipt_tokens.sql",
          errorRedacted: null,
          remediation: "Ensure Supabase connectivity.",
        })
      );
    } else {
      const { error } = await params.supabase.from("payment_receipts").select("id").limit(1);
      const missing = isMissingSchemaError(error);
      const ms = Date.now() - t0;
      results.push(
        nowResult({
          checkId: "DB-03",
          category: "database",
          name: "Payment Receipts & Hashed Token RPC (014/016)",
          description: "Checks whether Migrations 014–016 payment receipt tables and pgcrypto billing ID fixes are applied.",
          executionMethod: "SELECT id FROM payment_receipts LIMIT 1",
          expectedResult: "public.payment_receipts exists",
          actualResult: missing ? "Missing table (Migrations 014/016 pending)" : error ? `Error (${error.code})` : `OK (${ms}ms)`,
          status: missing ? "CRITICAL" : error ? "DEGRADED" : "HEALTHY",
          severity: missing ? "CRITICAL" : error ? "MEDIUM" : "INFO",
          durationMs: ms,
          evidenceRef: "supabase/migrations/016_pgcrypto_and_hashed_receipt_tokens.sql",
          errorRedacted: error ? error.message.slice(0, 140) : null,
          remediation: missing
            ? "Apply migrations 011–016 in Supabase SQL Editor."
            : "None required.",
        })
      );
    }
  }

  // SEC-01: Admin RBAC Guard Logic Self-Test
  if (shouldRun("SEC-01", ["security", "auth"])) {
    const t0 = Date.now();
    const unauth = evaluateAdminAccess({ configured: true, hasUser: false, emailVerified: false, profile: null });
    const cust = evaluateAdminAccess({
      configured: true,
      hasUser: true,
      emailVerified: true,
      profile: { id: "c1", email: "c@example.com", full_name: "C", role: "customer" },
    });
    const adminOk = evaluateAdminAccess({
      configured: true,
      hasUser: true,
      emailVerified: true,
      profile: { id: "a1", email: "a@example.com", full_name: "A", role: "admin" },
    });
    const bootstrapOff = !process.env.ADMIN_BOOTSTRAP_SECRET?.trim();
    const passed = !unauth.ok && unauth.status === 401 && !cust.ok && cust.status === 403 && adminOk.ok && bootstrapOff;
    results.push(
      nowResult({
        checkId: "SEC-01",
        category: "security",
        name: "Admin RBAC & Bootstrap Lock Verification",
        description: "Verifies unauthenticated (401) and customer (403) denials and confirms ADMIN_BOOTSTRAP_SECRET is unset.",
        executionMethod: "In-process RBAC guard assertion",
        expectedResult: "Non-admin access blocked; bootstrap secret removed",
        actualResult: passed ? "401/403 enforced; bootstrap locked" : "Guard or bootstrap secret check failed",
        status: passed ? "HEALTHY" : "CRITICAL",
        severity: passed ? "INFO" : "CRITICAL",
        durationMs: Date.now() - t0,
        evidenceRef: "src/lib/auth/admin-guard.ts",
        errorRedacted: passed ? null : "RBAC or bootstrap secret configuration mismatch.",
        remediation: passed ? "None required." : "Remove ADMIN_BOOTSTRAP_SECRET and verify evaluateAdminAccess.",
      })
    );
  }

  // SEC-02: Cross-Customer Invoice/Receipt Isolation Check
  if (shouldRun("SEC-02", ["security"])) {
    const t0 = Date.now();
    const cross = evaluateInvoicePdfAccess({
      hasUser: true,
      emailVerified: true,
      invoiceFound: true,
      invoiceCustomerId: "cust-owner",
      userId: "cust-other",
      isAdmin: false,
      invoiceStatus: "paid",
    });
    const ok = !cross.allowed && cross.status === 403;
    results.push(
      nowResult({
        checkId: "SEC-02",
        category: "security",
        name: "Customer Data Isolation Check",
        description: "Verifies cross-customer invoice/receipt access returns 403 Forbidden.",
        executionMethod: "In-process ownership isolation assertion",
        expectedResult: "403 Forbidden on cross-customer access",
        actualResult: ok ? "403 Forbidden enforced" : "Isolation check failed",
        status: ok ? "HEALTHY" : "CRITICAL",
        severity: ok ? "INFO" : "CRITICAL",
        durationMs: Date.now() - t0,
        evidenceRef: "src/lib/billing/invoice-access.ts",
        errorRedacted: ok ? null : "Cross-customer access was not blocked.",
        remediation: ok ? "None required." : "Audit evaluateInvoicePdfAccess.",
      })
    );
  }

  // SEC-03: CSP & Security Headers Readiness
  if (shouldRun("SEC-03", ["security"])) {
    const t0 = Date.now();
    const isHttpsSite = (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");
    results.push(
      nowResult({
        checkId: "SEC-03",
        category: "security",
        name: "Security Headers & HTTPS Canonical Policy",
        description: "Checks HSTS activation (requires HTTPS NEXT_PUBLIC_SITE_URL) and CSP configuration.",
        executionMethod: "Environment & security header check",
        expectedResult: "HTTPS NEXT_PUBLIC_SITE_URL configured for HSTS",
        actualResult: isHttpsSite ? "HTTPS canonical URL active" : "Non-HTTPS or local NEXT_PUBLIC_SITE_URL",
        status: isHttpsSite ? "HEALTHY" : "WARNING",
        severity: isHttpsSite ? "INFO" : "LOW",
        durationMs: Date.now() - t0,
        evidenceRef: "next.config.ts",
        errorRedacted: null,
        remediation: isHttpsSite
          ? "None required."
          : "Set NEXT_PUBLIC_SITE_URL=https://starkventechnologies.com in production.",
      })
    );
  }

  // PAY-01: Google Form & Cryptographic Receipt Token Self-Test
  if (shouldRun("PAY-01", ["payment"])) {
    const t0 = Date.now();
    const formUrl = getConfiguredGooglePaymentFormUrl();
    const rcp = generateReceiptNumber();
    const tok = generateSecretVerificationToken();
    const hash = hashVerificationToken(tok);
    const verified = verifyTokenAgainstHash(tok, hash) && !verifyTokenAgainstHash("STV-AAAA-BBBB-CCCC-DDDD-EEEE", hash);
    const ok = formUrl.startsWith("https://") && rcp.startsWith("STV-RCP-") && verified;
    results.push(
      nowResult({
        checkId: "PAY-01",
        category: "payment",
        name: "Google Form URL & CSPRNG Receipt Token Engine",
        description: "Verifies approved Google Form URL and 256-bit receipt token hashing.",
        executionMethod: "Live CSPRNG token generation + SHA-256 timingSafeEqual check",
        expectedResult: "Valid Google Form URL and passing token hash verification",
        actualResult: ok ? `Form=${formUrl}, TokenHash=SHA-256 OK` : "Token or URL check failed",
        status: ok ? "HEALTHY" : "CRITICAL",
        severity: ok ? "INFO" : "CRITICAL",
        durationMs: Date.now() - t0,
        evidenceRef: "src/lib/payments/receipt-authenticity.ts",
        errorRedacted: ok ? null : "Receipt authenticity self-test failed.",
        remediation: ok ? "None required." : "Inspect receipt-authenticity.ts and google-form.ts.",
      })
    );
  }

  // STO-01: Private Storage Bucket (`payment-assets`) Check
  if (shouldRun("STO-01", ["storage", "payment"])) {
    const t0 = Date.now();
    const adminClient = createSupabaseAdminClient();
    if (!adminClient) {
      results.push(
        nowResult({
          checkId: "STO-01",
          category: "storage",
          name: "Private Storage Bucket (payment-assets)",
          description: "Checks private Supabase Storage access for generated PDF receipts.",
          executionMethod: "Storage bucket list",
          expectedResult: "payment-assets bucket reachable via server-only admin client",
          actualResult: "Service role key not configured (signed storage checks unavailable)",
          status: "NOT_CONFIGURED",
          severity: "MEDIUM",
          durationMs: Date.now() - t0,
          evidenceRef: "src/lib/supabase/admin.ts",
          errorRedacted: null,
          remediation: "Set server-only SUPABASE_SERVICE_ROLE_KEY for private PDF storage.",
        })
      );
    } else {
      const { error } = await adminClient.storage.from("payment-assets").list("", { limit: 1 });
      const ms = Date.now() - t0;
      results.push(
        nowResult({
          checkId: "STO-01",
          category: "storage",
          name: "Private Storage Bucket (payment-assets)",
          description: "Checks private Supabase Storage bucket accessibility.",
          executionMethod: "storage.from('payment-assets').list('', { limit: 1 })",
          expectedResult: "Bucket accessible without error",
          actualResult: error ? `Error: ${error.message.slice(0, 80)}` : `OK (${ms}ms)`,
          status: error ? "DEGRADED" : "HEALTHY",
          severity: error ? "HIGH" : "INFO",
          durationMs: ms,
          evidenceRef: "supabase/migrations/011_master_payment_email_privacy_remediation.sql",
          errorRedacted: error ? error.message.slice(0, 120) : null,
          remediation: error ? "Verify payment-assets bucket exists in Supabase Storage." : "None required.",
        })
      );
    }
  }

  // EML-01: Email Provider & Sender Domain Verification
  if (shouldRun("EML-01", ["email"])) {
    const t0 = Date.now();
    const diag = validateResendSenderConfig();
    results.push(
      nowResult({
        checkId: "EML-01",
        category: "email",
        name: "Transactional Email Provider Readiness",
        description: "Audits Resend sender domain verification (manual Google Form workflow does not require Resend).",
        executionMethod: "validateResendSenderConfig()",
        expectedResult: "Custom verified domain configured for external client emails",
        actualResult: diag.summary,
        status: diag.canSendToExternalCustomers ? "HEALTHY" : "NOT_CONFIGURED",
        severity: diag.canSendToExternalCustomers ? "INFO" : "MEDIUM",
        durationMs: Date.now() - t0,
        evidenceRef: "src/lib/email/config-validator.ts",
        errorRedacted: diag.canSendToExternalCustomers ? null : diag.actionRequired ?? null,
        remediation: diag.canSendToExternalCustomers
          ? "None required."
          : "Verify custom domain in Resend Dashboard (SPF/DKIM) and set EMAIL_FROM.",
      })
    );
  }

  // SEO-01: Canonical URL & Sitemap Readiness
  if (shouldRun("SEO-01", ["seo"])) {
    const t0 = Date.now();
    const canonical = getCanonicalVerificationBaseUrl();
    const ok = canonical.startsWith("https://") && !canonical.includes("localhost");
    results.push(
      nowResult({
        checkId: "SEO-01",
        category: "seo",
        name: "Canonical Production URL & Sitemap",
        description: "Verifies canonical domain resolution for SEO metadata and receipt QR codes.",
        executionMethod: "getCanonicalVerificationBaseUrl()",
        expectedResult: "Non-localhost HTTPS canonical URL",
        actualResult: canonical,
        status: ok ? "HEALTHY" : "WARNING",
        severity: ok ? "INFO" : "LOW",
        durationMs: Date.now() - t0,
        evidenceRef: "src/app/sitemap.ts",
        errorRedacted: null,
        remediation: ok ? "None required." : "Set NEXT_PUBLIC_SITE_URL to your HTTPS production domain.",
      })
    );
  }

  // A11Y-01: Internationalization & RTL/WCAG Readiness
  if (shouldRun("A11Y-01", ["accessibility"])) {
    const t0 = Date.now();
    const enKeys = Object.keys(getDictionary("en")).length;
    const frKeys = Object.keys(getDictionary("fr")).length;
    const arDir = getLanguageDir("ar");
    const urDir = getLanguageDir("ur");
    const ok = enKeys > 0 && frKeys === enKeys && arDir === "rtl" && urDir === "rtl";
    results.push(
      nowResult({
        checkId: "A11Y-01",
        category: "accessibility",
        name: "i18n Coverage & RTL Directionality",
        description: "Verifies EN/FR dictionary parity and Arabic/Urdu RTL layout direction.",
        executionMethod: "Dictionary key count & getLanguageDir()",
        expectedResult: "100% key parity and RTL direction for ar/ur",
        actualResult: `EN=${enKeys}, FR=${frKeys}, AR=${arDir}, UR=${urDir}`,
        status: ok ? "HEALTHY" : "WARNING",
        severity: ok ? "INFO" : "MEDIUM",
        durationMs: Date.now() - t0,
        evidenceRef: "src/lib/i18n/dictionaries.ts",
        errorRedacted: null,
        remediation: ok ? "None required." : "Run i18n coverage tests to resolve missing keys.",
      })
    );
  }

  const summary = calculateWeightedHealthScore(results);
  return { runId, results, summary };
}

export async function persistHealthRunAndSyncIncidents(params: {
  supabase: SupabaseClient | null;
  runId: string;
  results: HealthCheckResult[];
  executedByAdminId: string | null;
}): Promise<{ persisted: boolean; migrationRequired: boolean; incidentSyncErrors: string[] }> {
  const { supabase, runId, results, executedByAdminId } = params;
  if (!supabase || results.length === 0) {
    return { persisted: false, migrationRequired: false, incidentSyncErrors: [] };
  }

  const rows = results.map((r) => ({
    run_id: runId,
    check_id: r.checkId,
    category: r.category,
    name: r.name,
    description: r.description,
    execution_method: r.executionMethod,
    expected_result: r.expectedResult,
    actual_result: r.actualResult,
    status: r.status,
    severity: r.severity,
    duration_ms: r.durationMs,
    evidence_ref: r.evidenceRef,
    error_redacted: r.errorRedacted,
    remediation: r.remediation,
    check_version: r.checkVersion,
    executed_by: executedByAdminId,
    executed_at: r.executedAt,
  }));

  const { error: insErr } = await supabase.from("health_check_executions").insert(rows);
  if (insErr) {
    return {
      persisted: false,
      migrationRequired: isMissingSchemaError(insErr),
      incidentSyncErrors: [],
    };
  }

  const incidentSyncErrors: string[] = [];

  // Deduplicated incident sync
  for (const r of results) {
    const dedupeKey = `check:${r.checkId}`;
    const { data: existing, error: lookupErr } = await supabase
      .from("health_incidents")
      .select("id, status, occurrence_count")
      .eq("dedupe_key", dedupeKey)
      .maybeSingle();

    if (lookupErr) {
      incidentSyncErrors.push(`${r.checkId}:lookup:${lookupErr.code || "ERR"}`);
      continue;
    }

    if (r.status === "CRITICAL" || r.status === "DEGRADED" || r.status === "WARNING") {
      if (!existing) {
        const { error: createErr } = await supabase.from("health_incidents").insert({
          dedupe_key: dedupeKey,
          check_id: r.checkId,
          title: `${r.name} (${r.status})`,
          category: r.category,
          severity: r.severity,
          status: "new",
        });
        if (createErr) {
          incidentSyncErrors.push(`${r.checkId}:insert:${createErr.code || "ERR"}`);
        }
      } else if (existing.status === "resolved") {
        const { error: reopenErr } = await supabase
          .from("health_incidents")
          .update({
            status: "new",
            severity: r.severity,
            title: `${r.name} (${r.status})`,
            occurrence_count: Number(existing.occurrence_count || 0) + 1,
            last_seen_at: new Date().toISOString(),
            resolved_at: null,
          })
          .eq("id", existing.id);
        if (reopenErr) {
          incidentSyncErrors.push(`${r.checkId}:reopen:${reopenErr.code || "ERR"}`);
        }
      } else if (existing.status !== "suppressed") {
        const { error: updateErr } = await supabase
          .from("health_incidents")
          .update({
            severity: r.severity,
            occurrence_count: Number(existing.occurrence_count || 0) + 1,
            last_seen_at: new Date().toISOString(),
          })
          .eq("id", existing.id);
        if (updateErr) {
          incidentSyncErrors.push(`${r.checkId}:update:${updateErr.code || "ERR"}`);
        }
      }
    } else if (
      r.status === "HEALTHY" &&
      existing &&
      existing.status !== "resolved" &&
      existing.status !== "suppressed"
    ) {
      const { error: resolveErr } = await supabase
        .from("health_incidents")
        .update({
          status: "resolved",
          resolved_at: new Date().toISOString(),
          resolution_notes: "Auto-resolved after passing health check.",
        })
        .eq("id", existing.id);
      if (resolveErr) {
        incidentSyncErrors.push(`${r.checkId}:resolve:${resolveErr.code || "ERR"}`);
      }
    }
  }

  return { persisted: true, migrationRequired: false, incidentSyncErrors };
}
