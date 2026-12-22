# ISSUE ROOT-CAUSE REPORT (`ISSUE_ROOT_CAUSE_REPORT.md`)

**Date:** 2026-12-13

| Issue | Affected File / Table | Root Cause | Risk | Correction | Verification |
|---|---|---|---|---|---|
| Resend testing warning in payment UI | `AdminQuotationActions.tsx` | Rendered `senderDiagnostics` warning banner on quotation payment page | Confuses admin during manual Google Form workflow | Remove Resend warning from payment workflow; replace with manual Google Form send controls | Unit & UI check |
| Google Form URL not defaulted | `src/lib/payments/google-form.ts`, `.env.example` | Defaulted to `null` when `GOOGLE_PAYMENT_FORM_URL` unset | Admin has to re-enter URL on every quote | Default to `https://forms.gle/uCW4Q1tmTW7t1zAV8` (configurable) | Unit test |
| Missing manual email copy/mark-sent flow | `AdminQuotationActions.tsx`, `instructions/route.ts` | Coupled to Resend API | Fails when Resend is in testing mode | Add Copy Link, Open Form, Preview/Copy Email, Mark Manually Sent (`manual_form_sent_at`) | Unit test |
| Overpayment & cumulative partial receipt details | `confirm-payment/route.ts`, `documents.ts`, `receipt-service.ts` | Allowed unflagged overpayment; PDF lacked prior/total/outstanding breakdown | Inaccurate partial receipt balances | Enforce overpayment guard + include prior/current/total/outstanding on PDF | Unit & PDF test |
| Project status `'active'` & approval fields | `010` (`projects_status_check`), `payment-action/route.ts` | Constraint lacked `'active'` and approval metadata | Cannot mark project `ACTIVE` with approval audit fields | Add `015` migration + explicit `Approve Project` action | Unit test & build |
| Public verification masking | `014` RPC, `verify-payment/[verificationId]/page.tsx` | Missing masked customer name & masked verification ID display | Incomplete verification metadata | Return masked customer name & show partially masked verification ID | Unit test |
