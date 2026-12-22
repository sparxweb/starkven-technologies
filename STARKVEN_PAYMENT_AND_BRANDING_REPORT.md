# STARKVEN TECHNOLOGIES — PAYMENT WORKFLOW REPLACEMENT & BRAND IDENTITY REPORT

**Date:** 2026-12-13  
**Scope:** Google Forms Payment Verification Workflow, Legacy Payment Deprecation, Official STARKVEN Logo Suite & Cross-Platform Brand Integration, Legal Updates, and Verification  
**Deployment Status:** NOT deployed (local production build and test verification only, per instructions)

---

## 1. Executive Summary

The custom portal payment submission and online gateway workflow has been replaced with a controlled **Google Forms payment verification workflow** (`GOOGLE_PAYMENT_FORM_URL`) paired with strict manual administrator verification (`Pending Verification`, `Verified`, `Rejected`, `Request More Information`). Historical payment records, invoices, quotation histories, refund records, audit logs, authentication, and Supabase RLS policies remain fully preserved without destructive database drops.

Simultaneously, the official STARKVEN Technologies metallic purple logo has been processed into a unified production asset suite and integrated across the public website, authentication flows, customer portal, admin dashboard, loading screens, transactional emails, PDF quotations/receipts, browser icons, and Open Graph sharing metadata.

---

## 2. Google Forms Payment Workflow Implementation

### A. Central Configuration & Prefill Helper (`src/lib/payments/google-form.ts`)
- Added `sanitizeGoogleFormBaseUrl(raw)` enforcing `https:` and restricting hosts strictly to `docs.google.com` or `forms.gle` to prevent open-redirect or phishing URL misconfiguration.
- Added `getConfiguredGooglePaymentFormUrl(overrideUrl?)` and `resolveGooglePaymentFormUrl(prefill?, overrideUrl?)` reading `GOOGLE_PAYMENT_FORM_URL` from environment configuration (or Admin Settings fallback).
- Added optional non-sensitive Google Form prefill parameter support (`GOOGLE_PAYMENT_FORM_ENTRY_QUOTE_REF`, `GOOGLE_PAYMENT_FORM_ENTRY_NAME`, `GOOGLE_PAYMENT_FORM_ENTRY_EMAIL`, `GOOGLE_PAYMENT_FORM_ENTRY_BUSINESS`, `GOOGLE_PAYMENT_FORM_ENTRY_AMOUNT`) using `usp=pp_url`.
- Updated `.env.example` with `GOOGLE_PAYMENT_FORM_URL` and optional `GOOGLE_PAYMENT_FORM_ENTRY_*` variables, marking `RAZORPAY_*` and `STRIPE_*` gateway keys as deprecated.

### B. Customer Payment Experience
- **`src/components/portal/PortalPaymentInstructionsCard.tsx`**:
  - Displays official `<BrandLogo size="xs" />`, quotation reference, customer name & business name, package/project name, total quotation amount, amount currently due, configured payment instructions, configured account details, and official admin-uploaded merchant UPI QR code.
  - Provides a prominent **"Submit Payment Details"** button opening `GOOGLE_PAYMENT_FORM_URL` in a new browser tab (`target="_blank" rel="noopener noreferrer"`).
  - Displays a clear configuration-required warning when `GOOGLE_PAYMENT_FORM_URL` is not configured.
  - Explicitly warns customers never to provide UPI PINs, bank passwords, OTPs, card PINs, or banking login credentials.
- **`src/app/portal/requests/[id]/page.tsx` & `src/app/portal/projects/[id]/page.tsx`**:
  - Wired `resolveGooglePaymentFormUrl` and `getMerchantPaymentSettings` to `PortalPaymentInstructionsCard`.
  - Preserved read-only historical `payment_submissions` display on `requests/[id]`.
- **`src/lib/payments/qr-preview-server.ts`**:
  - Removed dynamic/runtime QR generation; resolves only active official `merchant_qr_codes` uploaded by an administrator via signed `payment-assets` storage URLs.

