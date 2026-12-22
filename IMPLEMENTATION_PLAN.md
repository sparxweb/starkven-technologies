# IMPLEMENTATION PLAN (`IMPLEMENTATION_PLAN.md`)

1. **Phase 1 — Remove Resend Payment Dependency & Set Approved Google Form Default**
   - Update `src/lib/payments/google-form.ts` and `.env.example` with `https://forms.gle/uCW4Q1tmTW7t1zAV8`.
   - Remove Resend testing warning and automated Resend dispatch from `AdminQuotationActions.tsx` & `instructions/route.ts`.
2. **Phase 2 — Database Migration `015` & Payment Verification Hardening**
   - Create `supabase/migrations/015_manual_google_form_and_receipt_v2.sql` (backward-compatible).
   - Add overpayment guard, currency check (`INR`), and cumulative partial calculation in `confirm-payment/route.ts`.
3. **Phase 3 — Enhanced PDF Receipt & Public Verification**
   - Include Previously Verified, Current Verified Payment, Total Quotation, Total Verified to Date, Outstanding Balance, `PARTIALLY PAID` / `FULLY PAID` status, masked UTR, and admin verification timestamp in `buildVerifiedPaymentReceiptPdfBuffer`.
   - Update `verify_payment_receipt_public` and `/verify-payment/[verificationId]` to display masked customer name and partially masked verification ID.
4. **Phase 4 — Explicit Project Approval (`ACTIVE`)**
   - Add `Approve Project` step in `AdminQuotationActions.tsx` & `payment-action/route.ts` setting `status: 'active'` (with `in_progress` fallback pre-015), `approved_by`, `approved_at`, `approved_amount_inr`, and optional override reason.
5. **Phase 5 & 6 — Logo Consistency & Full Regression Suite**
   - Verify official `public/brand/starkven-logo.png` / `.webp` across UI, PDFs, emails, and favicons; run `tsc`, `lint`, all unit/integration tests, and `npm run build`.
