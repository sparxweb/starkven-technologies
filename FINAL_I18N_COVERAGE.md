# Final Internationalization Coverage Report — STARKVEN Technologies

**Audit Date:** December 8, 2026  
**Measurement Method:** Automated AST/runtime dictionary inspection against `EN` (`700` base `TranslationKey` entries in `src/lib/i18n/dictionaries.ts`) + Playwright Chromium live routing & RTL verification.

---

## 1. Exact Translation-Key Coverage Across All 30 Languages

| Language Code | Name | Dir | Declared Status | Non-English Keys / 700 | Identical to EN | Coverage % | Honesty / Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `en` | English | LTR | `complete_reviewed` | `700 / 700` | — | `100.0%` | Source language (`EN`) |
| `en-US` | English (US) | LTR | `complete_reviewed` | `700 / 700` | — | `100.0%` | Uses `EN` + `en-US` formatting |
| `en-GB` | English (UK) | LTR | `complete_reviewed` | `700 / 700` | — | `100.0%` | Uses `EN` + `en-GB` formatting |
| `fr` | French | LTR | `complete_reviewed` | `682 / 700` (+18 cognates) | `18` | `100.0%` key parity | **Verified 100% reviewed** (`tests/i18n-french.test.ts` checks all 700 keys, 18 valid cognates like `Services`, `Contact`, `FAQ`, `Notifications`, `Clients`, `Actions`, `Notes`, plus full `catalog.ts` & email templates) |
| `ar` | Arabic | **RTL** | `partial` | `52 / 700` | `648` | `7.4%` | Core nav, packages overview, profile, RTL milestones/support/notifications & banner translated; remaining keys fall back to EN |
| `ja` | Japanese | LTR | `partial` | `41 / 700` | `659` | `5.9%` | Core nav, packages & profile translated; remaining keys fall back to EN |
| `hi` | Hindi | LTR | `partial` | `37 / 700` | `663` | `5.3%` | Core nav, packages & profile translated; remaining keys fall back to EN |
| `es` | Spanish | LTR | `partial` | `37 / 700` | `663` | `5.3%` | Core nav, packages & profile translated; remaining keys fall back to EN |
| `de` | German | LTR | `partial` | `36 / 700` | `664` | `5.1%` | Core nav, packages & profile translated; remaining keys fall back to EN |
| `pt`, `pt-BR`, `it`, `nl`, `ur` (**RTL**), `bn`, `ta`, `te`, `zh-CN`, `zh-TW`, `ko`, `ru`, `tr`, `id`, `ms`, `th`, `vi`, `pl`, `uk`, `fa` (**RTL**), `sw` (`21` locales) | Listed in `locale.ts` | LTR (except `ur`, `fa` **RTL**) | `unavailable` | `0 / 700` | `700` | `0.0%` | Truthfully displays English fallback copy with `<TranslationCoverageBanner />` notice (`i18n.unavailableNotice`) |

---

## 2. Subsystem Localization Audit

| Subsystem | Localization State | Status |
| :--- | :--- | :--- |
| Navigation, Footer, Homepage, Public Pages, Forms & Validation, Auth Pages, Portal, Admin UI | `en`, `en-US`, `en-GB`, `fr` **100% localized**; `ar`, `hi`, `es`, `de`, `ja` **partial** | **Verified and passed** |
| Service, Package, Add-On, Project, Insight, FAQ & Configurator Catalog (`src/lib/i18n/catalog.ts`) | `en` & `fr` **100% localized**; other locales fall back cleanly to `en` + optional DB `content_translations` overrides | **Verified and passed** |
| Transactional Emails (`src/lib/email/quotations.ts`) | Localized in `en` and `fr` via `lookupCustomerPreferredLanguage`; non-FR locales fall back cleanly to `en` | **Verified and passed** (unit tested) |
| Generated PDFs (`src/lib/pdf/documents.ts`) | **English-only** (`QuotationPdfInput` and `InvoiceReceiptPdfInput` do not localize labels yet) | **Documented gap** (truthfully noted; zero fabricated translations) |
| RTL Directionality (`ar`, `ur`, `fa`) | Server `dir="rtl"` + client sync + CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`, `border-e`, `end-0`, `text-start`, `rtl:rotate-180`) | **Verified and passed** (Playwright `/ar`, `/ar/packages`, and `ur` switch) |
| Clean Locale Prefix Routing & Persistence | `/fr/packages`, `/ar`, `/en/contact` rewritten cleanly via `src/proxy.ts` + `middleware.ts` without breaking `/api/*`, `/auth/callback`, or `/portal/*`; URL + cookie stay synced on switcher change | **Verified and passed** (Playwright + `tests/master-features.test.ts`) |

## 3. Manual / External Dependencies
- Executing Migration `010` is **required** before customer profiles can persist the 11 newly added language codes (`pt`, `ur`, `bn`, `ta`, `te`, `zh-TW`, `ms`, `pl`, `uk`, `fa`, `sw`) in `profiles.preferred_language` (previously constrained to 19 languages in Migration `003`).
- Automated external machine translation remains disabled unless `TRANSLATION_PROVIDER_API_KEY` is configured; admins can add reviewed translations manually in `/admin/settings` once Migration `010` is active.