### C. Administrator Manual Verification & Actions
- **`src/components/admin/AdminQuotationActions.tsx`**:
  - Removed the obsolete `"Generate Exact-Amount UPI QR"` generator button and unused `QRCode` import.
  - Added verification inspection header showing Customer Name, Quotation Reference, Expected Amount, and current Verification Status.
  - Added `Sender Name` field and all 4 manual verification controls:
    1. **Verify & Confirm** (`/api/admin/quotations/[id]/confirm-payment`)
    2. **Pending Verification** (`mark_pending_verification`)
    3. **Request More Info** (`request_more_info`)
    4. **Reject Payment** (`reject_payment`)
- **`src/app/api/admin/quotations/[id]/payment-action/route.ts`**:
  - Implemented `mark_pending_verification`, `reject_payment`, and `request_more_info` actions with server-side `requireAdminContext()`, CSRF verification, audit logging, and customer notifications.
- **`src/app/api/admin/quotations/[id]/confirm-payment/route.ts`**:
  - Enforces `requireAdminContext()`, updates payment ledger & invoice records, supports partial payments (`isPartial` keeps quotation `partially_paid` and does NOT activate the project until full payment conditions are satisfied), activates projects via `admin_create_project_from_quotation` only when `!isPartial`, and dispatches `sendPaidReceiptEmail` with `packageName`.
- **`src/app/admin/settings/page.tsx` & `src/components/admin/AdminPaymentSettingsCard.tsx`**:
  - Displays live configuration readiness/warning for `GOOGLE_PAYMENT_FORM_URL` alongside merchant UPI/bank settings.

---

## 3. Obsolete Payment Implementation Deprecation (Data Preserved)

- **Deleted Component**: `src/components/portal/CustomerPaymentReportForm.tsx` (replaced by Google Forms workflow).
- **Updated Component**: `src/components/portal/QuotationDecisionPanel.tsx` (removed obsolete `/api/portal/payments/initiate` fetch and online gateway initiation UI).
- **Deprecated API Endpoints (HTTP `410 Gone`, `PAYMENT_WORKFLOW_DEPRECATED`)**:
  - `src/app/api/portal/payments/report/route.ts`
  - `src/app/api/portal/payments/initiate/route.ts`
  - `src/app/api/webhooks/payments/route.ts`
- **Database Preservation**: Zero tables or columns were dropped; all existing `payment_records`, `payment_submissions`, `invoices`, `invoice_items`, `quotation_requests`, refunds, and `admin_audit_logs` remain intact.

---

## 4. Official STARKVEN Logo Suite & Brand Integration

### Asset Suite Generated
- `public/brand/starkven-logo.webp` (`1024x341` RGBA lossless WebP)
- `public/brand/starkven-logo-transparent.png` (`1024x341` RGBA PNG)
- `public/brand/starkven-logo.png` (`1024x341` RGB white-flattened PNG for PDFs and HTML emails)
- `public/brand/starkven-icon.png` (`256x256` icon mark)
- `public/brand/apple-touch-icon.png` & `src/app/apple-icon.png` (`180x180` Apple touch icon)
- `public/brand/favicon.ico` (`32x32` ICO)
- `src/app/icon.png` (`128x128` app icon; placeholder `src/app/icon.svg` removed)
- `src/app/opengraph-image.png` (`1200x630` Open Graph image)

### Integration Locations
- **Shared Component**: `src/components/brand/BrandLogo.tsx` (`size: "xs" | "sm" | "md" | "lg"`, `unoptimized` to preserve lossless WebP alpha channel).
- **Website, Auth, Portal & Admin UI**: Navigation header, footer, login, signup, forgot-password, reset-password, customer portal layout, admin dashboard layout, `src/app/loading.tsx`, `src/app/portal/invoices/[id]/page.tsx`, and `src/components/portal/PortalPaymentInstructionsCard.tsx`.
- **Transactional Emails (`src/lib/email/quotations.ts`)**: Added `renderBrandEmailHeader()` embedding `${siteUrl}/brand/starkven-logo.png` across quotation submission emails, payment instructions, paid receipt approvals (with package name, verified amount, next steps, and support contact), payment rejections, new `sendPaymentMoreInfoEmail`, and admin test emails.
- **PDF Quotations & Paid Receipts (`src/lib/pdf/documents.ts`)**: Embedded `public/brand/starkven-logo.png` via `pdfDoc.embedPng()` in the header bar of both `buildQuotationPdfBuffer` and `buildInvoiceReceiptPdfBuffer` with crisp white brand plate and safe fallback.

---

