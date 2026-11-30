# STARKVEN Technologies — Technical SEO & AIO Audit (Phase 2A)

---

## 1. Current SEO Baseline (`src/lib/seo.ts`, `sitemap.ts`, `robots.ts`)

- **Metadata Helper (`buildPageMetadata`):** Already implemented with `title`, `description`, `alternates.canonical`, `openGraph`, `twitter`, and `robots` (`noIndex` support), though several `app/*/page.tsx` routes define raw `Metadata` objects without calling `buildPageMetadata` (missing per-page `alternates.canonical` and `openGraph.url`).
- **Site URL (`getSiteUrl()`):** Reads `NEXT_PUBLIC_SITE_URL` and falls back to `https://starkventechnologies.com`. Must document `NEXT_PUBLIC_SITE_URL` as required in production deployment so canonicals match the verified live domain.
- **Sitemap (`src/app/sitemap.ts`):** Generates `/sitemap.xml` for static public routes + `/services/*`, `/work/*`, `/insights/*`, excluding `/login`, `/signup`, `/portal`, `/admin`. **Gap:** `SERVICE_DIVISIONS` currently outputs `business-automation` and `data-intelligence` instead of `/services/automation` and `/services/data-analytics`.
- **Robots (`src/app/robots.ts`):** Allows `/` and disallows `/portal`, `/admin`, `/api`, `/login`, `/signup`, pointing to `${baseUrl}/sitemap.xml`.
- **Structured Data (JSON-LD):** `Organization` and `WebSite` JSON-LD are injected in `layout.tsx`. Missing `Service`, `BreadcrumbList`, `Article`, and `FAQPage` JSON-LD on inner pages.
- **Open Graph Social Image:** No `src/app/opengraph-image.tsx` or default `og:image` asset is configured yet.
- **Local SEO:** Uses `Hyderabad, Telangana, India` accurately without fabricated physical street addresses, ratings, or review counts.

---

## 2. Phase 2D SEO & AIO Planned Improvements

1. Standardize every public `page.tsx` to use `buildPageMetadata(...)` so every route has unique `title`, `description`, `canonical`, and `openGraph`.
2. Add a clean Next.js `opengraph-image.tsx` (Bright Purple STARKVEN brand card) so shared URLs render rich previews.
3. Add valid `Service`, `BreadcrumbList`, `Article`, and visible-only `FAQPage` JSON-LD helpers in `src/lib/seo.ts`.
4. Align `sitemap.ts` with canonical `/services/automation` and `/services/data-analytics` URLs and confirm `/login` + `/signup` carry `robots: { index: false, follow: false }`.
5. Maintain clean semantic landmarks, single `<h1>` per page, descriptive `alt` text on all images, and internal cross-linking across Services, Packages, Work, Growth, Insights, and Contact.
