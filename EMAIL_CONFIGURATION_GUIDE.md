# STARKVEN Technologies — Email Configuration Guide (Resend)

## 1. Required Server-Only Environment Variables

Add these variables to `.env.local` (for local development) and to your hosting provider's Environment Variables (e.g., Vercel Project Settings) — **never prefix them with `NEXT_PUBLIC_`**:

```env
RESEND_API_KEY=re_your_api_key_here
EMAIL_FROM=STARKVEN Technologies <billing@yourdomain.com>
MANAGER_NOTIFICATION_EMAIL=starkventech@gmail.com
```

## 2. How to Obtain & Verify

1. **Create / Sign in to Resend:** Go to [https://resend.com](https://resend.com).
2. **Verify Your Sender Domain (Required for `EMAIL_FROM`):**
   - In Resend Dashboard → **Domains → Add Domain**, add your domain (e.g. `starkventech.com`) and add the DNS `TXT` / `MX` / `CNAME` records at your domain registrar.
   - Until a custom domain is verified, Resend restricts `onboarding@resend.dev` to sending only to your own Resend account email.
3. **Generate API Key:**
   - In Resend Dashboard → **API Keys → Create API Key** (Sending access) and copy it into `RESEND_API_KEY`.
4. **Restart Next.js** (`npm run dev` or redeploy) after updating environment variables.
