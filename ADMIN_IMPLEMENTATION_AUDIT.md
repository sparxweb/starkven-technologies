# STARKVEN Technologies — Admin Implementation Audit & Plan

## 1. Current Architecture

- **Framework:** Next.js `16.4.6` (App Router, Turbopack), TypeScript, Tailwind CSS.
- **Authentication & Session:** Supabase Auth (`@supabase/ssr`) via HTTP-only cookies in `src/lib/supabase/server.ts` (`createSupabaseServerClient`) and `src/lib/supabase/middleware.ts` (`updateSession` invoked by `src/proxy.ts`).
- **Admin Authorization Guard:** `src/lib/auth/admin.ts` (`requireAdminContext`) verifies:
  1. Valid Supabase session (`supabase.auth.getUser()`).
  2. Verified email (`isEmailVerifiedUser(user)`).
  3. Matching `public.profiles` row with `role = 'admin'`.
- **Admin UI Shell:** `src/app/admin/layout.tsx` calls `requireAdminContext()` on every `/admin/*` request:
  - `401` → redirects to `/login?next=/admin`
  - `403` (customers / unverified users) → redirects to `/portal`
  - `200` (`admin`) → renders `AdminShell` (`src/components/admin/AdminShell.tsx`) with live unpaid count badge.
- **Privileged Mutations:** Operational admin actions execute via `SECURITY DEFINER` PostgreSQL RPCs (`007_v1_payment_instructions_and_admin_rpcs.sql`) that enforce `public.is_admin()` inside the database, plus server-side Resend delivery and PDF generation (`pdf-lib`).
- **Bootstrap Lockout:** `ADMIN_BOOTSTRAP_SECRET` has been removed from `.env.local`; `POST /api/admin/bootstrap` returns `403 BOOTSTRAP_DISABLED`, and `src/lib/auth/bootstrap.ts` locks provisioning to `620bbdfb-d20a-49c2-a528-8d38efd48563` (`starkventech@gmail.com`) with single-admin enforcement.

---

