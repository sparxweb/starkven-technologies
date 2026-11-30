# STARKVEN Technologies — Phase 1 Redesign V2 Report

**Date:** 2026-11-30  
**Stack:** Next.js `16.4.6` (App Router, Turbopack), React `19.3.1`, TypeScript `5.9.3`, Tailwind CSS `4.3.5`, GSAP + `@gsap/react`, Framer Motion `12.43.0`, Lucide React `0.475.0`

---

## 1. Reference Websites Inspected
- **Locomotive (`locomotive.ca/en` & `locomotive.ca/en/work`):** Researched editorial typography pairing (expressive display + clean grotesk body), confident agency storytelling, and large-scale varied portfolio presentations.
- **Basement Studio (`basementstudio.biz`):** Researched service-to-engineering integration, crisp capability positioning, and conversion-focused hierarchy.
- **Framer Awards (`framer.com/awards/` — Analogue Agency / Panton Vitra, 27b, Temper Studio):** Researched purposeful restrained motion, editorial storytelling, and visual restraint.
- **GSAP ScrollTrigger (`gsap.com/docs/v3/Plugins/ScrollTrigger/`):** Researched `useGSAP()` + `gsap.matchMedia()` for automatic React cleanup and reactive `prefers-reduced-motion` support.
- *Limitation noted:* `search_web` for `locomotive.ca` initially timed out (HTTP 503) on the first query and succeeded on the second query.

## 2. Design Decisions
- Removed all 3D/WebGL elements and rebuilt the entire homepage as a cohesive 6-chapter editorial 2D agency experience (`#home`, `#about`, `#services`, `#work`, `#insights`, `#contact`).
- Replaced repetitive card grids with distinct visual compositions per section: overlapping browser/interface hero, split manifesto + horizontal principles in About, 4 unique division showcases in Services, varied bento/asymmetric layouts in Work, and a magazine-style lead + publication rows in Insights.

## 3. Final Colour Palette (`src/app/globals.css`)
- **Primary Light Editorial System (Default):**
  - Warm Ivory Background: `#F7F6F1`
  - White Surface: `#FFFFFF`
  - Primary Ink: `#15171B` · Secondary Ink: `#30343B` · Muted Text: `#747983`
  - Cobalt Blue Accent: `#365CFF` · Soft Blue: `#E8EDFF` · Border: `#E5E3DD`
- **Dark Contrast Band (`.section-dark-contrast` on `#work`):** `#15171B` background, `#F7F6F1` text, `#2B303A` border, `#5C7BFF` accent.
- **Optional ThemeToggle (`html.dark`):** Allows switching between Warm Ivory default and Dark mode.

## 4. Typography System (`src/app/layout.tsx` & `src/app/globals.css`)
- **Display:** `Space Grotesk` (`--font-space-grotesk`, `500/600/700`)
- **Section Headings & UI:** `Manrope` (`--font-manrope`, `400/500/600/700`)
- **Body Copy:** `Inter` (`--font-inter`, `400/500/600`)
- **Editorial Accent:** `Instrument Serif` (`--font-instrument-serif`, `normal/italic`) used selectively on key headline words.
- Fluid sizing with `clamp()`: `.text-hero-display` (`clamp(2.25rem, 5.4vw, 4.85rem)`), `.text-chapter-title` (`clamp(1.85rem, 3.8vw, 3.25rem)`).

## 5. Components Changed & Removed
- **Removed (3D):** `src/components/marketing/HeroThreeCanvas.tsx`
- **Changed:**
  - `src/app/globals.css`, `src/app/layout.tsx`, `src/app/icon.svg`
  - `src/components/layout/ThemeProvider.tsx`, `src/components/layout/Navbar.tsx`, `src/components/layout/MobileNavigation.tsx`, `src/components/layout/Footer.tsx`
  - `src/config/homepage.ts`
  - `src/components/marketing/HeroSection.tsx` (typographic + 2D browser composition + GSAP timeline)
  - `src/components/marketing/AboutSection.tsx` (manifesto + GSAP ScrollTrigger)
  - `src/components/marketing/ServicesSection.tsx` (4 distinct visualizers including 2D SVG workflow diagram)
  - `src/components/marketing/WorkSection.tsx` (dark-contrast 6 varied concept demonstrations + inspection modal)
  - `src/components/marketing/InsightsSection.tsx` (5 editorial previews + reader modal)
  - `src/components/marketing/ContactSection.tsx` (service selector + enquiry brief UI + `mailto:` draft CTA)

