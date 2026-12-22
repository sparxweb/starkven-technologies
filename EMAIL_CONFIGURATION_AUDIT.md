# EMAIL CONFIGURATION AUDIT (`EMAIL_CONFIGURATION_AUDIT.md`)

**Date:** 2026-12-13

## Findings
- `EMAIL_FROM` is currently unset or using `onboarding@resend.dev` in testing mode, which restricts Resend API recipients to verified test addresses.
- **Decision**: Google Form payment requests are now sent **manually** by the administrator outside Resend (Copy Link, Open Form, Preview/Copy Email Text, Mark Manually Sent).
- **Action**:
  - Remove the Resend testing warning and Resend dispatch dependency from the payment request workflow (`/admin/quotations/[id]`, `AdminQuotationActions.tsx`, `instructions/route.ts`).
  - Retain Resend strictly as optional infrastructure for non-payment transactional emails (`contact`, `quotation` acknowledgement, etc.) and optional verified-receipt emailing, with truthful status reporting in `/admin/settings` and `/admin/email-logs` (never claiming an email was sent when Resend is in testing mode or unconfigured).