## 2. Database Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ quotation_requests : "customer_id"
    profiles ||--o{ invoices : "customer_id"
    profiles ||--o{ customer_notifications : "customer_id"
    quotation_requests ||--o{ quotation_items : "quotation_id"
    quotation_requests ||--o{ quotation_status_history : "quotation_id"
    quotation_requests ||--o{ payment_records : "quotation_id"
    quotation_requests ||--o| invoices : "quotation_id"
    quotation_requests ||--o{ email_delivery_logs : "quotation_id"
    invoices ||--o{ invoice_items : "invoice_id"
    payment_records ||--o| invoices : "payment_record_id"
```

---

## 3. Feature-by-Feature Implementation Audit

All 8 admin sections currently query **real Supabase PostgreSQL data** (no hardcoded mock arrays or placeholder tables).

| # | Feature & Route | Existing DB Tables | Existing APIs / RPCs | Working Functionality | Missing / Incomplete Functionality | Security & RLS | Data Source |
|---|---|---|---|---|---|---|---|
| 1 | **Dashboard Overview** (`/admin`) | `quotation_requests`, `payment_records`, `invoices` | Server Component queries via RLS (`is_admin()`) | 7 live KPI cards (total quotes, active/paid/unpaid/cancelled counts, confirmed revenue, outstanding unpaid), recent quotations table, recent payments panel | Date-range filter or revenue trend chart | Protected by `/admin/layout.tsx` (`requireAdminContext`) + Supabase RLS | **Real DB** |
| 2 | **Projects** (`/admin/projects`, `/admin/projects/[id]`) | `quotation_requests`, `invoices`, `quotation_items`, `quotation_status_history`, `email_delivery_logs` | Reuses `/admin/quotations/[id]` actions & `/api/portal/quotations/[id]/pdf` | Search (ref, client, email, business, billing ID), payment/status/package filters, sort, 15/page pagination, detail view | Dedicated project delivery milestones / kickoff checklist separate from quotation billing status | Protected by `requireAdminContext` + admin RLS | **Real DB** |
| 3 | **Quotations** (`/admin/quotations`, `/admin/quotations/[id]`) | `quotation_requests`, `quotation_items`, `quotation_status_history`, `invoices`, `email_delivery_logs` | `POST /api/admin/quotations/[id]/instructions` (`admin_send_payment_instructions`), `POST /api/admin/quotations/[id]/confirm-payment` (`admin_confirm_quotation_payment`), `POST /api/admin/quotations/[id]/cancel` (`admin_cancel_quotation`), `GET /api/portal/quotations/[id]/pdf` | Summary KPIs, search & status/date filters, payment instructions dispatch, manual payment verification + 6-char Billing ID receipt generation, cancellation, PDF download, status timeline | Inline admin note editing without status transition; bulk export | `requireAdminContext()` + RPC `is_admin()` | **Real DB** |
| 4 | **Clients** (`/admin/clients`, `/admin/clients/[id]`) | `profiles`, `quotation_requests`, `invoices` | Server Component queries | Client directory with quotation count, active project count, paid/unpaid totals, `ADMIN` badge, client detail history | Search/filter on `/admin/clients`; admin-editable internal client notes | `requireAdminContext()` + admin `SELECT` RLS on `profiles` | **Real DB** |
| 5 | **Payments** (`/admin/payments`) | `payment_records` | Server Component query (`payment_records`) | Confirmed payment ledger (date, INR amount, method, reference, link to quotation) and total confirmed revenue | Search/method/date filtering; direct link to generated invoice receipt PDF; CSV export | `requireAdminContext()` + `Admins insert/view payment records` RLS | **Real DB** |
| 6 | **Invoices** (`/admin/invoices`) | `invoices`, `invoice_items` | `GET /api/portal/invoices/[id]/pdf` | Lists issued paid receipts with 6-char `billing_id`, `quote_ref`, customer snapshot, amount, date, method, quotation link, and Receipt PDF download | Search/filter by `billing_id` or client; resend invoice receipt email button | `requireAdminContext()` + `Admins insert/view invoices` RLS | **Real DB** |
| 7 | **Email Logs** (`/admin/email-logs`) | `email_delivery_logs` | `POST /api/admin/email-logs/[id]/retry` (`log_email_delivery_event`) | Lists recent 100 email logs (timestamp, type, recipient, status, provider message ID / error, quotation link) | **UI Retry button** on failed/unconfigured logs (API route exists at `/api/admin/email-logs/[id]/retry` but is not wired into `/admin/email-logs/page.tsx`); status filter | `requireAdminContext()` + `Admins manage email logs` RLS | **Real DB** |
| 8 | **Settings** (`/admin/settings`) | None (reads `process.env`) | None | Displays sanitized env readiness (`RESEND_API_KEY`, `EMAIL_FROM`, `MANAGER_NOTIFICATION_EMAIL`, `SUPABASE_SERVICE_ROLE_KEY`) | Settings page still shows outdated manual SQL snippet (`update public.profiles set role = 'admin'`) that is blocked by `prevent_profile_role_escalation()`; no live Resend domain check button | `requireAdminContext()`; no secret values rendered | **Real Env** |

---

## 4. Missing Database Connections & Security Gaps

1. **Email Log Retry UI Disconnect:** `POST /api/admin/email-logs/[id]/retry` is implemented and protected, but `/admin/email-logs` has no client action button calling it.
2. **Legacy SQL Guidance in `/admin/settings`:** The static SQL snippet in `src/app/admin/settings/page.tsx` does not reflect `prevent_profile_role_escalation()` (`SECURITY INVOKER`) and should be updated to clarify server-side `service_role` administration.
3. **Auth Guard Unit Test Coverage:** `requireAdminContext()` in `src/lib/auth/admin.ts` previously lacked pure unit tests verifying unauthenticated (`401`), unverified (`403`), customer (`403`), and admin (`200`) decisions.
4. **Live Authenticated Browser Verification:** Pending Chrome DevTools remote debugging (`chrome://inspect/#remote-debugging`) to inspect every `/admin/*` route while signed in as `starkventech@gmail.com`.

---

## 5. Implementation Sequence

- **Phase 1 (Current — Security & Access Control):**
  - Extract pure testable guard helpers (`evaluateAdminAccess`, `resolveAdminLayoutRedirect`) in `src/lib/auth/admin-guard.ts` and wire `requireAdminContext` / `AdminLayout` to them.
  - Add comprehensive unit tests (`tests/admin-access.test.ts`) proving:
    - Unauthenticated visitors receive `401` on admin APIs and redirect to `/login?next=/admin` on `/admin`.
    - Authenticated customers (`role: 'customer'`) and unverified users receive `403` on admin APIs and redirect to `/portal` on `/admin`.
    - Authenticated verified admins (`role: 'admin'`) succeed without `ADMIN_BOOTSTRAP_SECRET`.
    - Signup and profile-update triggers block customer role escalation.
- **Phase 2 (Email Logs & Settings Polish — Pending Approval):**
  - Wire a Retry button on `/admin/email-logs` for `failed` / `skipped_unconfigured` rows calling `POST /api/admin/email-logs/[id]/retry`.
  - Update `/admin/settings` guidance text to match `009` security rules.
- **Phase 3 (Payments, Invoices & Clients UX — Pending Approval):**
  - Add search/filter controls on `/admin/clients`, `/admin/payments`, and `/admin/invoices`, plus direct receipt PDF links on `/admin/payments`.
- **Phase 4 (End-to-End Authenticated Browser QA):**
  - Verify all 8 `/admin/*` pages and detail routes in Chrome once remote debugging is enabled.

---

## 6. Acceptance Tests

1. Unauthenticated `GET /admin/*` → HTTP `307` redirect to `/login?next=/admin`.
2. Unauthenticated `POST /api/admin/*` → HTTP `401 UNAUTHORIZED` (`POST /api/admin/bootstrap` → `403 BOOTSTRAP_DISABLED`).
3. Authenticated `customer` `GET /admin/*` → redirect to `/portal`; `POST /api/admin/*` → HTTP `403 FORBIDDEN`.
4. Authenticated `customer` attempting `profiles.role = 'admin'` → rejected by `prevent_profile_role_escalation()`.
5. Authenticated `admin` (`starkventech@gmail.com`) accesses `/admin` and all operational admin APIs without `ADMIN_BOOTSTRAP_SECRET`.
6. `npx tsc --noEmit`, `npm run lint`, all unit tests, and `npm run build` pass with zero errors.
