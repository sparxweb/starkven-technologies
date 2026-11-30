# STARKVEN Technologies — Performance & Core Web Vitals Audit (Phase 2A)

---

## 1. Current Architecture Observations

- **Server vs. Client Components:** Inner pages (`/services/[slug]`, `/work/[slug]`, `/insights/[slug]`, `/about`, `/faq`, `/privacy`, `/terms`) are Server Components by default. Homepage marketing sections (`HeroSection`, `AboutSection`, `ServicesSection`, `WorkSection`, `PackagesSection`, `GrowthSection`, `ContactSection`) use `"use client"` appropriately for interactive accordions, estimator state, and Framer Motion scroll transforms.
- **Image Optimization (`next/image`):** `next.config.ts` enables `formats: ["image/avif", "image/webp"]`. `HeroSection` uses `priority` on the centerpiece image (`hero-centerpiece-cutout.png`), and below-the-fold images lazy-load with responsive `sizes`.
  - **Gap:** `public/images/studio/hero-centerpiece-cutout.png` is `1.3 MB` PNG; `next/image` automatically serves AVIF/WebP at `370px` width, keeping transfer size small, while `WorkSection` uses `aspect-[16/10]` containers preventing CLS.
- **Fonts:** `Space_Grotesk` and `Manrope` load via `next/font/google` with `display: "swap"` and CSS variables, preventing FOUT/CLS.
- **Zero WebGL/3D Overhead:** `canvasCount === 0` verified in Playwright; GSAP/Framer Motion honor `prefers-reduced-motion`.
- **Bundle Opportunity:** `PackageEstimator` is an interactive client widget that can be cleanly code-split or kept isolated inside `PackagesSection` / `/packages`.

---

## 2. Core Web Vitals Targets & Phase 2E Verification Plan

- **Targets (to measure on production build, not guaranteed):** `LCP <= 2.5s`, `INP < 200ms`, `CLS < 0.1`.
- **Phase 2E Actions:**
  1. Audit `Client` vs `Server` boundaries (`InsightsSection` currently marks `"use client"` unnecessarily with zero hooks/state — convert to Server Component!).
  2. Verify `loading="eager"` / `priority` only on above-the-fold hero media and lazy-loading below the fold.
  3. Run Lighthouse / production performance & accessibility checks against `next start` and record actual observed metrics in `PERFORMANCE_REPORT.md` and `ACCESSIBILITY_REPORT.md`.
