# STARKVEN Technologies — Supabase Configuration Checklist

1. **Database Migration**: Run `supabase/migrations/001_phase3_customer_portal.sql` in the Supabase SQL Editor.
2. **Email Provider**: In **Authentication -> Providers -> Email**, enable **Email** and **Confirm email**.
3. **Email Templates**: In **Authentication -> Email Templates**:
   - Paste `supabase/templates/confirm-signup.html` into **Confirm signup**.
   - Paste `supabase/templates/reset-password.html` into **Reset password**.
4. **URL Configuration**:
   - **Site URL**: `https://starkventechnologies.com` (or `http://localhost:3000` for local dev)
   - **Redirect URLs**: `http://localhost:3000/auth/callback`, `https://starkventechnologies.com/auth/callback`
5. **Custom SMTP**: Configure Resend SMTP in **Authentication -> SMTP Settings** (see `RESEND_SMTP_SETUP.md`).
