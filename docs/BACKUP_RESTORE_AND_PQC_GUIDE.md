# Backup, Restore & Post-Quantum TLS Verification Guide

> **Marketing Rule:** Do **not** describe STARKVEN Technologies as "quantum-proof". Post-quantum hybrid key exchange (`X25519MLKEM768`) protects **visitor-to-edge TLS 1.3 traffic** against harvest-now-decrypt-later attacks; it does not replace authentication, MFA, RLS, or database encryption.

---

## 1. Encrypted Backups & Tested Restore Procedure (Supabase)

### Automated Backups
- **Supabase Pro+:** Daily automated encrypted backups + optional Point-in-Time Recovery (PITR).
- **Supabase Free Tier (Manual Encrypted Export):** Run periodically from a secure owner machine (never commit dumps to Git):
  ```powershell
  # Requires Supabase CLI & PostgreSQL client tools
  npx supabase db dump --db-url "$env:SUPABASE_DB_URL" -f starkven-backup-$(Get-Date -Format yyyyMMdd).sql
  ```
  Store the output in an **encrypted** offline drive or password manager vault. Delete unencrypted local copies after verification.

### Quarterly Restore Drill (Never Test on Production)
1. Provision a temporary **non-production** Supabase staging project or local `supabase start`.
2. Restore the encrypted backup dump into the test database.
3. Verify table row counts (`profiles`, `quotation_requests`, `invoices`, `payment_receipts`, `project_briefs`) and confirm RLS is active:
   ```sql
   SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
   ```
4. Verify a test customer **cannot** read another customer's rows.
5. Destroy the temporary test database after recording the restore date and duration.

---

## 2. TLS 1.3 + Hybrid Post-Quantum Key Exchange (`X25519MLKEM768`)

Once a custom domain is purchased and proxied through **Cloudflare** (Free/Pro/Enterprise):
1. Set **SSL/TLS → Encryption mode = Full (strict)**.
2. Enable **Edge Certificates → Minimum TLS Version = TLS 1.2** and **TLS 1.3 = On**.
3. Confirm hybrid PQ key agreement (`X25519MLKEM768`) is negotiated from an updated OpenSSL 3.5+ / Chrome client:
   ```bash
   openssl s_client -connect YOUR_DOMAIN:443 -tls1_3 -groups X25519MLKEM768 </dev/null 2>&1 | grep -E "Protocol|Cipher|Server Temp Key"
   ```
4. Expected output includes `TLSv1.3` and `X25519MLKEM768`. Record the date and output in your release audit log.

---

## 3. Security Testing Before Public Launch

- AI code review and automated tests are a **first check, not a security guarantee**.
- Before processing live customer PII or payments at scale, engage a qualified independent penetration tester to review authentication, admin MFA, RLS policies, file uploads, and receipt verification.
