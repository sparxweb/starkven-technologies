# STARKVEN Technologies — Phase 2 Detailed Implementation Plan

**Current Gate:** Phase 2A — Audit Only (Complete; awaiting approval before Phase 2B).  
**Design Rule:** Preserve the approved **Bright Purple** light design system, `STARKVEN TECHNOLOGIES` hero + restored purple 3D crystal artwork, project-specific visuals, and oversized `STARKVEN` light footer wordmark.

---

## Subphase Breakdown & Approval Gates

### Phase 2A — Audit (CURRENT — Complete)
- Produced `PHASE_2_AUDIT.md`, `PUBLIC_ROUTE_AUDIT.md`, `SEO_AUDIT.md`, `PERFORMANCE_AUDIT.md`, and `PHASE_2_IMPLEMENTATION_PLAN.md`.
- **Stop and wait for user approval.**

### Phase 2B — Public Page Completion
- Create a fresh Git checkpoint before edits.
- Fix stale `"monochrome + vermilion"` wording in `src/config/homepage.ts`.
- Align service routes cleanly so `/services/automation` and `/services/data-analytics` are first-class canonical routes (with clean `permanentRedirect` from `/services/business-automation` and `/services/data-intelligence` so zero bookmarks break).
- Enhance `/services/[slug]` with: Business Problem, Proposed Solution, Deliverables, Process Steps, Info Required to Start, Service FAQs, Related Services, and Contact CTA.
- Enhance `/work/[slug]` with each project's matched visual preview (`ProjectVisual` / `Image`) and Related Projects navigation.
- Complete `/about`, `/growth` (6-step process), `/insights/[slug]` (`updatedAt` + related articles), `/faq` (all 14 topics), `/privacy`, and `/terms`.
- Convert `InsightsSection.tsx` to a Server Component (removing unnecessary `"use client"`).
- **Stop and wait for user approval.**

### Phase 2C — Contact & Pricing Estimator Functionality
- Enhance `PackageEstimator.tsx`: add optional `Additional Website Pages` selector, input validation, `Reset` button, and keep exact approved pricing (`Launch ₹4,999 + ₹14,999/mo`, `Growth ₹9,999 + ₹24,999/mo`, `Gold ₹19,999 + ₹39,999/mo`, 30 posts + 10 reels/mo).
- Upgrade `ContactSection.tsx` + `/contact`: read `?package=...&estimate=...`, add `Full Name`, `Business Name`, `Email`, `Phone`, `Service Interested In`, `Estimated Budget`, optional `Website URL` & `Preferred Contact Method`, and `Message`, with accessible validation, loading, success, and error states.
- Add `POST /api/contact` Next.js Route Handler with server-side validation, basic rate-limiting/honeypot spam check, and honest status response when Supabase/email transport is not yet configured (`503` / documented fallback contract — never faking DB persistence).
- Document in `CONTACT_FORM_IMPLEMENTATION.md`.
- **Stop and wait for user approval.**

### Phase 2D — SEO & Content Engineering
- Standardize all public routes on `buildPageMetadata` (unique titles, descriptions, canonicals, OG/Twitter tags).
- Add `src/app/opengraph-image.tsx` for social sharing previews.
- Add `Service`, `BreadcrumbList`, `Article`, and visible-content `FAQPage` JSON-LD in `src/lib/seo.ts`.
- Update `sitemap.ts` with canonical service slugs and verify `robots.ts` + `noindex` on `/login` & `/signup`.
- Deliver `SEO_IMPLEMENTATION_REPORT.md`.
- **Stop and wait for user approval.**

### Phase 2E — Performance, Accessibility & Final QA
- Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`.
- Test all public routes and interactions across `1440px`, `1280px`, `1024px`, `768px`, `390px`, and `360px` in Playwright.
- Run Lighthouse / Core Web Vitals & WCAG 2.2 AA accessibility verification against the production server.
- Capture all 15 required screenshots and deliver `PERFORMANCE_REPORT.md`, `ACCESSIBILITY_REPORT.md`, `PHASE_2_TEST_REPORT.md`, and `PHASE_2_COMPLETION_REPORT.md`.
- **Stop and wait for user final approval.**
