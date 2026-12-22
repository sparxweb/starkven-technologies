# STARKVEN Technologies — Final Environment Configuration Report

**Date:** 2026-12-19  
**Status:** **`PARTIALLY COMPLETE`** (Local `.env.local` has core Supabase + Resend keys; production secrets & optional variables remain unconfigured)

---

## Variable Presence Matrix (Names Only — Zero Values Printed)

| Variable | Scope | `.env.local` | `.env.example` |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public (Browser + Server) | `[SET]` | Documented |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (Browser + Server) | `[SET]` | Documented |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Secret | `[SET]` | Documented |
| `RESEND_API_KEY` | Server-only Secret | `[SET]` | Documented |
| `EMAIL_FROM` | Server Config | `[SET]` | Documented |
| `MANAGER_NOTIFICATION_EMAIL` | Server Config | `[SET]` | Documented |
| `NEXT_PUBLIC_SITE_URL` | Public (HTTPS for HSTS & SEO) | **MISSING** | Documented |
| `CRON_SECRET` | Server-only Secret | **MISSING** | Documented |
| `RECEIPT_HMAC_SECRET` | Server-only Secret | **MISSING** | Documented |
| `RESEND_WEBHOOK_SECRET` | Server-only Secret | **MISSING** | Documented |
| `GOOGLE_PAYMENT_FORM_URL` | Server/Config | **MISSING** | Documented |

Generate independent random values for `CRON_SECRET` and `RECEIPT_HMAC_SECRET` (never reuse):
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Configure all production values directly in your hosting provider's secret manager (never commit `.env.local`).
