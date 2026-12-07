# STARKVEN Technologies — SEO & Accessibility Report

---

## 1. Multilingual SEO, Canonical URLs & Hreflang (`src/lib/seo.ts` & `src/app/sitemap.ts`)

- **Canonical & Hreflang Alternates (`buildLocalizedAlternates`):**
  - Every public page (`/` homepage, `/about`, `/services`, `/services/[slug]`, `/packages`, `/work`, `/work/[slug]`, `/growth`, `/insights`, `/insights/[slug]`, `/contact`, `/faq`, `/privacy`, `/terms`) generates dynamic localized `Metadata` via `generateMetadata()` and `buildPageMetadata({ title, description, path, lang })`.
  - Localized routes produce matching `<link rel="canonical">` URLs (e.g., `https://starkventechnologies.com/fr/packages`) alongside `x-default` and `hreflang` alternates (`en`, `fr`, `ar`, `es`, `de`, `hi`, `ja`) — all actively served by `src/proxy.ts` + `src/lib/supabase/middleware.ts` without 404 mismatches.
  - `openGraph.locale` maps dynamically using `getLanguageLocale(lang)` (verified returning `"fr_FR"` for French).
- **Dynamic Sitemap (`src/app/sitemap.ts`):**
  - Emits `/`, static public routes, all `SERVICE_DIVISIONS`, `CONCEPT_PROJECTS`, and `INSIGHT_ARTICLES` entries with per-route `alternates.languages`.
- **Robots Protection (`robots: { index: false, follow: false }`):**
  - Enforced across all `/admin/*` and `/portal/*` private pages so customer quotations, invoices, and admin views are excluded from search indexing.
- **Structured Data (`src/app/layout.tsx`):**
  - Emits valid Schema.org `Organization` and `WebSite` JSON-LD scripts inside `<head>`.

---

## 2. Accessibility (WCAG 2.2 AA Checks & Observed Results)

Verified via live Playwright inspection on `http://localhost:3001/` (`1280x800`), `/ar` (`1280x800`), `/ar/packages` (`390x844`), and `/en/contact` (`768x1024`):
- **Single Heading Hierarchy:** Verified `h1Count: 1` on `/`, localized `<h1>` on `/fr/packages` and `/ar/packages`, and explicit heading structure across cards and tables.
- **Image Alternatives:** Checked all rendered `<img>` elements on `/`: `imgCount: 11`, `missingAlt: 0`.
- **Skip Navigation Link:** First interactive element in `RootLayout` is an accessible skip-to-content link (`#main-content`) localized per active language.
- **Keyboard & Dialog Controls:**
  - `MobileNavigation` drawer traps keyboard Escape dismissal, locks background scroll, and carries `role="dialog"` + `aria-modal="true"`.
  - Language and currency selectors expose localized `aria-label` attributes (`t("nav.languageAria")`, `t("nav.currencyAria")`).
  - Forms (`ContactForm`, `AdminMilestonesManager`, `QuotationDecisionPanel`, `RegionalPreferencesForm`) use `role="status"` / `role="alert"` live regions and explicit button/input labels.
- **Responsive Zero-Overflow & RTL Readiness:** Zero horizontal scrollbars (`scrollWidth <= innerWidth`) verified at `1280x800` Desktop, `768x1024` Tablet, and `390x844` Mobile in both LTR and RTL (`dir="rtl"`) modes.
- **Reduced Motion Support:** Framer Motion animations disable transitions when `prefers-reduced-motion: reduce` is active.
