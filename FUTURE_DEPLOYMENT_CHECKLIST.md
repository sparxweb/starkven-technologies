# STARKVEN Technologies — Future Deployment Checklist

**Important:** No live deployment, DNS edits, or production database changes were executed in this completion assignment. Follow this sequential checklist when launching to production.

---

## Phase A — Database Migration & Verification
- [ ] Take a manual Supabase database backup snapshot prior to running Migration `010`.
- [ ] Review and execute [`supabase/migrations/010_master_completion_operations_and_i18n.sql`](supabase/migrations/010_master_completion_operations_and_i18n.sql) inside **Supabase SQL Editor**.
- [ ] Confirm new tables exist with RLS enabled (`contact_enquiries`, `projects`, `project_milestones`, `project_milestone_items`, `project_internal_notes`, `project_activity_logs`, `admin_notifications`, `payment_gateway_events`, `content_translations`).
- [ ] Confirm `profiles.preferred_language` accepts all 30 codes (including `ur`, `pt`, `bn`, `fa`, `sw`, `zh-TW`).

## Phase B — Hosting Environment & Secrets
- [ ] Set `NEXT_PUBLIC_SITE_URL` to your production `https://` origin.
- [ ] Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] Configure `RESEND_API_KEY`, verified custom `EMAIL_FROM`, and `MANAGER_NOTIFICATION_EMAIL=starkventech@gmail.com`.
- [ ] Ensure `ADMIN_BOOTSTRAP_SECRET` is **NOT** set in any hosting environment.
- [ ] Configure online payment gateway secrets (`RAZORPAY_*` or `STRIPE_*`) only if enabling instant online checkout; otherwise leave unset for manual payment verification.

## Phase C — DNS, Resend Domain Verification & Supabase Auth
- [ ] Add custom sender domain inside Resend Dashboard and publish SPF (TXT), DKIM, and DMARC records on DNS.
- [ ] Set Supabase Custom SMTP to Resend (`smtp.resend.com`) and configure production Site URL + Redirect URLs.
- [ ] Log into `/admin/settings` after deploy and click **Run Live Verification Check** to confirm DNS status `verified` and `siteHttpsReady: true`.

## Phase D — Post-Deploy Smoke Checks
- [ ] Submit a real test enquiry via `/contact` and confirm it appears in `/admin/leads` and `starkventech@gmail.com`.
- [ ] Run authenticated admin smoke checks across `/admin`, `/admin/quotations/[id]` (milestones + internal note verification), `/admin/payments` (Export CSV), and `/admin/invoices` (Resend Receipt + PDF).
- [ ] Test a customer account session on `/portal/milestones` (verify internal admin notes never appear), `/portal/requests/[id]` (Approve/Reject), and `/portal/notifications`.
- [ ] Run Lighthouse & Search Console inspection against production `https://` URLs and submit `/sitemap.xml`.
