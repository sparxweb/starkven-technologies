# STARKVEN Technologies — Environment Configuration Guide

Configure environment variables strictly inside your local `.env.local` (never committed) or hosting secret manager. See `.env.example` for the authoritative template.

---

## 1. Required Variables (Core Site, Auth & Email)

| Variable | Visibility | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Production HTTPS origin (e.g. `https://starkventechnologies.com`); drives canonical URLs, `hreflang`, sitemap, receipt links, and production HSTS |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL (`https://<project>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Supabase publishable/anon key (or legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Privileged key (or `SUPABASE_SECRET_KEY`) used only server-side for enquiry deduplication/persistence and signed webhook fulfillment; **never** expose with `NEXT_PUBLIC_` |
| `RESEND_API_KEY` | **Server-Only** | Resend REST API key for quotations, instructions, receipts, receipt resends, contact notifications, milestone emails, and DNS verification checks |
| `EMAIL_PROVIDER` | **Server-Only** | Active outbound mail mode: `resend` (default), `relay` (Mode C HTTPS relay adapter), or `disabled` (Mode D — disables outbound sending without breaking quotes/payments) |
| `EMAIL_FROM` | **Server-Only** | Verified sender address in Resend (must use your verified production domain such as `STARKVEN Technologies <billing@yourdomain.com>`, NOT `onboarding@resend.dev`) |
| `EMAIL_REPLY_TO` | **Server-Only** | Reply-To mailbox shown on transactional emails (defaults to `MANAGER_NOTIFICATION_EMAIL` when omitted) |
| `EMAIL_TEST_MODE` | **Server-Only** | Set `true` to enforce Mode A (restricts delivery strictly to `MANAGER_NOTIFICATION_EMAIL` and `EMAIL_TEST_ALLOWLIST` before external provider dispatch); set `false` for production |
| `EMAIL_TEST_ALLOWLIST` | **Server-Only** | Optional comma-separated list of permitted test recipients when Mode A is active |
| `EMAIL_MAX_RETRIES` | **Server-Only** | Maximum retry attempts allowed from `/admin/email-logs` (`1`–`10`, default `5`) with exponential backoff |
| `RESEND_WEBHOOK_SECRET` | **Server-Only** | Resend webhook signing secret (`whsec_...`) used by `POST /api/webhooks/resend` to verify Svix `v1,` HMAC-SHA256 signatures and deduplicate `svix-id` events |
| `MANAGER_NOTIFICATION_EMAIL` | **Server-Only** | Internal recipient for new quotations & enquiries (`starkventech@gmail.com`) |

---

## 2. Optional Variables (Alternative Email Relay, Payment Gateways & Translation API)

All relay, gateway & translation secrets are optional until activated in production:

| Variable | Visibility | Purpose |
| :--- | :--- | :--- |
| `EMAIL_RELAY_URL` | **Server-Only** | HTTPS relay endpoint used when `EMAIL_PROVIDER=relay` (Mode C) |
| `EMAIL_RELAY_TOKEN` | **Server-Only** | Optional Bearer token sent server-side to `EMAIL_RELAY_URL` |
| `RAZORPAY_KEY_ID` | Public Key ID (Server reads & returns during order init) | Razorpay public key identifier |
| `RAZORPAY_KEY_SECRET` | **Server-Only** | Used server-side to create orders via `https://api.razorpay.com/v1/orders` |
| `RAZORPAY_WEBHOOK_SECRET` | **Server-Only** | Verifies `x-razorpay-signature` HMAC-SHA256 in `POST /api/webhooks/payments` |
| `STRIPE_SECRET_KEY` | **Server-Only** | Creates Stripe Checkout Sessions via `https://api.stripe.com/v1/checkout/sessions` |
| `STRIPE_WEBHOOK_SECRET` | **Server-Only** | Verifies `stripe-signature` (`t=...,v1=...`) HMAC-SHA256 with `300s` replay window |
| `TRANSLATION_PROVIDER_API_KEY` | **Server-Only** | Enables future external translation API requests; omitted by default so `/api/admin/translations` accurately operates in manual-review mode |

---

## 3. Deprecated / Locked Provisioning Variable

- `ADMIN_BOOTSTRAP_SECRET`: Intentionally **removed** from `.env.local`. Keep unset in production so `/api/admin/bootstrap` remains permanently locked after initial admin creation.

---

## 4. Supabase Auth & Email Settings (Dashboard Action Required Before Launch)

1. Configure Custom SMTP in **Supabase Dashboard -> Authentication -> SMTP Settings** using `smtp.resend.com` (Port `465` SSL, Username `resend`, Password `<RESEND_API_KEY>`, verified domain `EMAIL_FROM`).
2. Update **Site URL** and **Additional Redirect URLs** in Supabase Auth URL Configuration to include your production HTTPS origin and `/auth/callback`.
3. Ensure **Reset Password** email template displays `{{ .Token }}` (8-digit OTP recovery workflow at `/forgot-password`).
