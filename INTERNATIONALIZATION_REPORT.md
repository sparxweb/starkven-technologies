# STARKVEN Technologies — Internationalization & Localization Report

**Coverage Architecture:** Truthful Multi-Tier Localization, RTL Directionality, Clean URL Locale Prefix Routing & Non-Destructive Database Overrides.

---

## 1. Supported Languages & Truthful Coverage Classification (`src/config/locale.ts`)

`SUPPORTED_LANGUAGES` and `profiles.preferred_language` (Migration `010`) support **30 world language tags** (plus 23 currencies and all 249 ISO 3166-1 countries). Each language entry carries a verified `translationStatus`:

| Coverage Status | Languages | Behavior & Truthfulness Guarantee |
| :--- | :--- | :--- |
| **`complete_reviewed`** (`4`) | `en`, `en-US`, `en-GB`, `fr` | 100% coverage across `EN`/`FR` dictionaries (`TranslationKey` equality enforced by `tests/i18n-french.test.ts`), service/package/work/FAQ catalog (`catalog.ts`), billing statuses, and transactional emails (`quotations.ts`). Zero coverage banner shown. |
| **`partial`** (`5`) | `ar` (RTL), `hi`, `es`, `de`, `ja` | Verified core navigation, packages overview, profile preferences, and Arabic portal labels (`AR` includes milestones, support & notifications labels); untranslated sections fall back cleanly to English. `<TranslationCoverageBanner />` displays a truthful partial-localization notice. |
| **`unavailable`** (`21`) | `pt`, `pt-BR`, `it`, `nl`, `ur` (RTL), `bn`, `ta`, `te`, `zh-CN`, `zh-TW`, `ko`, `ru`, `tr`, `id`, `ms`, `th`, `vi`, `pl`, `uk`, `fa` (RTL), `sw` | Registered in language selectors, locale helpers (`locale-helpers.ts`), and DB constraints; renders accurate English fallback copy alongside a truthful notice (`i18n.unavailableNotice`) with quick switch actions rather than fabricating unreviewed machine text. |

---

## 2. RTL Layout Support (`dir="rtl"` & Logical CSS)

- `getLanguageDir(lang)` returns `"rtl"` for `"ar"`, `"ur"`, and `"fa"`, and `"ltr"` for all other supported languages.
- `src/app/layout.tsx` sets `<html lang={initialPreferences.language} dir={htmlDir}>` server-side from resolved URL header/cookie/profile preferences.
- `PreferencesProvider.tsx` keeps `document.documentElement.lang` and `document.documentElement.dir` synchronized during client switches.
- Updated directional styling across UI components to CSS logical properties (`AdminShell`, `Navbar`, `AuthShell`, `PageHeader`, `HeroSection`, `ProjectConfigurator`, `RegionalPreferencesForm`, `AdminMilestonesManager`, `CustomerMilestonesView`, `AdminDomainVerificationCard`): replaced directional classes (`border-r`, `pr-`, `pl-`, `ml-`, `right-0`, `left-3`, `text-left`, `text-right`) with logical equivalents (`border-e`, `pe-`, `ps-`, `ms-`, `end-0`, `start-3`, `text-start`, `text-end`) and mirrored directional icons (`rtl:rotate-180`).
- **Live RTL QA Verified:** Playwright verified `<html lang="ar" dir="rtl">` on `/ar` (`1280x800`), `/ar/packages` (`390x844` mobile), and interactive switch to `<html lang="ur" dir="rtl">` with zero horizontal overflow (`scrollWidth <= innerWidth`).

---

## 3. Clean URL Locale Prefix Routing & Dynamic Database Overrides

- **Locale Prefix Rewriting (`src/lib/i18n/locale-routing.ts` + `src/lib/supabase/middleware.ts`):**
  - Clean prefixed URLs (`/fr/packages`, `/ar/`, `/es/about`, `/en-us/contact`, etc.) resolve to the canonical target route via `NextResponse.rewrite(...)` without breaking root routes (`/about`, `/packages`, etc.), `/api/*`, `/portal/*`, `/admin/*`, or `/auth/callback`.
  - Sets request header `x-starkven-lang` and persists cookie `starkven_lang` so SSR (`getServerLanguage()` + `RootLayout`) renders on first byte in the URL's locale.
  - `PreferencesProvider.setLanguage()` updates the URL prefix seamlessly when switching languages on a prefixed route so cookie and URL never conflict.
- **Database Overrides (`content_translations` + `src/lib/i18n/dynamic-content.ts`):**
  - Admins can save reviewed overrides via `/admin/settings` (`AdminTranslationsPanel` -> `PUT /api/admin/translations`) keyed by `(entity_type, entity_key, locale)` with original source snapshot preserved separately.
  - Public service detail pages (`src/app/services/[slug]/page.tsx`) overlay reviewed overrides when available and remain resilient pre-Migration `010`.
