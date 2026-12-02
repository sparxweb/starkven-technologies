# STARKVEN Technologies — Business Email Audit (`BUSINESS_EMAIL_AUDIT.md`)

## 1. Old STARKVEN Public Business Email Occurrences Found in `src/`
1. `src/config/site.ts` (Line 13): `email: "hello@starkventechnologies.com"` — Centralized `SITE_CONFIG.email` consumed by `Footer.tsx`, `ContactSection.tsx`, `src/lib/seo.ts` (`Organization` JSON-LD), `src/app/privacy/page.tsx`, and `src/app/terms/page.tsx`.
2. `src/app/contact/page.tsx` (Line 17): Hardcoded `hello@starkventechnologies.com` in `<PageHeader description="..." />`.
3. `src/app/api/contact/route.ts` (Line 98): Hardcoded `hello@starkventechnologies.com` in the unconfigured fallback JSON message.

## 2. Unrelated Email Addresses Preserved
- `you@company.com` — Generic form input placeholder in `LoginForm.tsx`, `SignupForm.tsx`, `VerifyEmailForm.tsx`, and `ForgotPasswordForm.tsx`.
- Customer account emails & Supabase Auth identities — Dynamically stored per authenticated user, untouched.
