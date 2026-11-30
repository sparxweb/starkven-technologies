# Current Website Audit — STARKVEN Technologies (Phase 0)

**Date:** 2026-11-30  
**Git Checkpoints:** `5046890` (`chore: checkpoint before video-reference Phase 1 redesign`), `ce7822d`, `aab753f`.

---

## 1. Installed Stack & Configuration

| Item | Current Value (`package.json` / Config) | Notes |
| :--- | :--- | :--- |
| **Next.js** | `^16.0.0` (installed `16.4.6`, Turbopack) | App Router, `next/image` configured for `image/avif` & `image/webp` in `next.config.ts` |
| **React** | `^19.0.0` (`react-dom ^19.0.0`) | Server Components by default, Client Components where interactive |
| **TypeScript** | `^5.7.0` (`strict: true`, `noEmit: true`) | Clean `tsconfig.json` with `@/* -> ./src/*` |
| **Tailwind CSS** | `^4.0.0` (`@tailwindcss/postcss ^4.0.0`) | CSS-first `@theme inline` configuration in `src/app/globals.css` |
| **Motion** | `framer-motion ^12.0.0`, `gsap ^3.15.1`, `@gsap/react ^2.1.2` | 2D animations only; zero Three.js / WebGL (`canvasCount: 0`) |
| **Icons** | `lucide-react ^0.475.0` | Clean vector UI iconography |
| **Linting** | `eslint ^9.0.0`, `eslint-config-next ^16.0.0` | Configured via `eslint.config.mjs` |
| **Backend / Auth / DB** | **Not yet configured** | No `.env*` files and no `supabase/` directory present on disk |

---

## 2. Existing Routes (`src/app/`)

- **Core Public Routes:** `/`, `/about`, `/services`, `/packages`, `/work`, `/growth`, `/insights`, `/contact`, `/faq`, `/privacy`, `/terms`, `/login`, `/signup`.
- **Dynamic SSG Routes:** `/services/[slug]` (`web-development`, `digital-marketing`, `business-automation`, `data-intelligence`), `/work/[slug]` (6 concept/internal projects), `/insights/[slug]` (5 guides).
- **Technical SEO Routes:** `/sitemap.ts` (`/sitemap.xml`), `/robots.ts` (`/robots.txt`), `/icon.svg`.
- **Route Naming Note:** Prompt Section 11 lists `/services/automation` and `/services/data-analytics`, whereas current slugs are `/services/business-automation` and `/services/data-intelligence`. In **Phase 2**, we should support both (canonical slugs + clean permanent redirects/aliases) so zero links break.

---

## 3. Visual, Asset & Architectural Gaps Requiring Redesign

1. **Theme Direction Mismatch (CRITICAL):** Current build uses a **dark `#0A0A0C` primary canvas** (`.section-dark-contrast`) across Hero, About, Work, Growth, Insights, and Footer. User direction now mandates a **100% BRIGHT / LIGHT PURPLE** theme (white `#FFFFFF` / off-white `#FAF9FE` / soft lavender `#F4F0FF` surfaces, deep charcoal text `#111018`, STARKVEN purple accents).
2. **Repeated Abstract Project Imagery (CRITICAL):** `public/images/studio/` currently contains only 5 abstract 3D renders (`hero-centerpiece.jpg`, `showcase-web.jpg`, `showcase-content.jpg`, `showcase-automation.jpg`, `showcase-analytics.jpg`), which are recycled across unrelated project cards in `WorkSection.tsx` and `HeroSection.tsx`. Each project must receive its own **industry-matched, title-accurate visual**.
3. **Hardcoded Colors in Components:** Several components (`HeroSection`, `AboutSection`, `ServicesSection`, `WorkSection`, `GrowthSection`, `ContactSection`, `Footer`, `Navbar`) use hardcoded hex values (`#0A0A0C`, `#141418`, `#F4F4F6`, `#C8C8D2`) instead of pure semantic CSS variables.
4. **Pricing & Disclosures (VERIFIED INTACT):** `src/config/packages.ts` already enforces the approved packages (`Launch ₹4,999 + ₹14,999/mo`, `Growth ₹9,999 + ₹24,999/mo`, `Gold ₹19,999 + ₹39,999/mo`), `30 posts + 10 reels / mo`, Instagram-only paid ads, and `₹300/day for 7 days` illustrative ad-test disclosure.
5. **Auth / Portal Readiness:** `/login` and `/signup` are currently UI-only shells; `PackageEstimator` and `ContactSection` use client-side state/`mailto:`. Real Supabase Auth, PostgreSQL schema, RLS policies, and dashboards remain cleanly deferred to Phases 3–5.
