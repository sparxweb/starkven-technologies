# PAYMENT WORKFLOW AUDIT (`PAYMENT_WORKFLOW_AUDIT.md`)

**Date:** 2026-12-13

## Affected Components & Routes
| Component / Route | Current State | Risk | Planned Action |
|---|---|---|---|
| `src/components/admin/AdminQuotationActions.tsx` | Shows Resend `onboarding@resend.dev` warning; sends Resend email on payment request; lacks Copy Link / Copy Email / Mark Manually Sent | High | Remove Resend warning; implement **Send Payment Form to Customer** manual flow + complete **Record & Verify** + **Approve Project** |
| `src/app/admin/quotations/[id]/page.tsx` | Missing explicit 16-item quotation breakdown (setup, monthly, add-ons, agreed initial, Meta ad budget separately) & `manual_form_sent_at` | Medium | Display complete financial summary & pass server-calculated totals |
| `src/app/api/admin/quotations/[id]/instructions/route.ts` | Dispatches Resend email automatically | High | Convert to `manual_form_sent` recorder (records `manual_form_sent_at`, `google_form_url`, `payment_status: 'instructions_sent'`, audit log — zero Resend call) |
| `src/app/api/admin/quotations/[id]/confirm-payment/route.ts` | Missing explicit overpayment guard (`amount > outstanding` unless `allowOverpayment`) and `previouslyVerifiedInr` snapshot for PDF | High | Enforce currency + overpayment guard, pass partial/cumulative totals to `issueVerifiedPaymentReceipt` |
| `src/app/api/admin/quotations/[id]/payment-action/route.ts` | `approve_start_project` sets `in_progress` without `'active'` / `approved_by` / `approved_at` / override reason | Medium | Support explicit project approval (`active`), `approved_by`, `approved_at`, `approved_amount_inr`, and override reason |
| `src/lib/payments/google-form.ts` | Defaults to unconfigured when `GOOGLE_PAYMENT_FORM_URL` unset | Medium | Default to approved STARKVEN Google Form `https://forms.gle/uCW4Q1tmTW7t1zAV8` while remaining configurable |
