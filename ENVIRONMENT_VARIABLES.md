# STARKVEN Technologies — Environment Variables

Reference template: `.env.example`

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Base site URL (`http://localhost:3000` locally or production domain) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous public key used by `@supabase/ssr` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Privileged key for future server-side admin operations (never expose to browser) |

Resend SMTP credentials (`smtp.resend.com`, port `465`/`587`, username `resend`, API key password) are configured inside **Supabase Dashboard -> Authentication -> SMTP Settings**, not in `.env.local` or client code.
