# STARKVEN Technologies — RLS & Security Report

## 1. Row-Level Security (RLS) Coverage
All 5 customer portal tables have `ENABLE ROW LEVEL SECURITY` in `supabase/migrations/001_phase3_customer_portal.sql`:
- `public.profiles`
- `public.project_requests`
- `public.project_request_items`
- `public.project_request_notes`
- `public.customer_notifications`

## 2. Ownership & Role-Escalation Protections
- **Automatic Customer Role Assignment**: `public.handle_new_user()` trigger on `auth.users` forces `role = 'customer'` on every registration regardless of client `raw_user_meta_data`.
- **Role Change Lock**: `public.prevent_profile_role_escalation()` `BEFORE UPDATE` trigger on `public.profiles` blocks any `role` modification unless executed with `service_role`.
- **Policy Isolation**:
  - Customers can only `SELECT` / `INSERT` / `UPDATE` rows matching `auth.uid()`.
  - Customers can only create `project_requests` in `'draft'` or `'submitted'` status, and can only update requests while `status = 'draft'`.
  - Customers cannot create notes with `author_role = 'admin'`.
- **Server-Side Pricing Authority**: `POST /api/portal/requests` ignores client-supplied prices and recalculates `setup_fee_inr`, `monthly_fee_inr`, `ad_budget_inr`, and `requires_custom_quotation` using `validatePortalProjectRequest()` and `calculateProjectEstimate()`.
- **Open-Redirect Protection**: `sanitizeNextPath()` rejects protocol-relative (`//`) and external URLs in `?next=` parameters across `src/proxy.ts`, `/login`, `/signup`, and `/auth/callback`.
