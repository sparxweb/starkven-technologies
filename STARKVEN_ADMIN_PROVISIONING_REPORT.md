# STARKVEN — Secure First Admin Account Provisioning Report

## 1. Exact Root Cause of the SQL Editor Error

In `supabase/migrations/001_phase3_customer_portal.sql` (lines 149–168), `public.prevent_profile_role_escalation()` blocks any `UPDATE` to `public.profiles.role` unless:
```sql
coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role'
```
When you run `UPDATE public.profiles SET role = 'admin'` directly in **Supabase SQL Editor**, the query executes as `postgres` / `supabase_admin` outside PostgREST, so `request.jwt.claim.role` is empty (`''`). Therefore `'' <> 'service_role'` triggers:
`Role changes are restricted to server-side administration.`

This confirms the trigger is working properly to block unauthorized role escalation.

---

## 2. Secure Provisioning Architecture Implemented

Instead of disabling or weakening `prevent_profile_role_escalation()` or RLS:

- **`src/lib/supabase/admin.ts`** *(new)* — Server-only Supabase administrative client using `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` (never exposed to browser bundles).
- **`POST /api/admin/bootstrap`** (`src/app/api/admin/bootstrap/route.ts`, *new*) — Controlled, idempotent initial-admin provisioning endpoint:
  1. Requires server-only `ADMIN_BOOTSTRAP_SECRET` (if unset, returns `403 BOOTSTRAP_DISABLED`).
  2. Verifies the secret in constant time (`crypto.timingSafeEqual`).
  3. Verifies the caller is authenticated (`supabase.auth.getUser()`) and email-verified (`isEmailVerifiedUser(user)`).
  4. Permits **only** the designated initial admin (`id === '620bbdfb-d20a-49c2-a528-8d38efd48563'` AND `email === 'starkventech@gmail.com'`).
  5. Checks if another admin already exists (rejects arbitrary promotions; returns `alreadyAdmin: true` idempotently if already provisioned).
  6. Updates `public.profiles.role = 'admin'` via `createSupabaseAdminClient()`, which sends a `service_role` JWT through PostgREST so `prevent_profile_role_escalation()` allows the change cleanly.
  7. Re-reads `public.profiles` from the database to verify `role === 'admin'` and logs an audit entry in `public.customer_notifications`.

---

## 3. Exact Manual Steps Required to Provision Your Admin Account

1. **Add server-only keys to `.env.local`** (never share these in chat or commit `.env.local`):
   - Set `SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-or-secret-key>` (from **Supabase Dashboard → Project Settings → API**).
   - Generate a random one-time bootstrap secret locally (e.g. in PowerShell):
     ```powershell
     [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
     ```
     and set `ADMIN_BOOTSTRAP_SECRET=<generated-secret>` in `.env.local`.
2. **Execute Migration `007`** in Supabase SQL Editor (`https://supabase.com/dashboard/project/vkeogkmxvzhtefejhetp/sql/new`):
   Run `supabase/migrations/007_v1_payment_instructions_and_admin_rpcs.sql`.
3. **Restart Next.js** (`npm run dev` or `npm run build && npm run start`).
4. **Provision Admin:**
   - Sign in on `/login` as `starkventech@gmail.com`.
   - In your browser DevTools Console (while signed in on the same origin) or with your session cookie, run:
     ```js
     fetch("/api/admin/bootstrap", {
       method: "POST",
       headers: {
         "Content-Type": "application/json",
         "x-admin-bootstrap-secret": "<YOUR_ADMIN_BOOTSTRAP_SECRET>"
       }
     }).then(r => r.json()).then(console.log);
     ```
   - Confirm `{ ok: true, profile: { role: "admin", ... } }`.
5. **Disable Bootstrap Permanently:**
   - Remove `ADMIN_BOOTSTRAP_SECRET` from `.env.local` (and any hosting env) and restart Next.js. Future requests to `/api/admin/bootstrap` will immediately return `403 BOOTSTRAP_DISABLED`.
6. **Verify Admin Access:**
   - Sign out and sign back in as `starkventech@gmail.com`, then open `/admin` and `/admin/projects`.

---

## 4. Security & Build Verification

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm run lint`: **PASS** (`0` errors, `0` warnings)
- Unit tests (`node --test`): **PASS** (`20 / 20`)
- `npm run build`: **PASS** (compiled cleanly with `/api/admin/bootstrap`)
- Provisioning live execution: **PENDING** your local `.env.local` `SUPABASE_SERVICE_ROLE_KEY` + `ADMIN_BOOTSTRAP_SECRET` setup.
