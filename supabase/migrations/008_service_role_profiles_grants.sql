-- STARKVEN Technologies — Minimal service_role Table Grants for Initial Admin Provisioning
-- Additive, least-privilege migration. Does NOT grant ALL PRIVILEGES, does NOT alter
-- anon/authenticated grants, does NOT disable RLS, and does NOT modify triggers or policies.

-- 1. Allow service_role to resolve objects in the public schema
grant usage on schema public to service_role;

-- 2. Allow service_role only SELECT and UPDATE on public.profiles
--    Required by POST /api/admin/bootstrap to inspect existing admins, promote the
--    designated initial admin, and re-verify the resulting role.
grant select, update on table public.profiles to service_role;

-- 3. Allow service_role only INSERT on public.customer_notifications
--    Required by POST /api/admin/bootstrap to record the provisioning audit event.
grant insert on table public.customer_notifications to service_role;
