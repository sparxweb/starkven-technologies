# STARKVEN Technologies — Database & Profile Setup

Migration file: `supabase/migrations/001_phase3_customer_portal.sql`

## `public.profiles` Table & Security
- `id uuid primary key references auth.users(id) on delete cascade`
- `email text not null`, `full_name text`, `business_name text`, `phone text`, `website_url text`
- `role text not null default 'customer' check (role in ('customer', 'admin'))`
- `created_at`, `updated_at` (`timestamptz`)

## Trusted Triggers & RLS
- `public.handle_new_user()` (`SECURITY DEFINER`) provisions `profiles` idempotently (`ON CONFLICT (id) DO NOTHING`) and forces `role = 'customer'` regardless of client metadata.
- `public.prevent_profile_role_escalation()` (`BEFORE UPDATE`) blocks any `role` modification unless executed with `service_role`.
- RLS is enabled on `profiles`, `project_requests`, `project_request_items`, `project_request_notes`, and `customer_notifications`.
- Customers can only read/update their own permitted fields (`auth.uid() = id`).
