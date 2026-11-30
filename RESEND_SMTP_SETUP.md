# STARKVEN Technologies — Resend & Supabase Custom SMTP Setup

## 1. Preferred Architecture
`Supabase Auth -> Custom SMTP (Resend) -> Customer Inbox`

Supabase's built-in mailer is rate-limited for development only and must not be used for public production signups.

## 2. External Steps Required
1. **Verify Your Sending Domain in Resend**:
   - Add your domain (e.g., `starkventechnologies.com`) in Resend -> Domains.
   - Publish the DNS records provided by Resend:
     - **SPF** (`TXT` record authorizing Resend)
     - **DKIM** (`TXT` / `CNAME` keys provided by Resend)
     - **DMARC** (`TXT` `_dmarc` policy record, e.g., `v=DMARC1; p=quarantine; rua=mailto:hello@starkventechnologies.com`)
2. **Create a Resend API Key** (Sending access only). Never commit it to Git or expose it to browser code.
3. **Configure Custom SMTP in Supabase Dashboard** (`Authentication -> SMTP Settings`):
   - **Enable Custom SMTP**: ON
   - **Sender email**: `noreply@starkventechnologies.com` (on your verified domain)
   - **Sender name**: `STARKVEN Technologies`
   - **Host**: `smtp.resend.com`
   - **Port**: `465` (SSL) or `587` (STARTTLS)
   - **Username**: `resend`
   - **Password**: `<your-resend-api-key>`
4. **Monitor Free-Tier Quotas**: Resend's free tier has daily/monthly sending quotas; `mapSupabaseAuthError` surfaces `RATE_LIMITED` cleanly if quota limits are hit.
