# Security Policy

## Reporting a Vulnerability

Please report suspected security vulnerabilities privately to **`starkventech@gmail.com`** rather than opening a public GitHub issue. Do not include live credentials, customer PII, or destructive proof-of-concept payloads.

## Key Security Controls

- **Authentication & Sessions:** Supabase Auth (`@supabase/ssr`) with server-verified cookies, email/password login, 8-digit email OTP verification, and 8-digit password recovery OTP.
- **Authorization:** Server-side `requireAdminContext()` on all operational `/api/admin/*` routes, hierarchical RBAC (`owner > manager > staff > customer`, mapping legacy `admin` → `owner`), and opt-in Supabase TOTP MFA (`ENFORCE_ADMIN_MFA=true`).
- **Database Isolation:** Row Level Security (RLS) enabled across all tables in migrations `001`–`018`; all `SECURITY DEFINER` functions pin `search_path`.
- **API Protections:** Same-origin CSRF guard (`verifySameOriginRequest`) on mutating routes, sanitized error responses (`sanitizeApiErrorMessage`), rate limiting on public submission/verification endpoints, and Svix webhook signature validation on `/api/webhooks/resend`.
- **Uploads & Receipts:** Private `payment-assets` bucket, PDF/DOCX magic-byte validation (`%PDF-` / `PK\x03\x04`), 256-bit CSPRNG receipt tokens stored as SHA-256 hashes with `timingSafeEqual` verification.
- **Secrets:** Never commit `.env`, `.env.local`, API keys, service-role keys, or database dumps.

## Transport & Post-Quantum Note

When proxied behind Cloudflare on a custom domain, enable **TLS 1.3** with hybrid post-quantum key exchange **`X25519MLKEM768`**. See [docs/BACKUP_RESTORE_AND_PQC_GUIDE.md](docs/BACKUP_RESTORE_AND_PQC_GUIDE.md). Do not market the site as "quantum-proof".
