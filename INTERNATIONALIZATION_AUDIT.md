# STARKVEN Technologies — Internationalization Audit (`INTERNATIONALIZATION_AUDIT.md`)

**Phase:** 0 — Investigation  
**Date:** 2026-12-02  
**Stack:** Next.js `^16.0.0` (16.4.6 Turbopack), React `^19.0.0`, TypeScript `^5.7.0`, Tailwind CSS `^4.0.0`, `@supabase/ssr` `^0.12.7`

---

## 1. Reproduction Method & Scope
- **Video / Browser**: No new screen recording was attached to this request, and Chrome DevTools remote debugging (`DevToolsActivePort`) was not active on this machine.
- **Live SSR Reproduction**: Verified directly against the running Next.js server (`http://localhost:3000`) with `Cookie: starkven_lang=ar`:
  - `GET /about` → HTTP `200`: Arabic navbar (`الرئيسية`) rendered, while `ABOUT STARKVEN` and the entire page body rendered in English.
  - `GET /services` → HTTP `200`: Arabic navbar (`الرئيسية`) rendered, while `Service Divisions` and the entire page body rendered in English.

---

## 2. Root Causes of Partial Translation
1. **Tiny Dictionary Surface (`src/lib/i18n/dictionaries.ts`)**: Only **41 keys** exist (`nav.*`, `packages.*`, `portal.*`, `profile.*`). All other domains (`homepage`, `about`, `services`, `work`, `growth`, `insights`, `contact`, `authentication`, `dashboard`, `projectConfigurator`, `settings`, `forms`, `validation`, `notifications`, `footer`, `legal`) have zero keys.
2. **Only 4 Components Consume `t(...)`**:
   - `src/components/layout/Navbar.tsx`
   - `src/components/marketing/PackagesSection.tsx` (headings/buttons only; package names & deliverables remain English)
   - `src/components/portal/PortalShell.tsx` (sidebar links only)
   - `src/components/portal/RegionalPreferencesForm.tsx` (labels only)
3. **No Server Component Translation API**: Server Components (`src/app/**/page.tsx`, `src/components/layout/Footer.tsx`, `src/components/ui/PageHeader.tsx`) cannot call `usePreferences()` (a Client hook) and have no server-side `getServerI18n(locale)` helper.
4. **Hardcoded English Data Configs**: `src/config/site.ts`, `src/config/homepage.ts`, `src/config/growth.ts`, `src/config/packages.ts`, and `src/config/configurator.ts` export static English strings directly into JSX.
5. **Unverified Language Options**: `src/config/locale.ts` exposes 19 selectable languages even though 10 of them (`pt-BR`, `zh-CN`, `ko`, `it`, `nl`, `ru`, `tr`, `id`, `vi`, `th`) are marked `fallback_en` and have 0% translations.
6. **Physical Left/Right CSS Utilities**: Components use `left-*`, `right-*`, `ml-*`, `mr-*`, `pl-*`, `pr-*`, and `text-left` instead of CSS logical properties (`start-*`, `end-*`, `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`).
7. **Incomplete RTL & Non-Latin Font Support**: `RootLayout` (`src/app/layout.tsx`) loads `Space_Grotesk` and `Manrope` with `subsets: ["latin"]` only; Arabic, Urdu, Hindi, Japanese, Korean, and Chinese rely on OS fallback fonts.

---

## 3. Recommended Repair Architecture
- **Existing Dependencies**: `next-intl` is **not** installed in `package.json`.
- **Recommended Solution**:
  - Keep existing URL structure (no `/[locale]/...` path rewrite that would break auth callbacks, bookmarks, and portal routes) and resolve locale via: **Authenticated Supabase `profiles.preferred_language` → `starkven_lang` cookie → `Accept-Language` header (first-time visitors) → `"en"`**.
  - Introduce domain-organized static JSON dictionaries (`src/messages/<locale>.json`) loaded **on demand** for the active locale only (both on the server via `getServerI18n(locale)` and on the client via `PreferencesProvider`).
  - Only expose languages in the active selector once they pass a **100% translation coverage check**; mark incomplete languages as unavailable/in-development.
  - Migrate physical directional Tailwind classes to logical properties for genuine RTL support (`ar`, `ur`).
