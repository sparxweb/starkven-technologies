# STARKVEN Technologies — Deployment Checklist

**Important:** No live deployment, DNS edits, or production database changes have been executed. Follow this sequential checklist when launching to production.

---

## Phase A — Manual Migration `010` Execution & Verification
1. Take a manual Supabase database backup snapshot prior to running Migration `010`.
2. Review and execute [`supabase/migrations/010_master_completion_operations_and_i18n.sql`](supabase/migrations/010_master_completion_operations_and_i18n.sql) inside **Supabase SQL Editor**.
3. Run these read-only verification queries in Supabase SQL Editor after execution:

```sql
-- 1. Verify all 9 new tables exist and have RLS enabled
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'contact_enquiries', 'projects', 'project_milestones',
    'project_milestone_items', 'project_internal_notes',
    'project_activity_logs', 'admin_notifications',
    'payment_gateway_events', 'content_translations'
  )
order by tablename;

-- 2. Verify profiles language & currency constraints include 30 languages and 23 currencies
select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.profiles'::regclass
  and conname in ('profiles_preferred_language_check', 'profiles_preferred_currency_check');

-- 3. Verify customer_respond_quotation & admin_create_project_from_quotation RPCs exist
select proname, prosecdef
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('customer_respond_quotation', 'admin_create_project_from_quotation');
```

## Phase A2 — Manual Migration `011` Execution & Verification
1. After verifying Migration `010`, review and execute [`supabase/migrations/011_master_payment_email_privacy_remediation.sql`](supabase/migrations/011_master_payment_email_privacy_remediation.sql) in **Supabase SQL Editor**.
2. Verify Migration `011` tables, private buckets, `quotation_requests` version columns, and payment RPCs:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('payment_submissions', 'merchant_qr_codes')
order by tablename;

select id, public from storage.buckets
where id in ('payment-evidence', 'payment-assets');

select proname, prosecdef
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in (
    'admin_confirm_quotation_payment_v2',
    'admin_reject_payment_submission',
    'admin_record_refund'
  );
```

## Phase A3 — Manual Migration `012` Execution & Verification
1. Execute [`supabase/migrations/012_master_stabilization_grants_settings_audit.sql`](supabase/migrations/012_master_stabilization_grants_settings_audit.sql) inside **Supabase SQL Editor** strictly **after** `010` and `011` succeed.
2. Confirm `012` grants (`authenticated` + `service_role`), new tables (`email_webhook_events`, `merchant_payment_settings`, `admin_audit_logs`), updated constraints, and hardened RPCs:

```sql
-- 1. Verify Migration 012 tables & RLS
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('email_webhook_events', 'merchant_payment_settings', 'admin_audit_logs')
order by tablename;

-- 2. Verify authenticated & service_role table privileges across core operational tables
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('authenticated', 'service_role')
  and table_name in (
    'quotation_requests', 'quotation_status_history', 'payment_records',
    'email_delivery_logs', 'customer_notifications', 'merchant_payment_settings', 'admin_audit_logs'
  )
order by grantee, table_name, privilege_type;

-- 3. Verify execute grants on admin RPCs
select routine_name, grantee, privilege_type
from information_schema.routine_privileges
where routine_schema = 'public'
  and routine_name in ('is_admin', 'admin_send_payment_instructions')
  and grantee in ('authenticated', 'service_role')
order by routine_name, grantee;
```

## Phase B — Hosting Environment & Secrets
- [ ] Set `NEXT_PUBLIC_SITE_URL` to your production `https://` origin.
- [ ] Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] Configure `EMAIL_PROVIDER=resend` (or `relay`), `RESEND_API_KEY`, verified custom `EMAIL_FROM` (replace `onboarding@resend.dev`), `EMAIL_REPLY_TO`, `EMAIL_TEST_MODE=false`, `EMAIL_MAX_RETRIES=5`, `RESEND_WEBHOOK_SECRET`, and `MANAGER_NOTIFICATION_EMAIL=starkventech@gmail.com`.
- [ ] In `/admin/settings`, save STARKVEN's verified Merchant Bank Transfer & UPI defaults (centralized SSoT).
- [ ] Confirm `ADMIN_BOOTSTRAP_SECRET` is **NOT** set in any hosting environment.
- [ ] Configure `RAZORPAY_*` / `STRIPE_*` only if enabling online gateway checkout; otherwise leave unset for manual payment verification.

## Phase C — DNS, Resend Domain Verification & Supabase Auth
- [ ] Add custom sender domain in Resend Dashboard and publish SPF, DKIM, and DMARC records.
- [ ] Configure Supabase Custom SMTP (`smtp.resend.com`), production Site URL, Additional Redirect URLs (`/auth/callback`), and 8-digit OTP templates (`supabase/templates/*.html`).
- [ ] Log into `/admin/settings` after deploy and click **Run Live Verification Check** to confirm DNS status `verified` and `siteHttpsReady: true`.

## Phase D — Post-Deploy Smoke Checks
- [ ] Submit a test enquiry via `/contact` and confirm it appears in `/admin/leads` and `starkventech@gmail.com`.
- [ ] Verify `/admin` and `/portal` authenticated workflows (milestones, private internal notes isolation, CSV export, receipt resend).
- [ ] Submit `/sitemap.xml` and run Google Lighthouse against production `https://` URLs.
