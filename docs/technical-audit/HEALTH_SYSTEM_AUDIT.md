# STARKVEN Technologies — Health Monitoring System Audit

**Audit Date:** 2026-12-18

---

## 1. Inspected Components

- `src/lib/health/engine.ts` (738 lines)
- `src/lib/health/reports.ts` (262 lines)
- `src/app/api/cron/health/route.ts` (43 lines)
- `src/app/api/admin/health/run/route.ts` (92 lines)
- `src/app/api/admin/health/incidents/[id]/route.ts` (84 lines)
- `src/app/api/admin/health/reports/route.ts` (137 lines)
- `src/app/admin/health/page.tsx` (56 lines)
- `src/app/admin/health/reports/page.tsx` (92 lines)
- `src/components/admin/AdminHealthCentreClient.tsx` (448 lines)
- `supabase/migrations/017_website_health_intelligence_centre.sql` (94 lines)

---

## 2. Verification Matrix (All 15 Requirements)

| # | Requirement | Status | Evidence / Notes |
|---|---|---|---|
| 1 | Health checks execute correctly | **FAILING** | Blocked at build time by `ERR-01` (`getDictionary`) & `ERR-02` (`getLocaleDirection`) in `engine.ts`. |
| 2 | Health status values consistent | **PASS** | `HealthStatus` union matches DB CHECK constraint in Migration 017 (`HEALTHY`, `WARNING`, `DEGRADED`, `CRITICAL`, `UNKNOWN`, `NOT_CONFIGURED`). |
| 3 | Incident creation works correctly | **PARTIAL** | `persistHealthRunAndSyncIncidents` inserts new incidents, but ignores `{ error }` on every insert/update (`engine.ts:695-734`). |
| 4 | Duplicate incidents handled correctly | **PASS (Design)** | Uses unique `dedupe_key = check:<checkId>` and `.maybeSingle()`. Concurrent runs could still race on INSERT if not using `ON CONFLICT`. |
| 5 | Incident occurrence counts accurate | **PARTIAL** | Increments `occurrence_count` on re-detection, but uses non-atomic read-then-write rather than an atomic DB increment. |
| 6 | Resolved incidents not incorrectly reopened | **BEHAVIOR NOTE** | `engine.ts:703-714` **reopens** resolved incidents to `"new"` if the check fails again. This is intentional regression detection, but should be explicitly documented. |
| 7 | Suppressed incidents behave correctly | **BUG** | Suppressed incidents are skipped while failing (`else if (existing.status !== "suppressed")`), **but** on recovery (`engine.ts:725`), `existing.status !== "resolved"` auto-resolves even `suppressed` incidents. |
| 8 | Database failures handled safely | **PARTIAL** | `health_check_executions` insert checks `isMissingSchemaError(insErr)`. However, `health_incidents` mutations (`engine.ts:687-734`) and `health_reports` insert (`reports/route.ts:65-82`) silently swallow errors. |
| 9 | Cron endpoints protected | **PASS (Needs Env)** | `src/app/api/cron/health/route.ts` enforces `Bearer <CRON_SECRET>` using `timingSafeEqual`. Fails closed (`401`) if `CRON_SECRET` is unset (currently missing in `.env.local` and `.env.example`). |
| 10 | Admin health data restricted to admins | **PASS** | All `/api/admin/health/*` routes call `requireAdminContext()`. Migration 017 enforces `public.is_admin()` RLS. |
| 11 | Client & server modules separated | **FAILING** | `AdminHealthCentreClient.tsx:16` (`"use client"`) imports `SCHEDULED_CHECK_CADENCES` from `src/lib/health/engine.ts` (`node:crypto`, `@/lib/supabase/admin`). |
| 12 | Health checks don't expose secrets | **PASS** | `APP-01` only reports key presence (`set`/`missing`), never secret values. Error messages are sliced (`slice(0, 140)`). |
| 13 | Failed checks logged correctly | **PARTIAL** | Stored in `health_check_executions`, but `src/app/admin/health/page.tsx` never queries execution history. |
| 14 | Recovery states handled correctly | **PASS (See #7)** | Passing checks auto-resolve open incidents, except it unintentionally clears `suppressed` incidents too. |
| 15 | No unnecessary database writes | **MINOR ISSUE** | `AdminHealthPage` runs checks on every page load without persisting; manual/cron runs write 1 row per check + 1 incident query + 0–1 incident update per check (12–24 extra round-trips on full run). |

---

## 3. Additional Findings

1. **Single-page PDF truncation (`src/lib/health/reports.ts:240`):** `if (y < 70) break;` drops remaining checks instead of adding a continuation page.
2. **Hardcoded `notTestedCount: 0` (`src/lib/health/reports.ts:88`):** `UNKNOWN` / skipped checks are not counted as not tested.
3. **In-memory rate limit (`src/app/api/admin/health/run/route.ts:25`):** `lastRunByAdmin` `Map` is per-instance and never pruned.
4. **Stale summary on single-check rerun (`AdminHealthCentreClient.tsx:110-114`):** Updating one check row does not recompute the displayed `summary` score/counts.
5. **`APP-01` fallback (`engine.ts:239`):** Treats `RECEIPT_HMAC_SECRET` as satisfied if `SUPABASE_SERVICE_ROLE_KEY` is set.
6. **External verification needed:** Migration `017` must be confirmed applied in Supabase (including verifying `service_role` retains INSERT/UPDATE grants for `/api/cron/health`).