## 6. 3D Dependencies Removed & Motion Dependencies Added
- **Uninstalled:** `three`, `@types/three` (8 packages removed).
- **Installed:** `gsap`, `@gsap/react` (2 packages added, 0 vulnerabilities).

## 7. Motion Architecture & GSAP Implementation
- Every animated chapter uses `@gsap/react`'s `useGSAP(..., { scope: scopeRef })` combined with `gsap.matchMedia()` so animations are automatically scoped, reverted on unmount, and disabled/simplified when `(prefers-reduced-motion: reduce)` matches.
- **Hero:** Sequenced entrance timeline (`.hero-wordmark` -> `.hero-line` stagger -> `.hero-sub` -> `.hero-cta` -> `.hero-visual-mask` clip-path reveal -> `.hero-float-card`).
- **About / Work / Insights / Contact:** ScrollTrigger-gated entrance reveals (`start: "top 75%"`, `once: true`, no scroll hijacking).
- **Services:** Continuous 2D SVG `strokeDashoffset` flow animation on `.workflow-flow-line` in Division 03 (`AI & Business Automation`), gated behind `prefers-reduced-motion: no-preference`.

## 8. Responsive & Live Browser Testing Results (Playwright)
Tested against production build (`next start -p 3000`):
- **Console Errors / Warnings:** **0 errors, 0 warnings.**
- **3D Canvas Count:** `canvasCount: 0` (confirmed zero WebGL/Three.js canvases remain).
- **Section IDs Verified:** `#home`, `#about`, `#services`, `#work`, `#insights`, `#contact` all present.
- **Viewports Verified (`hasOverflow: false` across all 5):**
  - `1920×1080` (`scrollWidth: 1905`)
  - `1366×768` (`scrollWidth: 1351`)
  - `768×1024` (`scrollWidth: 753`)
  - `390×844` (`scrollWidth: 375`)
  - `375×812` (`scrollWidth: 360`) — Mobile navigation drawer opened & closed cleanly.

## 9. Actual Browser Screenshots
Saved in `reports/phase-1-v2-screenshots/`:
- `reports/phase-1-v2-screenshots/hero-1920.png`
- `reports/phase-1-v2-screenshots/full-homepage-1366.png`
- `reports/phase-1-v2-screenshots/services-1366.png`
- `reports/phase-1-v2-screenshots/portfolio-1366.png`
- `reports/phase-1-v2-screenshots/contact-1366.png`
- `reports/phase-1-v2-screenshots/tablet-768.png`
- `reports/phase-1-v2-screenshots/mobile-390.png`
- `reports/phase-1-v2-screenshots/mobile-375-menu-open.png`

*Note:* The Playwright browser context retained `starkven-theme=dark` in `localStorage` from the prior session, so the captured screenshots show the dark theme variant while fresh visits default to Warm Ivory (`#F7F6F1`) via `THEME_INIT_SCRIPT`.

## 10. Performance & Accessibility Considerations
- Zero WebGL/Three.js bundle overhead; static prerendered `/` route (`npm run build` passed).
- `npm run lint` and `npx tsc --noEmit` passed with 0 errors and 0 warnings.
- Semantic landmarks, skip link, `aria-current="location"`, `role="dialog"` modals with Escape handling, `:focus-visible` ring, and `prefers-reduced-motion` support across CSS, GSAP, and Framer Motion.

## 11. Remaining Limitations
- Contact form composes a `mailto:` draft until Phase 2 `/api/contact` backend integration is implemented.
- Dedicated multi-page routes (`/about`, `/services/*`, `/work/[slug]`, `/insights/[slug]`, `/contact`) are deferred to Phase 2.
