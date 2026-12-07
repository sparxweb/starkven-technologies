# STARKVEN Technologies — Admin Dashboard & Client Portal Audit

**Date:** 2026-12-05  
**Supabase Host (`.env.local`):** `vkeogkmxvzhtefejhetp.supabase.co`

## 1. Migration & Schema Status

| Migration | Status on `vkeogkmxvzhtefejhetp` | Purpose |
| :--- | :--- | :--- |
| `001_phase3_customer_portal.sql` | **Applied** | `profiles` (`role in ('customer','admin')`), `project_requests`, `project_request_items`, `is_admin()`, `prevent_profile_role_escalation()` |
| `002`–`005` | **Applied** | Regional preferences, profile grants, `quotation_requests`, `quotation_items`, `quotation_status_history` |
| `006_v1_quotation_billing_and_invoices.sql` | **Applied** | `payment_records`, `invoices` (`UNIQUE` 6-char `billing_id`), `invoice_items`, `email_delivery_logs`, `create_v1_quotation_atomic(jsonb)` |
| `007_v1_payment_instructions_and_admin_rpcs.sql` | **Not yet applied (HTTP 404 on RPCs)** | `payment_instructions_json`, `generate_unique_billing_id()`, `admin_send_payment_instructions`, `admin_confirm_quotation_payment`, `admin_cancel_quotation`, `log_email_delivery_event` |

## 2. Existing vs. Missing Routes

- **Existing Admin Routes:** `/admin/quotations`, `/admin/quotations/[id]`, `/admin/payments`, `/admin/invoices`, `/admin/email-logs`.
- **Missing Admin Routes:** `/admin` overview dashboard (currently redirects), `/admin/projects`, `/admin/projects/[id]`, `/admin/clients`, `/admin/clients/[id]`, `/admin/settings`, plus sidebar/topbar shell and modal confirmation dialogs.
- **Existing Customer Routes:** `/portal`, `/portal/request-project`, `/portal/requests`, `/portal/requests/[id]`, `/portal/invoices`, `/portal/invoices/[id]`, `/portal/profile`, `/portal/settings`.
- **Missing Customer Routes:** `/portal/projects`, `/portal/projects/[id]` (with Realtime status sync), `/portal/payments`.

## 3. Security & Role Controls

- Server-side `requireAdminContext()` (`src/lib/auth/admin.ts`) verifies authenticated user + verified email + `profiles.role === 'admin'`.
- Customers cannot modify `profiles.role` (enforced by `prevent_profile_role_escalation()` trigger + RLS `with check (role = 'customer')`).
- Customers cannot update `quotation_requests.payment_status` or insert `invoices` / `payment_records` (RLS restricts `INSERT`/`UPDATE` to `public.is_admin()`).
- Initial admin provisioning is performed securely via Supabase SQL Editor (no public admin signup route).
