# STARKVEN Technologies — Quotation, Email, Database & PDF Workflow Root-Cause Audit

**Phase:** 0 (Read-Only Investigation — No files modified, no DB changes)  
**Configured Supabase Project Host (`.env.local`):** `vkeogkmxvzhtefejhetp.supabase.co`  
**Dashboard Project ID:** `vkeogkmxvzhtefejhetp`

---

## 1. Database Discrepancy: Why `SVQ-20261205-728EDB` Appeared on the PDF While SQL Returned 0 Rows

### Verified Code Path
1. In `src/components/portal/ProjectConfigurator.tsx` (lines 388–409):
   - `quoteRef` is **never** generated in the browser.
   - `submittedResult` is only populated when `POST /api/portal/requests` returns `HTTP 200/201` with `payload.ok === true`.
2. In `src/app/api/portal/requests/route.ts` (lines 191, 251–271, 311–321):
   - `quoteRef` (`SVQ-20261205-728EDB`) is generated on the server and passed to `supabase.rpc("create_v1_quotation_atomic", { p_payload })`.
   - If the RPC fails (`rpcError || !rpcResult`), the API returns HTTP `4xx`/`5xx` and never returns `quotation.quote_ref`.
3. In `supabase/migrations/006_v1_quotation_billing_and_invoices.sql` (lines 339–459):
   - `create_v1_quotation_atomic` inserts into `public.quotation_requests` (`returning * into v_quote_request`), inserts all `public.quotation_items`, inserts `public.quotation_status_history`, and returns `quotation: to_jsonb(v_quote_request)`.

### Confirmed Root Cause of the 0-Row SQL Query
Because `SVQ-20261205-728EDB` can **only** be returned after `create_v1_quotation_atomic` commits `public.quotation_requests` in the Supabase project configured in the running Next.js app (`vkeogkmxvzhtefejhetp.supabase.co`), a `0 rows` result in SQL Editor indicates one of:
1. **Supabase Project Mismatch (Most Likely):** The SQL query was executed in a **different Supabase project** in the Supabase Dashboard than `vkeogkmxvzhtefejhetp` (check the URL in your browser: `https://supabase.com/dashboard/project/vkeogkmxvzhtefejhetp/sql/new`).
2. **Deployed vs. Local Environment Mismatch:** If testing on a deployed URL (e.g., Vercel) rather than `localhost`, the deployment environment's `NEXT_PUBLIC_SUPABASE_URL` may point to a different Supabase project than the one open in SQL Editor.

**Direct Verification Query (run inside project `vkeogkmxvzhtefejhetp`):**
```sql
select id, quote_ref, customer_id, status, payment_status,
       first_month_total_inr, ongoing_monthly_total_inr, created_at
from public.quotation_requests
where quote_ref = 'SVQ-20261205-728EDB';
```

---

## 2. Email Findings

- **`.env.local` currently contains only:** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- **Missing server-only variables:**
  - `RESEND_API_KEY` (required for live Resend API calls; without it, `src/lib/email/quotations.ts` returns `skipped_unconfigured` and sends zero emails).
  - `EMAIL_FROM` (verified Resend sender domain/address; cannot be invented).
  - `MANAGER_NOTIFICATION_EMAIL=starkventech@gmail.com` (defaults to `STARKVEN_CONTACT_EMAIL`).
  - `SUPABASE_SERVICE_ROLE_KEY` (required for upcoming `/admin` manager verification & invoice generation).
- **Missing Email Templates & Logging:**
  - `src/lib/email/quotations.ts` currently implements manager alert + client acknowledgement on submission, but does **not** yet log outcomes to `public.email_delivery_logs`, nor implement **Email C (Payment Instructions)** or **Email D (Paid Receipt)**.

---

## 3. PDF Findings

- **Root Cause:** `ProjectConfigurator.tsx` line 521 uses `onClick={() => window.print()}` on the entire Next.js page.
- **Why it is broken:** Printing the DOM page captures the website `Navbar`, `PortalShell` sidebar/header, `Footer`, and browser print headers/URLs.
- **Required Repair (Phase 3):** Replace `window.print()` with a dedicated server-side PDF generator (e.g., `pdf-lib` via `/api/portal/quotations/[id]/pdf` and `/api/portal/invoices/[id]/pdf`) producing standalone A4 PDF documents (`QUOTATION` and `PAID RECEIPT`) with zero website chrome.

---

## 4. Missing Workflow Modules (Phases 4 & 5)

- **Admin Dashboard (`/admin`):** Not yet implemented (view/search/filter quotations, send payment instructions, record & confirm manual payment, generate unique 6-char `billing_id`, issue & email Paid Receipt, cancel with reason, retry failed emails).
- **Customer Billing View (`/portal/requests`):** Currently queries `project_requests` instead of `quotation_requests`, `quotation_items`, `invoices`, and `payment_records`.

---

## 5. Exact Proposed Repair Plan

1. **Confirm Supabase Project Alignment:** Verify `SVQ-20261205-728EDB` in `https://supabase.com/dashboard/project/vkeogkmxvzhtefejhetp/sql/new` (and ensure any hosted deployment uses the same `NEXT_PUBLIC_SUPABASE_URL`).
2. **Phase 1–2 (Storage & Resend Email):** Add `email_delivery_logs` persistence, manager-configurable Payment Instructions email (Email C), and Paid Receipt email with PDF attachment (Email D).
3. **Phase 3 (Dedicated Server-Side A4 PDFs):** Install `pdf-lib` and build standalone `/api/portal/quotations/[id]/pdf` (UNPAID Quotation) and `/api/portal/invoices/[id]/pdf` (PAID Receipt) endpoints + download buttons.
4. **Phase 4 (`/admin` Manager Workflow):** Build server-authorized (`profiles.role = 'admin'`) dashboard + APIs for payment instructions, manual payment verification, `crypto.randomInt` 6-character `billing_id` with collision retry, Paid Receipt issuance, cancellation, and email retry.
5. **Phase 5 (`/portal` & `/portal/requests` Customer Billing View):** Show `quotation_requests`, itemized breakdown, `UNPAID`/`PAYMENT INSTRUCTIONS SENT`/`PAID`/`CANCELLED` status, 6-char `billing_id`, and PDF downloads.
6. **Phase 6 (End-to-End Verification):** Run TypeScript, ESLint, unit tests, production build, PDF inspection, and full workflow verification.
