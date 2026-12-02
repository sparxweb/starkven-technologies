# STARKVEN Technologies — Performance Audit (`PERFORMANCE_AUDIT.md`)

**Phase:** 0 — Baseline Audit  
**Date:** 2026-12-02  
**Inspected Files:** `package.json`, `next.config.ts`, `src/app/layout.tsx`, `src/lib/i18n/dictionaries.ts`, `src/lib/currency/exchange-rates.ts`, `src/components/providers/PreferencesProvider.tsx`

---

## 1. Current Baseline Observations
- **Dependencies**: Next.js 16.4.6 (Turbopack), React 19, `framer-motion ^12.0.0`, `gsap ^3.15.1` + `@gsap/react ^2.1.2`, `lucide-react ^0.475.0`, `@supabase/ssr ^0.12.7`.
- **Dictionary Bundling Risk**: `src/lib/i18n/dictionaries.ts` currently imports all 9 dictionaries into a single static `DICTIONARIES` object, which is imported into `PreferencesProvider.tsx` (a `"use client"` component). Scaling this to 15–20 full-website dictionaries in one file would bloat every client page's JS bundle!
- **Geographic Data Risk**: Loading a full global city dataset (tens of thousands of cities) into the client bundle would severely degrade initial page load and memory. Cities must be fetched/filtered lazily per selected country or via a lightweight API/chunked lookup.
- **Supabase Query Frequency**:
  - `src/app/layout.tsx` queries `profiles` once per SSR request for verified users.
  - `src/app/portal/layout.tsx` queries `profiles.full_name` again on portal navigation.
  - `src/app/portal/profile/page.tsx` queries `profiles` once (recently consolidated from 2 queries).
  - No polling or `setInterval` loops exist in `PreferencesProvider.tsx` or `AuthProvider`.
- **Images & Fonts**:
  - `next.config.ts` enables `images: { formats: ["image/avif", "image/webp"] }`.
  - `src/app/layout.tsx` loads Google Fonts `Space_Grotesk` and `Manrope` with `display: "swap"` and `subsets: ["latin"]`.

---

## 2. Planned Optimizations
1. **Per-Locale Dynamic Import**: Split dictionaries into `src/messages/<locale>.json` and load **only** the active locale on the server (`RootLayout` / Server Components), passing only that single locale's dictionary to `PreferencesProvider`.
2. **Lazy City Lookup**: Never bundle global cities into initial JS; load states/cities on demand when a user selects/searches within a country.
3. **Zero Extra Heavy Dependencies**: Use native `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.DisplayNames`, and `Intl.supportedValuesOf("timeZone")` instead of heavy timezone/locale libraries.
4. **Before/After Measurements**: Production build route sizes, bundle sizes, and live page load metrics will be recorded in Phase 8–10.
