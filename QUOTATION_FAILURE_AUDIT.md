# STARKVEN Technologies — Complete Quotation Workflow Failure Investigation & Database Audit

**Date:** 2026-12-05  
**Scope:** Phases 0–4 Audit (Read-only inspection; no production database changes executed)  
**Target Supabase Host (`.env.local`):** `vkeogkmxvzhtefejhetp.supabase.co`

---

## 1. Executive Summary & Exact Root Cause

1. **Why the Migration 006 Warning Appears:**
   - **File & Lines:** `src/app/api/portal/requests/route.ts` lines **15–22** (`formatRequestDbError`) and lines **251–268** (`POST /api/portal/requests`).
   - **Execution Context:** **Server-side** Next.js Route Handler (`createSupabaseServerClient()`).
   - **Exact Failing Condition:** `await supabase.rpc("create_v1_quotation_atomic", { p_payload: atomicPayload })` returns PostgREST error `PGRST202` (`"Could not find the function public.create_v1_quotation_atomic(p_payload) in the schema cache"`).
   - **Status in Live Database:** **Migration `006_v1_quotation_billing_and_invoices.sql` is genuinely NOT applied** on `vkeogkmxvzhtefejhetp.supabase.co`. It is **not** a false detection, **not** partially applied, and **not** caused by a stale build.

2. **Original Underlying Submission Failure (Before Migration 006):**
   - `src/config/packages.ts` uses `pricingStatus: "priced"` for the 6 priced V1 add-ons.
   - `supabase/migrations/001_phase3_customer_portal.sql` line 60 constrains `public.project_request_items.pricing_status` to `('included', 'requires_quotation')`, rejecting `'priced'` with PostgreSQL error `23514`.
   - Previously, `POST /api/portal/requests` inserted `project_requests` first and `project_request_items` second without a transaction, leaving orphaned parent rows when `project_request_items` failed.

---

## 2. Phase 0 — Repository Audit Inventory