## 5. Legal & Privacy Policy Updates (`src/config/legal.ts`)

Updated Privacy Policy and Terms of Service across `en`, `fr`, `ar`, and `ur` (`lastUpdated: "2026-12-13"`):
- Explains the Google Forms payment confirmation process and that transaction references are collected solely to verify payment.
- Explicitly states STARKVEN never collects or stores UPI PINs, OTPs, bank passwords, card PINs, or internet banking login credentials.
- Clarifies that customer names, email addresses, and transaction references are retained securely under Supabase RLS for business and statutory accounting records.
- States clearly that submitting Google Form details does not automatically mark a quotation as paid or activate a project.

---

## 6. Verification & Test Results

All automated checks ran after the final edit and passed with **0 failures** and **0 skipped cases**:

| Check | Command / Scope | Result |
|---|---|---|
| **TypeScript** | `npx tsc --noEmit` | **Passed** (0 errors) |
| **ESLint** | `npm run lint` | **Passed** (0 errors) |
| **Production Build** | `npm run build` (Next.js 16.4.6 Turbopack, 56 static/dynamic routes) | **Passed** |
| **Unit & Integration Suite** | 76 tests across 16 test files (`tests/*.test.ts` including `tests/google-forms-payment.test.ts`) | **76/76 Passed** (0 failed, 0 skipped) |
| **Local Production HTTP Probe** | `next start -p 3100` live HTTP verification (`/` 200, `/login` 200, `/brand/*` 200, `/icon.png` 200, `/apple-icon.png` 200, `/opengraph-image.png` 200, `/portal` 307, `/admin` 307, deprecated `/api/portal/payments/report`, `/api/portal/payments/initiate`, `/api/webhooks/payments` `410`) | **Passed** |

### 14-Scenario Coverage Summary (`tests/google-forms-payment.test.ts`)
1. Customer opens payment instructions -> Correct quotation & amount (`PortalPaymentInstructionsCard`).
2. Customer scans QR -> Configured official QR asset resolved; zero fake/dynamic QR generation.
3. Customer opens Google Form -> Valid `https://docs.google.com/forms/...` / `forms.gle` URL + non-sensitive prefill params.
4. Missing form URL -> Clear configuration-required state (`configured: false`).
5. Customer submits payment details -> No automatic approval; deprecated `/report` returns `410`.
6. Customer accesses admin verification -> Blocked with `401`/`403` (`evaluateAdminAccess`).
7. Admin verifies payment -> Payment record & ledger updated via `requireAdminContext` + `confirm-payment`.
8. Admin rejects payment -> Status updated and `sendPaymentRejectedEmail` dispatched.
9. Admin verifies partial payment -> `isPartial` keeps `partially_paid` and blocks full activation.
10. Verified customer receives approval email -> Includes STARKVEN PNG logo, verified amount, package details, next steps, and masked reference.
11. Project activation -> `admin_create_project_from_quotation` runs only when `!isPartial`.
12. PDF generation -> Valid `%PDF-` buffers containing embedded `/Subtype /Image` STARKVEN PNG logo.
13. Customer data isolation -> Cross-customer invoice access blocked with `403`.
14. Existing history preserved -> Deprecated routes return `410` without mutating DB; all `public/brand/` and `src/app/` assets verified present.

---

## 7. Remaining Manual Configuration Before Going Live

1. **Create & Configure Google Form**:
   - Create the official STARKVEN payment confirmation Google Form collecting: Customer full name, Registered email, Business name, Quotation reference ID, Amount paid, Payment date, UPI app used, Transaction/UPI reference number, Payment sender name, optional payment screenshot upload, and clear notice never to share UPI PINs/OTPs/bank passwords.
   - Set `GOOGLE_PAYMENT_FORM_URL` (and optional `GOOGLE_PAYMENT_FORM_ENTRY_*` field IDs) in your production `.env` / hosting environment (or in `/admin/settings`).
2. **Verify Production Email Sender Domain**:
   - Ensure `EMAIL_FROM` uses a verified STARKVEN domain in Resend (not `onboarding@resend.dev`) with SPF/DKIM configured.
3. **Upload Official Merchant UPI QR in Admin Settings**:
   - Upload the official merchant UPI QR image in `/admin/settings` so `merchant_qr_codes` serves the verified QR asset.
