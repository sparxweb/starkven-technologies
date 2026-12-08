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

## Phase B — Hosting Environment & Secrets
- [ ] Set `NEXT_PUBLIC_SITE_URL` to your production `https://` origin.
- [ ] Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] Configure `RESEND_API_KEY`, verified custom `EMAIL_FROM`, and `MANAGER_NOTIFICATION_EMAIL=starkventech@gmail.com`.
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
