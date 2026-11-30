# STARKVEN Technologies — Environment Setup Guide

## Required Environment Variables (`.env.local`)
Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

## Database Migration
Apply `supabase/migrations/001_phase3_customer_portal.sql` in the Supabase SQL Editor or via Supabase CLI (`supabase db push`).

## Behavior When Unconfigured
When `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` are not set:
- `/login`, `/signup`, `/forgot-password`, and `/reset-password` render an explicit status banner stating Supabase credentials are not configured (no fake login is simulated).
- `/portal/*` continues to enforce route protection by redirecting unauthenticated requests to `/login?next=...`.
- `/api/portal/requests` and `/api/portal/profile` return HTTP `503` with `code: "BACKEND_NOT_CONFIGURED"`.
