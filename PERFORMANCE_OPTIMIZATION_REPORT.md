# STARKVEN Technologies — Performance Optimization Report

**Measurement Environment:** Next.js 16.4.6 production build (`npm run build` + `npx next start -p 3001`), Playwright Chromium (`1280x800` Desktop, `768x1024` Tablet, `390x844` Mobile). No Lighthouse or Core Web Vitals scores are fabricated.

---

## 1. Architecture & Bundle Optimizations Applied

- **Local Self-Hosted Font Bundling:** Typography (`@fontsource/manrope` and `@fontsource/space-grotesk`) is bundled locally without external blocking Google Fonts round-trips.
- **Modern Image Formats Configured:** `next.config.ts` specifies `images: { formats: ["image/avif", "image/webp"] }` and marketing visuals use Next.js `Image` with explicit responsive sizing.
- **Graceful Non-Blocking Notification & Translation Queries:**
  - Server notification inserts (`createCustomerNotification`, `createAdminNotification`) run non-blockingly and degrade cleanly on pre-Migration `010` databases.
  - Database translation lookups (`fetchReviewedContentTranslations`) skip network queries entirely for default English (`en`, `en-US`, `en-GB`) locales.
- **Static & Prerendered Assets:** Next.js build pre-rendered `/robots.txt`, `/sitemap.xml`, `/icon.svg`, and `/_not-found` alongside dynamic RSC routes with streaming React 19 / Next.js 16 Turbopack output.
- **Reduced Motion Compliance:** Framer Motion UI elements respect `useReducedMotion()` across `HeroSection`, `PackagesSection`, `Navbar`, and `MobileNavigation`.

---

## 2. Observed Browser Navigation Timings (Localhost Production Server)

Directly observed via Playwright `performance.getEntriesByType('navigation')[0]`:

| Measurement | Observed Value | Notes |
| :--- | :--- | :--- |
| Cold Initial Navigation TTFB (`/`) | `2939 ms` | First-hit cold Next.js worker + Supabase auth session check in RootLayout (`DOMContentLoaded: 3729 ms`, `Load: 3809 ms`) |
| Warm Navigation TTFB (`/fr/packages`) | `37 ms` | Subsequent SSR localized page response |

## 3. Observations & Production Recommendations
- Because `RootLayout` reads request headers/cookies and inspects authenticated user profile preferences dynamically when a session cookie exists, pages run dynamically (`ƒ`) cleanly per request rather than serving stale wrong-language/currency cached HTML across visitors.
- Unauthenticated visitors with no Supabase auth cookies avoid unnecessary database profile queries (`initialUser` resolves early).
- Run Google Lighthouse against your staged HTTPS hosting deployment (using verified custom domain and CDN caching on static chunks) once DNS and live hosting are provisioned to record production field LCP, INP, and CLS scores.
