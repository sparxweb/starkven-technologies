# STARKVEN — Migration 007 Database Function Verification

**Target Supabase Project:** `vkeogkmxvzhtefejhetp.supabase.co`  
**Migration Inspected:** `supabase/migrations/007_v1_payment_instructions_and_admin_rpcs.sql`  
**Database Changes Made:** None (no corrective migration required)

---

## 1. Expected vs. Actual Function Names

| Queried Name | Actual Name in Migration `007` | Live Supabase Check (`vkeogkmxvzhtefejhetp`) | Application Usage |
| :--- | :--- | :--- | :--- |
| `admin_cancel_quotation` | `public.admin_cancel_quotation(uuid, text)` | **FOUND** | `src/app/api/admin/quotations/[id]/cancel/route.ts` |
| `admin_send_payment_instructions` | `public.admin_send_payment_instructions(uuid, text, text, integer, text)` | **FOUND** | `src/app/api/admin/quotations/[id]/instructions/route.ts` |
| `log_email_delivery_event` | `public.log_email_delivery_event(uuid, text, text, text, text, text, text)` | **FOUND** | `src/lib/email/quotations.ts` |
| `admin_confirm_payment` *(typo in query)* | **`public.admin_confirm_quotation_payment(uuid, integer, date, text, text, text, text)`** | **FOUND** (verified via live PostgREST call returning `HTTP 401` for `anon`) | `src/app/api/admin/quotations/[id]/confirm-payment/route.ts` |
| `generate_unique_billing_id` | `public.generate_unique_billing_id()` | **FOUND** (`HTTP 401` for `anon`) | Called internally by `admin_confirm_quotation_payment` |

---

## 2. Root Cause of the 3-Row Query Result

- Migration `007` did **not** partially fail, and the application does **not** reference an obsolete function.
- Both `007_v1_payment_instructions_and_admin_rpcs.sql` (line 140) and `src/app/api/admin/quotations/[id]/confirm-payment/route.ts` (line 71) use **`admin_confirm_quotation_payment`**.
- The verification query returned 3 rows instead of 4 solely because it filtered for `'admin_confirm_payment'` rather than `'admin_confirm_quotation_payment'`.
- **Corrective migration required?** **No.** Do not rerun `007`.

---

## 3. Verification SQL (Run in Supabase SQL Editor)

```sql
select
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  p.prosecdef as security_definer,
  p.proconfig as config
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'admin_cancel_quotation',
    'admin_send_payment_instructions',
    'admin_confirm_quotation_payment',
    'log_email_delivery_event',
    'generate_unique_billing_id'
  )
order by p.proname;
```

---

## 4. Security & RLS Verification

- **Admin-Only Execution:** `admin_confirm_quotation_payment`, `admin_send_payment_instructions`, and `admin_cancel_quotation` are `SECURITY DEFINER` with `set search_path = public`, revoke `public`/`anon` execute, grant `authenticated`, and enforce `if not public.is_admin() and current_setting('request.jwt.claim.role', true) <> 'service_role' then raise exception 'Admin authorization required.'; end if;`.
- **Atomic & Idempotent Payment Confirmation:** `admin_confirm_quotation_payment` locks the `quotation_requests` row `FOR UPDATE`, returns the existing invoice if `invoices.quotation_id` already exists (`duplicate: true`), generates a unique 6-character `billing_id`, inserts `payment_records`, `invoices`, and `invoice_items`, updates `quotation_requests` (`status = 'paid'`, `payment_status = 'paid'`), and records `quotation_status_history`.
- **Customer Isolation:** `quotation_requests`, `invoices`, `invoice_items`, and `payment_records` RLS policies allow `SELECT` only where `auth.uid() = customer_id or public.is_admin()`.
- **Live PostgREST Probe (`anon`):** `generate_unique_billing_id` and `admin_confirm_quotation_payment` both returned **`HTTP 401`** (blocked for unauthenticated/anonymous callers).
