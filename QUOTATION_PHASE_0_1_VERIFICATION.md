# STARKVEN — Phase 0.1: Production Quotation Verification Report

**Mode:** Read-Only Verification (No migrations, no database writes, no code changes, no test accounts)  
**Local Configured Supabase Project ID:** `vkeogkmxvzhtefejhetp` (`https://vkeogkmxvzhtefejhetp.supabase.co`)

---

## 1. Project Alignment & Environment Comparison

| Environment | `NEXT_PUBLIC_SUPABASE_URL` | Other Keys Present | Accessibility |
| :--- | :--- | :--- | :--- |
| **Local (`.env.local`)** | `https://vkeogkmxvzhtefejhetp.supabase.co` (Project ID: **`vkeogkmxvzhtefejhetp`**) | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` only | Directly inspected (secret values omitted) |
| **External Deployment (if any)** | *Inaccessible from workspace* | *Inaccessible from workspace* (`.vercel` and `vercel.json` do not exist in repo) | Cannot verify without hosting dashboard access |

- **SQL Editor Alignment:** Your SQL Editor must be open to **`https://supabase.com/dashboard/project/vkeogkmxvzhtefejhetp/sql/new`**. If your SQL Editor tab is open to a different Supabase project ID, queries against `public.quotation_requests` will return 0 rows even after a successful submission on `vkeogkmxvzhtefejhetp`.

---

## 2. Quotation Database Verification (`SVQ-20261205-728EDB`)

