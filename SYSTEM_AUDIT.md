# SYSTEM AUDIT (`SYSTEM_AUDIT.md`)

**Date:** 2026-12-13  
**Scope:** STARKVEN Technologies Next.js 16 App Router application

## Key Findings
1. **Resend Warning Leak in Payment Workflow**: `src/components/admin/AdminQuotationActions.tsx` renders `!senderDiagnostics.canSendToExternalCustomers` (`"EMAIL_FROM uses Resend testing address (onboarding@resend.dev)..."`) even though Google Form payment requests are now sent manually by the administrator without Resend.
2. **Payment Request Still Coupled to Automated Email Dispatch**: `src/app/api/admin/quotations/[id]/instructions/route.ts` and `AdminQuotationActions.tsx` still invoke `sendGoogleFormPaymentRequestEmail` via Resend instead of providing a manual Copy Link / Open Form / Preview & Copy Email Text / Mark Manually Sent workflow.
3. **Approved Google Form URL Not Set as Default**: `https://forms.gle/uCW4Q1tmTW7t1zAV8` is not yet configured as the central default in `src/lib/payments/google-form.ts` and `.env.example`.
4. **Overpayment & Currency Guard Gaps in Payment Verification**: `confirm-payment/route.ts` needs explicit overpayment guard (prevent exceeding outstanding balance unless admin explicitly records an approved adjustment/overpayment) and currency validation.
5. **Project Status Constraint Mismatch**: `010_master_completion_operations_and_i18n.sql` restricts `projects.status` to `('not_started', 'in_progress', 'under_review', 'completed', 'on_hold', 'cancelled')`, missing `'active'` and approval metadata (`approved_by`, `approved_at`, `approved_amount_inr`, `approved_payment_record_id`).
6. **Public Receipt Verification Privacy**: `/verify-payment/[verificationId]` should display masked customer name and partially masked verification ID alongside status/amount/date, and receipt PDFs should show `Previously verified`, `Current verified payment`, `Total quotation`, `Total verified to date`, `Outstanding balance`, and `PARTIALLY PAID` vs `FULLY PAID`.