| Component / File | Role | Current Status |
| :--- | :--- | :--- |
| `src/components/portal/ProjectConfigurator.tsx` | 5-step configurator, priced add-on cart, Step 5 client form (`fullName`, `email`, optional `businessName`/`phone`/`websiteUrl`/`notes`, unpaid confirmation checkbox), idempotency key, printable UNPAID view | Updated & compiled cleanly |
| `src/app/portal/request-project/page.tsx` | Loads `full_name`, `email`, `business_name`, `phone`, `website_url` for authenticated user | Updated |
| `src/lib/validation/portal-request.ts` | Server/client validation, email normalization, optional WhatsApp/business name, server-side price recalculation | Updated & unit-tested |
| `src/app/api/portal/requests/route.ts` | Auth + email-verification check, server price recalculation, calls `create_v1_quotation_atomic`, triggers Resend email alerts | Updated (awaits `006` in live DB) |
| `src/lib/email/quotations.ts` | Server-only Resend HTML emails (manager alert to `starkventech@gmail.com` + client acknowledgement) with honest `sent` / `failed` / `skipped_unconfigured` reporting | Created (awaits `RESEND_API_KEY`) |
| `src/lib/supabase/config.ts`, `server.ts`, `client.ts` | Uses `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; zero service-role keys exposed to browser | Verified secure |
| `supabase/migrations/001`–`005` | Customer portal (`profiles`, `project_requests`, `project_request_items`) & marketplace (`quotation_requests`, `quotation_items`, `quotation_status_history`) | Applied in live DB |
| `supabase/migrations/006_v1_quotation_billing_and_invoices.sql` | Fixes `project_request_items` CHECK constraint, extends `quotation_requests`/`quotation_items`, adds `payment_records`, `invoices` (`UNIQUE` 6-char `billing_id`), `invoice_items`, `email_delivery_logs`, RLS, and `create_v1_quotation_atomic(jsonb)` | **Not yet executed in Supabase SQL Editor** |
| `/admin` Manager Dashboard & `/portal/requests` Billing View | Manager payment verification (`billing_id` generation, paid receipt) & client invoice download | Pending next phase after `006` execution |

---

## 3. Phase 2 — Live Production Database Verification (`vkeogkmxvzhtefejhetp.supabase.co`)

Probed directly via read-only PostgREST requests (`GET /rest/v1/<table>?select=id&limit=1` and `POST /rest/v1/rpc/create_v1_quotation_atomic`):

| Database Object | Live Response | Migration Source | State |
| :--- | :--- | :--- | :--- |
| `public.project_requests` | `HTTP 401` (`42501` permission denied for `anon`) | `001` | Exists, RLS active |
| `public.project_request_items` | `HTTP 401` (`42501` permission denied for `anon`) | `001` | Exists, RLS active (still has old `('included', 'requires_quotation')` CHECK until `006` runs) |
| `public.quotation_requests` | `HTTP 401` (`42501` permission denied for `anon`) | `005` | Exists, RLS active |
| `public.quotation_items` | `HTTP 401` (`42501` permission denied for `anon`) | `005` | Exists, RLS active |
| `public.payment_records` | `HTTP 404` (`PGRST205`) | `006` | **Missing** |
| `public.invoices` | `HTTP 404` (`PGRST205`) | `006` | **Missing** |
| `public.invoice_items` | `HTTP 404` (`PGRST205`) | `006` | **Missing** |
| `public.email_delivery_logs` | `HTTP 404` (`PGRST205`) | `006` | **Missing** |
| `public.create_v1_quotation_atomic(jsonb)` | `HTTP 404` (`PGRST202`) | `006` | **Missing** |

---

## 4. Phase 3 — Migration `006` Technical Audit

Inspected `supabase/migrations/006_v1_quotation_billing_and_invoices.sql` (475 lines):
- **Syntax & Compatibility:** Valid PostgreSQL + PL/pgSQL. Depends only on `pgcrypto`, `public.is_admin()`, and tables already confirmed present from `001` and `005`.
- **Idempotency:** Uses `drop constraint if exists`, `add column if not exists`, `create table if not exists`, `create index if not exists`, `drop policy if exists`, `create or replace function`, and ends with `notify pgrst, 'reload schema';`.
- **Security & RLS:**
  - `invoices.billing_id` enforces `unique check (billing_id ~ '^[A-Z0-9]{6}$')`.
  - Customers have `SELECT`-only access to their own `invoices`, `invoice_items`, and `payment_records`. Only `public.is_admin()` can insert payment records or invoices.
  - `create_v1_quotation_atomic(jsonb)` is `SECURITY DEFINER`, revokes `public`/`anon`, grants `execute` to `authenticated`, derives `customer_id` exclusively from `auth.uid()`, and performs idempotency deduplication before inserting `project_requests`, `project_request_items`, `quotation_requests`, `quotation_items`, and `quotation_status_history` in one atomic transaction.

---

## 5. Phase 4 — Environment & Deployment Audit

- **`.env.local` keys present:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (pointing to **`vkeogkmxvzhtefejhetp.supabase.co`**).
- **Missing server-side environment variables in `.env.local`:**
  - `RESEND_API_KEY` — required to send live emails to `starkventech@gmail.com` and clients.
  - `SUPABASE_SERVICE_ROLE_KEY` — required for upcoming `/admin` server-side payment confirmation & invoice generation.
  - `EMAIL_FROM` *(optional)* — verified Resend sender address.
  - `MANAGER_NOTIFICATION_EMAIL` *(optional)* — defaults to `starkventech@gmail.com`.

---

## 6. Recommended Permanent Fix & Recovery Procedure

1. **Execute Migration `006` in the `vkeogkmxvzhtefejhetp` Supabase Project:**
   - Open Supabase Dashboard for project **`vkeogkmxvzhtefejhetp`** → **SQL Editor → New Query**.
   - Paste and run `supabase/migrations/006_v1_quotation_billing_and_invoices.sql`.
   - Confirm all 4 tables + `create_v1_quotation_atomic` + `project_request_items_pricing_status_check` exist.
2. **Optional Read-Only Check for Any Earlier Orphaned `project_requests` Rows:**
   - Before cleaning anything, inspect whether earlier failed attempts left empty `project_requests` rows with no items (do not delete blindly without reviewing):
     ```sql
     select pr.id, pr.package_name, pr.status, pr.created_at
     from public.project_requests pr
     left join public.project_request_items pri on pri.request_id = pr.id
     where pri.id is null
     order by pr.created_at desc;
     ```
3. **Add `RESEND_API_KEY` (and `SUPABASE_SERVICE_ROLE_KEY` for `/admin`) to `.env.local` and your hosting environment, then restart Next.js.**
4. **Proceed to Phase 4–6 Implementation (after your approval):**
   - Protected `/admin` Manager Dashboard (unpaid quotation review, manual payment instructions, payment confirmation + `crypto.randomInt` 6-char `billing_id` generation + paid receipt email).
   - Customer `/portal` & `/portal/requests` billing view (quotations, `UNPAID`/`PAID`/`CANCELLED` status, 6-char `billing_id`, downloadable paid receipts).
