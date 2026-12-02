# STARKVEN Technologies — Translation Coverage Report (`TRANSLATION_COVERAGE_REPORT.md`)

**Phase:** 0 — Baseline Audit  
**Date:** 2026-12-02  
**Reference File:** `src/lib/i18n/dictionaries.ts` (41 keys total)

---

## 1. Current Dictionary Key Coverage (Baseline)

| Locale Code | Language | Direction | Status in `locale.ts` | Keys Present | Keys Missing vs. Current EN (41) | Coverage vs. Full Website (~450+ UI/Content strings) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `en` | English | LTR | `complete` | 41 / 41 | 0 | ~8% of site (nav/packages/portal/profile labels only) |
| `en-US` | English (US) | LTR | `complete` | 41 / 41 | 0 | ~8% of site |
| `en-GB` | English (UK) | LTR | `complete` | 41 / 41 | 0 | ~8% of site |
| `ar` | Arabic | **RTL** | `complete` | 41 / 41 | 0 | ~8% of site |
| `hi` | Hindi | LTR | `complete` | 41 / 41 | 0 | ~8% of site |
| `fr` | French | LTR | `complete` | 41 / 41 | 0 | ~8% of site |
| `es` | Spanish | LTR | `complete` | 41 / 41 | 0 | ~8% of site |
| `de` | German | LTR | `complete` | 41 / 41 | 0 | ~8% of site |
| `ja` | Japanese | LTR | `complete` | 41 / 41 | 0 | ~8% of site |
| `pt-BR` | Portuguese (Brazil) | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `zh-CN` | Chinese (Simplified) | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `ko` | Korean | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `it` | Italian | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `nl` | Dutch | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `ru` | Russian | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `tr` | Turkish | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `id` | Indonesian | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `vi` | Vietnamese | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |
| `th` | Thai | LTR | `fallback_en` | 0 / 41 | 41 | **0% (silently falls back to English)** |

---

## 2. Untranslated Website Areas (0% Coverage Across All Locales)
- **Public Pages**: Homepage (`HeroSection`, `AboutSection`, `ServicesSection`, `WorkSection`, `GrowthSection`, `InsightsSection`, `ContactSection`), `/about`, `/services`, `/services/[slug]`, `/packages` (card contents), `/work`, `/work/[slug]`, `/growth`, `/insights`, `/insights/[slug]`, `/contact`, `/faq`, `/privacy`, `/terms`, `Footer`.
- **Auth Pages**: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `AuthShell`, client/server auth error & validation messages.
- **Customer Portal**: `/portal` (Overview), `/portal/request-project` (5-step `ProjectConfigurator` + add-ons + cart + submission messages), `/portal/requests`, `/portal/profile` (`ProfileForm` + helper text), `/portal/settings` (`SettingsPanel`).
- **SEO & Metadata**: Page `<title>`, `<meta name="description">`, OpenGraph `locale`.

---

## 3. Verification Plan
In Phase 4, an automated coverage script (`tests/i18n-coverage.test.ts` / `npm run i18n:check`) will verify 100% key parity, zero empty strings, matching `{var}` placeholders, and zero untranslated English placeholders for every language marked `complete`, while gating incomplete languages as unavailable.
