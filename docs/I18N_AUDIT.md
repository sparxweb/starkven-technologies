# STARKVEN Technologies — Internationalisation Audit (`docs/I18N_AUDIT.md`)

**Phase:** 0 — Repository Audit & Failure Reproduction  
**Date:** 2026-12-02  
**Stack:** Next.js `^16.0.0` (16.4.6 Turbopack), React `^19.0.0`, TypeScript `^5.7.0`, Tailwind CSS `^4.0.0`, `@supabase/ssr` `^0.12.7`

---

## 1. Failure Reproduction

Tested against the running Next.js server (`http://localhost:3000`) with `Cookie: starkven_lang=ar`:
- `GET /about` → HTTP `200`: Navigation rendered in Arabic (`الرئيسية` present), while page body rendered in English (`ABOUT STARKVEN` present).
- `GET /services` → HTTP `200`: Navigation rendered in Arabic (`الرئيسية` present), while page body rendered in English (`Service Divisions` present).

This directly reproduces the reported issue: selecting Arabic changes navigation labels and a few portal/package labels, while About, Services, and most of the website remain in English.

---

## 2. Root Cause Analysis

1. **Minimal Dictionary Scope (`src/lib/i18n/dictionaries.ts`)**:
   - Only **41 translation keys** exist (`nav.*`, `packages.*`, `portal.*`, `profile.*`).
   - No keys exist for `homepage`, `about`, `services`, `work`, `growth`, `insights`, `contact`, `authentication`, `dashboard`, `projectConfigurator`, `settings`, `forms`, `validation`, `notifications`, `footer`, or `legal`.
2. **Only 4 Components Call `t(...)`**:
   - `src/components/layout/Navbar.tsx`
   - `src/components/marketing/PackagesSection.tsx` (partial: headings/buttons only; package names, descriptions, and features from `src/config/packages.ts` remain English)
   - `src/components/portal/PortalShell.tsx` (sidebar nav labels only)
   - `src/components/portal/RegionalPreferencesForm.tsx` (labels and save banner only; helper text, search placeholders, and currency note remain English)
3. **No Server Component Translation Support**:
   - `usePreferences()` is a React Client hook. Server Components (`src/app/**/page.tsx`, `src/components/layout/Footer.tsx`, `src/components/ui/PageHeader.tsx`, etc.) have no server-side `getLocale()` / `getTranslator()` helper, so every Server Component renders hardcoded English JSX and static English `metadata`.
4. **Hardcoded English Data Modules (`src/config/*`)**:
   - `src/config/site.ts` (tagline, location, footer navigation labels, social labels)
   - `src/config/homepage.ts` (hero, capabilities, stats, CTAs)
   - `src/config/growth.ts` (service divisions, deliverables, case studies/work, growth pillars, insights articles, FAQ items, How We Work steps)
   - `src/config/packages.ts` (Launch, Growth, Gold names, descriptions, included deliverables, exclusions)
   - `src/config/configurator.ts` (5-step labels, add-on items, descriptions, minimum-budget options)
5. **Misleading Language Selector (`src/config/locale.ts`)**:
   - `SUPPORTED_LANGUAGES` exposes **19** languages, of which **10** (`pt-BR`, `zh-CN`, `ko`, `it`, `nl`, `ru`, `tr`, `id`, `vi`, `th`) are marked `translationStatus: "fallback_en"` and have no dictionary entries at all, yet are still selectable in `RegionalPreferencesForm.tsx`.
   - The **9** marked `"complete"` (`en`, `en-US`, `en-GB`, `hi`, `ar`, `fr`, `es`, `de`, `ja`) only have 41 keys each.
6. **Incomplete RTL & Physical CSS Utilities**:
   - Multiple components use physical `left`/`right`/`ml-`/`mr-`/`pl-`/`pr-`/`text-left` classes rather than CSS logical properties (`start`/`end`, `ms-`/`me-`, `ps-`/`pe-`, `text-start`/`text-end`).

---

## 3. Complete Inventory of Untranslated / Partially Translated Files

