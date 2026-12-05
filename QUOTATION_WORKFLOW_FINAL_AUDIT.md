# STARKVEN Technologies — Quotation Workflow Final Audit

**Project Host:** `vkeogkmxvzhtefejhetp.supabase.co`  
**Preserved Quotation:** `SVQ-20261205-728EDB` (`pending_payment`, `unpaid`, First Payment `₹10,748`, Recurring Monthly `₹6,999`) — untouched.

## 1. Security & RLS Audit

- **Browser Exposure:** Zero `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, or `EMAIL_FROM` references exist in client components or `NEXT_PUBLIC_*` variables.
- **Customer Isolation:** `/portal/requests`, `/portal/requests/[id]`, `/portal/invoices`, `/portal/invoices/[id]`, and `/api/portal/*/pdf` enforce `supabase.auth.getUser()`, `isEmailVerifiedUser(user)`, and `customer_id = user.id` (unless `profiles.role === 'admin'`).
- **Admin Authorization:** `/admin/*` layout and `/api/admin/*` routes call `requireAdminContext()` which verifies `profiles.role === 'admin'` on the server. All admin RPCs in `007_v1_payment_instructions_and_admin_rpcs.sql` also enforce `public.is_admin()` inside PostgreSQL.
- **No Self-Approval / No Duplicate Receipts:** Customers cannot update `payment_status`, insert `invoices`, or generate `billing_id`. `invoices.quotation_id` is `UNIQUE`, `invoices.billing_id` is `UNIQUE` (`^[A-Z0-9]{6}$`), and `admin_confirm_quotation_payment` locks the row `FOR UPDATE` and returns the existing invoice on repeat calls.

## 2. Implementation Status Matrix

- **Implemented & Verified:**
  - Server-side V1 package & add-on pricing, cart, and atomic submission (`create_v1_quotation_atomic`)
  - Standalone A4 PDF generation (`pdf-lib`) for UNPAID Quotations & PAID Receipts
  - Customer billing pages (`/portal/requests`, `/portal/requests/[id]`, `/portal/invoices`, `/portal/invoices/[id]`)
  - Protected Manager Dashboard (`/admin/quotations`, `/admin/quotations/[id]`, `/admin/payments`, `/admin/invoices`, `/admin/email-logs`)
  - TypeScript, ESLint, 18 unit tests, Next.js production build, and unauthenticated `401` API probes
- **Implemented, Pending Manual Step / Credentials:**
  - `supabase/migrations/007_v1_payment_instructions_and_admin_rpcs.sql` must be executed in Supabase SQL Editor (`vkeogkmxvzhtefejhetp`) for admin payment instructions, manual payment confirmation, 6-char `billing_id` issuance, and email log persistence.
  - `RESEND_API_KEY` and verified `EMAIL_FROM` must be set in `.env.local` (and hosting provider) for live email delivery.