- **Direct Terminal Read Status:** **Inaccessible (Blocked by RLS as expected).** `.env.local` has only `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (no `SUPABASE_SERVICE_ROLE_KEY`), so unauthenticated queries to `public.quotation_requests`, `public.quotation_items`, and `public.quotation_status_history` return `HTTP 401 permission denied`.
- **Traced Code & RPC Execution Path:**
  1. `ProjectConfigurator.tsx` (lines 388–409) does **not** generate `quote_ref` on the client; it only renders `submittedResult.quoteRef` when `POST /api/portal/requests` returns `HTTP 200/201` with `ok: true`.
  2. `src/app/api/portal/requests/route.ts` (lines 191, 251–271) calls `supabase.rpc("create_v1_quotation_atomic", { p_payload })`.
  3. `create_v1_quotation_atomic` (`006_v1_quotation_billing_and_invoices.sql` lines 339–459) inserts `public.quotation_requests` (`returning * into v_quote_request`), `public.quotation_items`, and `public.quotation_status_history` in one transaction.
- **Exact Read-Only SQL to Confirm `SVQ-20261205-728EDB` in Project `vkeogkmxvzhtefejhetp`:**
  ```sql
  select
    qr.id,
    qr.quote_ref,
    qr.customer_id,
    qr.status,
    qr.payment_status,
    qr.one_time_subtotal_inr as package_setup_inr,
    qr.monthly_subtotal_inr as package_monthly_inr,
    qr.extras_one_time_inr as addons_one_time_inr,
    qr.extras_monthly_inr as addons_monthly_inr,
    qr.first_month_total_inr,
    qr.ongoing_monthly_total_inr,
    qr.created_at,
    count(qi.id) as item_count
  from public.quotation_requests qr
  left join public.quotation_items qi on qi.quotation_id = qr.id
  where qr.quote_ref = 'SVQ-20261205-728EDB'
  group by qr.id;
  ```

---

## 3. Email Configuration & Delivery Findings

- **Configured?** **No.** `.env.local` is missing `RESEND_API_KEY`, `EMAIL_FROM`, and `MANAGER_NOTIFICATION_EMAIL`.
- **Attempted?** **0.** In `src/lib/email/quotations.ts` (lines 58–70), when `RESEND_API_KEY` is absent, `sendViaResend()` returns immediately without making any HTTP request to Resend.
- **Delivered:** **0.** Neither `starkventech@gmail.com` nor the customer's submitted email received an email.
- **Skipped:** **Yes (`skipped_unconfigured`).**
- **Delivery Logging Gap:** `public.email_delivery_logs` exists from Migration `006`, but `src/lib/email/quotations.ts` and `src/app/api/portal/requests/route.ts` do not yet persist audit rows into `email_delivery_logs`, and Emails C (Payment Instructions) & D (Paid Receipt) are not yet implemented.
- **Required Env Vars (Server-Only):**
  - `RESEND_API_KEY`
  - `EMAIL_FROM` (must be a sender/domain verified in your Resend account)
  - `MANAGER_NOTIFICATION_EMAIL=starkventech@gmail.com`
  - `SUPABASE_SERVICE_ROLE_KEY` (for server-side admin verification, email logging, and invoice issuance)

---

## 4. PDF Implementation Findings

- **Current Implementation:** `src/components/portal/ProjectConfigurator.tsx` line 521 calls `window.print()` on the active Next.js page.
- **Confirmed Defect:** Printing the browser page includes the website `Navbar`, `PortalShell` sidebar/header, `Footer`, and browser print headers/URLs.
- **Required Architecture for Standalone A4 PDFs:**
  - Install `pdf-lib` and create server-side authenticated PDF endpoints:
    1. `GET /api/portal/quotations/[id]/pdf` — Standalone A4 **QUOTATION** (`UNPAID`), containing STARKVEN branding/contact, `quote_ref`, date, customer name/email/business/WhatsApp, package, itemized add-ons (qty, unit price, line total), setup fee, one-time add-ons, first-payment total, recurring monthly total, separate Meta ad budget, tax notice (no invented tax rate), and acceptance terms. Zero website navbar/sidebar/footer.
    2. `GET /api/portal/invoices/[id]/pdf` — Standalone A4 **PAID RECEIPT**, generated **only** after an authorized administrator verifies payment and generates the unique 6-character `billing_id`.

---

## 5. Exact Remaining Root Causes

1. **Missing Server Env Vars:** `RESEND_API_KEY`, `EMAIL_FROM`, `SUPABASE_SERVICE_ROLE_KEY` are not configured in `.env.local` (and must also be verified in any hosting environment).
2. **PDF Generation Uses `window.print()`:** Needs standalone server-side A4 PDF generation (`pdf-lib`).
3. **Missing `/admin` & `/portal/requests` Billing UI + Email Templates C/D + `email_delivery_logs`:** Manager workflow, manual payment confirmation, 6-char `billing_id` generation, Paid Receipt PDF/email, and customer billing view are pending implementation.

---

## 6. Safe, Ordered Implementation Plan (Awaiting Approval)

1. **Git Checkpoint** before editing.
2. **Phase 1 — Standalone A4 PDF Engine (`pdf-lib`):** Build `src/lib/pdf/documents.ts` + `/api/portal/quotations/[id]/pdf` (UNPAID Quotation) and replace `window.print()` in `ProjectConfigurator.tsx`.
3. **Phase 2 — Complete Resend Email Integration & Audit Logging:** Wire `email_delivery_logs` persistence (`SUPABASE_SERVICE_ROLE_KEY`) and add Email C (Payment Instructions) + Email D (Paid Receipt with PDF attachment).
4. **Phase 3 — Protected `/admin` Manager Payment Workflow:** Server-verified `profiles.role === 'admin'` dashboard + APIs (view/search/filter, download unpaid quotation PDF, send payment instructions, record & confirm manual payment, `crypto.randomInt` 6-char `billing_id` with collision retry, issue & email Paid Receipt, cancel with reason, retry failed emails).
5. **Phase 4 — Customer Billing View (`/portal` & `/portal/requests`):** Show `quotation_requests`, itemized breakdown, status (`UNPAID`, `PAYMENT INSTRUCTIONS SENT`, `PAID`, `CANCELLED`), payment instructions, 6-char `billing_id`, and downloadable Quotation / Paid Receipt PDFs.
6. **Phase 5 — Acceptance Tests & Build:** Verify TypeScript, ESLint, unit tests, production build, standalone PDF inspection (confirming zero website chrome), RLS isolation, and end-to-end flow.
