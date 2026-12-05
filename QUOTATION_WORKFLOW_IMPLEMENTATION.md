# STARKVEN Technologies — Quotation, PDF, Email, Admin & Customer Billing Implementation

## 1. Standalone A4 PDFs (`src/lib/pdf/documents.ts`)
- **Library:** `pdf-lib` (server-side Node.js runtime, WinAnsi-safe `Rs.` formatting, automatic A4 pagination with repeating table headers and `Page X of Y` footers).
- **Quotation PDF (`GET /api/portal/quotations/[id]/pdf`):** Standalone A4 `QUOTATION` with STARKVEN branding, `quote_ref`, `UNPAID` / `PAYMENT INSTRUCTIONS SENT` badge, client details, itemized table, setup vs. recurring totals, separate Meta ad budget, tax notice, and payment instructions.
- **Paid Receipt PDF (`GET /api/portal/invoices/[id]/pdf`):** Standalone A4 `PAYMENT RECEIPT` generated only when `invoices.status === 'paid'`, showing 6-character `billing_id`, `quote_ref`, verified amount received, payment date/method/reference, itemized lines, and separate future recurring charge.

## 2. Transactional Email System (`src/lib/email/quotations.ts`)
- **Provider:** Resend REST API (`https://api.resend.com/emails`) with HTML + plain-text fallback.
- **Templates Implemented:**
  - Email A: Customer Quotation Acknowledgement (`STARKVEN Technologies — Quotation Received [REFERENCE]`)
  - Email B: Manager New Quotation Notification (`starkventech@gmail.com`)
  - Email C: Payment Instructions
  - Email D: Paid Payment Confirmation & Receipt Link
  - Email E: Cancellation Update
- **Logging & Retries:** Logs outcomes (`sent`, `failed`, `skipped_unconfigured`) via `log_email_delivery_event` RPC into `email_delivery_logs`, with admin retry (`POST /api/admin/email-logs/[id]/retry`, max 5 retries).

## 3. Admin Manager Dashboard (`/admin`)
- Protected by `requireAdminContext()` (`profiles.role === 'admin'`).
- Pages: `/admin/quotations`, `/admin/quotations/[id]`, `/admin/payments`, `/admin/invoices`, `/admin/email-logs`.
- Actions: Send Payment Instructions, Record & Confirm Manual Payment (with confirmation checkbox + `admin_confirm_quotation_payment` atomic RPC), Cancel Quotation with reason, Download PDFs, Retry failed emails.

## 4. Customer Billing Portal (`/portal`)
- Pages: `/portal/requests`, `/portal/requests/[id]`, `/portal/invoices`, `/portal/invoices/[id]`.
- Updated `ProjectConfigurator.tsx` to link directly to `/api/portal/quotations/[id]/pdf` instead of `window.print()`.