### Public App Router Pages (`src/app/`)
- `src/app/page.tsx` (Homepage + metadata)
- `src/app/about/page.tsx` (About page, principles, CTAs + metadata)
- `src/app/services/page.tsx` & `src/app/services/[slug]/page.tsx` (Service divisions & detail pages + metadata)
- `src/app/packages/page.tsx` (Packages page + metadata)
- `src/app/work/page.tsx` & `src/app/work/[slug]/page.tsx` (Portfolio & project detail pages + metadata)
- `src/app/growth/page.tsx` (Growth page + metadata)
- `src/app/insights/page.tsx` & `src/app/insights/[slug]/page.tsx` (Insights & article detail pages + metadata)
- `src/app/contact/page.tsx` (Contact page + metadata)
- `src/app/faq/page.tsx` (FAQ page + metadata)
- `src/app/privacy/page.tsx` (Privacy Policy + metadata)
- `src/app/terms/page.tsx` (Terms & Conditions + metadata)

### Authentication Pages & Components
- `src/app/login/page.tsx`, `src/components/auth/LoginForm.tsx`
- `src/app/signup/page.tsx`, `src/components/auth/SignupForm.tsx`
- `src/app/forgot-password/page.tsx`, `src/components/auth/ForgotPasswordForm.tsx`
- `src/app/reset-password/page.tsx`, `src/components/auth/ResetPasswordForm.tsx`
- `src/app/verify-email/page.tsx`, `src/components/auth/VerifyEmailForm.tsx`, `src/components/auth/OtpInput.tsx`
- `src/components/auth/AuthShell.tsx`
- `src/lib/supabase/config.ts` / auth error mappers

### Customer Portal Pages & Components
- `src/app/portal/page.tsx` (Dashboard overview)
- `src/app/portal/request-project/page.tsx`, `src/components/portal/ProjectConfigurator.tsx` (5-step configurator: only uses `formatPrice`, zero `t()` calls)
- `src/app/portal/requests/page.tsx` (My Requests & status badges/tables)
- `src/app/portal/profile/page.tsx`, `src/components/portal/ProfileForm.tsx`, `src/components/portal/RegionalPreferencesForm.tsx` (partial)
- `src/app/portal/settings/page.tsx`, `src/components/portal/SettingsPanel.tsx`
- `src/components/portal/PortalShell.tsx` (partial)

### Shared Layout & Marketing Components
- `src/components/layout/Footer.tsx`, `src/components/layout/FooterPortalLinks.tsx`
- `src/components/layout/MobileNavigation.tsx`, `src/components/layout/Navbar.tsx` (partial)
- `src/components/marketing/HeroSection.tsx`, `AboutSection.tsx`, `ServicesSection.tsx`, `PackagesSection.tsx` (partial), `WorkSection.tsx`, `GrowthSection.tsx`, `InsightsSection.tsx`, `ContactSection.tsx`, `ContactAuthCta.tsx`
- `src/components/ui/PageHeader.tsx`, `SectionHeading.tsx`

---

## 4. Recommended Repair Architecture

- **Library Evaluation**: `next-intl` is **not** installed in `package.json`. Installing a new dependency is unnecessary because STARKVEN already uses Supabase `profiles.preferred_language` + `starkven_lang` cookie + `Accept-Language` resolution without URL path prefixes (`/en/...`) that would disrupt existing auth callbacks and portal routes.
- **Recommended Central Architecture**:
  1. **Domain-organized static JSON dictionaries** under `src/messages/<locale>.json` (`common`, `navigation`, `homepage`, `about`, `services`, `packages`, `work`, `growth`, `insights`, `contact`, `authentication`, `dashboard`, `projectConfigurator`, `profile`, `settings`, `forms`, `validation`, `notifications`, `footer`, `legal`) with named `{var}` interpolation.
  2. **On-demand locale loading**: Server Components load only the active locale JSON via `getServerI18n()` (`src/lib/i18n/server.ts`), and `RootLayout` passes only that single active locale dictionary to `PreferencesProvider` (client switches dynamically import only the newly selected locale).
  3. **Strict Supported Locale Gate**: Only languages with 100% translated, audited dictionaries are selectable; incomplete languages are marked unavailable/in-development rather than silently falling back to English.
  4. **Resolution Order**: Authenticated Supabase `profiles.preferred_language` → `starkven_lang` cookie → `Accept-Language` header (first-time visitors only) → `"en"` fallback.
  5. **RTL First-Class Support**: Set `<html lang={locale} dir={dir}>` on the server in `RootLayout`, migrate physical `left`/`right`/`ml`/`mr`/`pl`/`pr` utilities to logical CSS properties (`start`/`end`, `ms-`/`me-`, `ps-`/`pe-`, `text-start`/`text-end`), and keep STARKVEN / STARKVEN Technologies untranslated everywhere.
  6. **Automated Coverage Audit**: A deterministic script verifying key parity, non-empty values, interpolation placeholders, and locale validity against `en.json`.
