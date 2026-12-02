# STARKVEN Technologies — Country, Currency & Timezone Audit (`COUNTRY_CURRENCY_TIMEZONE_AUDIT.md`)

**Phase:** 0 — Investigation  
**Date:** 2026-12-02  
**Inspected Files:** `src/config/locale.ts`, `src/lib/currency/exchange-rates.ts`, `src/app/api/currency/rates/route.ts`, `src/components/portal/RegionalPreferencesForm.tsx`, `supabase/migrations/003_complete_profiles_and_preferences.sql`

---

## 1. Country & Geographic Hierarchy Audit
- **Current State (`src/config/locale.ts`)**:
  - `ISO_COUNTRY_TUPLES` contains 249 `[alpha2, englishName]` pairs.
  - **Missing**: ISO alpha-3 codes, international dialing codes, localized country names, and `Country → State/Province/Region → City` hierarchy.
  - **Fallback Bias**: Only 29 entries in `PRIORITY_COUNTRIES` have suggested language/currency/timezone; the remaining 220 countries default to `lang: "en", curr: "USD", tz: "UTC"`.
  - **Database Schema**: `public.profiles` currently has `country_code` and `country_name`, but **no** `state_region` or `city` columns.
- **Proposed Fix**:
  - Evaluate a lightweight maintained package (e.g., `country-state-city` or server/API-backed lazy lookup) or compact lazy-loaded JSON chunks by country so cities are **never** bundled upfront into the browser.
  - Use `Intl.DisplayNames([locale], { type: "region" })` for localized country names with zero extra bundle size.
  - Add searchable `Country → State/Province → City` selectors in registration and `/portal/profile`, with a safe, additive SQL migration for `state_region` and `city` (requires user approval before execution).

---

## 2. Currency Support Audit
- **Current State (`src/config/locale.ts` & `src/lib/currency/exchange-rates.ts`)**:
  - `SUPPORTED_CURRENCIES` only contains **9 currencies**: `INR`, `USD`, `EUR`, `GBP`, `AED`, `SGD`, `CAD`, `AUD`, `JPY`.
  - **Missing Required Currencies**: `CHF`, `SAR`, `CNY`, `KRW`, `BDT`, `PKR`, `NPR`, and other ISO 4217 currencies.
  - **Database Constraint Blocker**: `supabase/migrations/003_complete_profiles_and_preferences.sql` enforces `check (preferred_currency in ('INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'CAD', 'AUD', 'JPY'))` — saving any new currency will fail `23514` until a migration updates the constraint.
  - **Positive Existing Logic**: `src/lib/currency/exchange-rates.ts` already keeps `INR` as the canonical base (`base: "INR"`), fetches live rates from `open.er-api.com` with 1-hour caching, falls back to canonical INR when unavailable, and respects `decimals: 0` for `JPY`.
- **Proposed Fix**:
  - Expand `SUPPORTED_CURRENCIES` to full ISO 4217 coverage (including `CHF`, `SAR`, `CNY`, `KRW`, `BDT`, `PKR`, `NPR`, etc.) with proper `Intl.NumberFormat` minor-unit handling (e.g., 0 decimals for `JPY`/`KRW`, 2 decimals where standard).
  - Route every price display (package cards, add-ons, configurator cart, quotations) through one centralized formatter while always preserving and displaying the canonical INR note.

---

## 3. Timezone Support Audit
- **Current State (`src/config/locale.ts`)**:
  - `COMMON_TIMEZONES` is a hardcoded list of **30 IANA timezone strings**.
  - `RegionalPreferencesForm.tsx` uses a single flat list without live UTC offset display or city-based suggestion.
- **Proposed Fix**:
  - Use the runtime/standard `Intl.supportedValuesOf("timeZone")` IANA database (~400+ valid IANA identifiers) with `Intl.DateTimeFormat` for live UTC offsets and DST-aware formatting.
  - Auto-suggest timezone from the selected country/city while allowing manual override, and store only valid IANA identifiers (never fixed UTC offsets).
