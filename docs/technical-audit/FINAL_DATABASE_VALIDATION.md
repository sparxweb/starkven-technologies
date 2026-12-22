# STARKVEN Technologies — Final Database Validation Report

**Date:** 2026-12-19  
**Mode:** Static SQL & Migration Audit (Remote Supabase database **NOT VERIFIED** — no destructive commands executed)

---

## 1. Migration Inventory (`supabase/migrations/`)

All **17** migration files are sequentially numbered (`001`–`017`) with no gaps or duplicate sequence numbers:

| Migration | Tables Created (`CREATE TABLE IF NOT EXISTS`) | `ENABLE ROW LEVEL SECURITY` | `DROP TABLE` Occurrences |
|---|---:|---:|---:|
| `001_phase3_customer_portal.sql` | 5 | 5 | 0 |
| `002_phase8_regional_preferences.sql` | 0 | 0 | 0 |
| `003_complete_profiles_and_preferences.sql` | 1 | 1 | 0 |
| `004_profiles_grants_and_rls_fix.sql` | 0 | 1 | 0 |
| `005_service_marketplace_and_quotations.sql` | 7 | 7 | 0 |
| `006_v1_quotation_billing_and_invoices.sql` | 4 | 4 | 0 |
| `007_v1_payment_instructions_and_admin_rpcs.sql` | 0 | 0 | 0 |
| `008_service_role_profiles_grants.sql` | 0 | 0 | 0 |
| `009_fix_role_escalation_trigger_for_secret_keys.sql` | 0 | 0 | 0 |
| `010_master_completion_operations_and_i18n.sql` | 9 | 9 | 0 |
| `011_master_payment_email_privacy_remediation.sql` | 2 | 2 | 0 |
| `012_master_stabilization_grants_settings_audit.sql` | 3 | 3 | **0 (comment only)** |
| `013_simplify_google_form_payment_workflow.sql` | 0 | 0 | 0 |
| `014_verified_payment_receipts.sql` | 1 | 1 | 0 |
| `015_manual_google_form_and_receipt_v2.sql` | 0 | 0 | 0 |
| `016_pgcrypto_and_hashed_receipt_tokens.sql` | 0 | 0 | 0 |
| `017_website_health_intelligence_centre.sql` | 3 | 3 | 0 |
| **Totals** | **35** | **36** | **0** |

---

## 2. Safety Notes & Manual Review Items

- **Migration `012` Finding (Resolved — False Positive):** The single regex hit for `DROP TABLE` in `012_master_stabilization_grants_settings_audit.sql` is inside a SQL comment on line 4: `-- Zero destructive DROP TABLE / TRUNCATE statements. DO NOT auto-execute against production without approval.` There are **zero** actual `DROP TABLE` statements across all 17 migrations (`001`–`017`).
- **RLS Coverage:** Every migration that creates tables also contains matching `ENABLE ROW LEVEL SECURITY` statements.
- **Migration `017` (`health_*` tables):** Revokes access from `public, anon, authenticated` then grants scoped `SELECT`/`INSERT`/`UPDATE` to `authenticated` protected by `public.is_admin()`. Confirm in Supabase that `service_role` retains required grants for `/api/cron/health`.

## 3. Remote Verification Status

- **Remote Supabase Schema / RLS / Storage Bucket (`payment-assets`):** **NOT VERIFIED** (requires Supabase Dashboard SQL Editor or CLI auth).
- **Safe Verification Query (Run in Supabase SQL Editor):**
  ```sql
  SELECT tablename, rowsecurity
  FROM pg_tables
  WHERE schemaname = 'public'
  ORDER BY tablename;
  ```

---

## 4. `SECURITY DEFINER`, `search_path`, Policy & Trigger Inventory

Static scan across all 17 migration files (`001`–`017`):
- **`SECURITY DEFINER` declarations:** 27
- **`SET search_path` declarations:** 28 (every `SECURITY DEFINER` function pins `search_path` — no unpinned `SECURITY DEFINER` functions detected)
- **`CREATE POLICY` statements:** 68
- **`CREATE TRIGGER` statements:** 19
- **`DROP TABLE` statements:** 0 (line 4 of `012` is a SQL comment only)
