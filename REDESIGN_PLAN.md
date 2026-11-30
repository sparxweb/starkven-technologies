# STARKVEN Technologies — Master Redesign & Engineering Plan (Phase 0)

---

## 1. GitHub Skills & Official Documentation Reviewed

| Resource | Status & How Used |
| :--- | :--- |
| `Atharvsinh-codez/skills` (`design-to-code`) | **Reviewed:** Adopted side-by-side screenshot verification loop and design-token-first reconstruction discipline. |
| `PaulRBerg/agent-skills` (`frontend-design`) | **Reviewed:** Adopted subject-specific art direction, avoiding repetitive card templates, `prefers-reduced-motion` discipline, and keeping the existing stack intact. |
| `Paidax01/web-to-design-md` (`web-to-design-md`) | **Note:** Exact path `jiuyang5354/agent-skills` did not resolve; reviewed equivalent `web-to-design-md` methodology for structured `DESIGN_TOKENS.md` extraction. |
| `respectevery01/agent-skills` (`website-cloner`) & `adamtossell/ui-skills` | **Note:** Exact repository paths did not resolve on GitHub; applied general multi-phase reverse-engineering methodology instead without installing external skills. |
| **Next.js Production Checklist & SEO Docs** | **Reviewed:** Server Components by default, `next/font`, `next/image` (AVIF/WebP + responsive `sizes`), Metadata API, `sitemap.ts`, `robots.ts`, `not-found.tsx`, strict server-only secrets. |
| **Core Web Vitals & Supabase Docs** | **Reviewed:** LCP `<= 2.5s`, INP `< 200ms`, CLS `< 0.1` targets; Supavisor transaction pooling for serverless + PostgreSQL RLS with `auth.uid()` & indexed policy columns for Phase 3+. |

---

## 2. Project Image Manifest (Phase 1 Replacement Plan)

All repeated abstract 3D images will be replaced with **unique, industry-matched local visuals** in `public/images/projects/` (generated/curated original STARKVEN studio & architectural visuals — zero hotlinked URLs, zero repeated artwork):

| Project Title | Target Filename (`public/images/projects/`) | Source & License | Alt Text | Target Dimensions | Why It Matches |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01. Real Estate Growth Website** | `real-estate-architecture.jpg` | Original generated studio visual (STARKVEN owned) | Modern luxury residential architecture exterior with clean landscaping and glass facade | `1280x800` (`16:10`) | Directly depicts residential property & architectural clarity |
| **02. Education Admission Website** | `education-campus-learning.jpg` | Original generated studio visual (STARKVEN owned) | Bright modern university classroom and collaborative student learning environment | `1280x800` (`16:10`) | Represents coaching/educational admission audience |
| **03. Restaurant Digital Presence** | `restaurant-culinary-interior.jpg` | Original generated studio visual (STARKVEN owned) | Warm contemporary restaurant dining interior with plated artisan cuisine | `1280x800` (`16:10`) | Matches hospitality dining & digital menu context |
| **04. Lead Management System** *(AI & Lead Automation)* | `lead-automation-workflow.jpg` | Original generated studio visual (STARKVEN owned) | Clean light-mode automated lead routing workflow diagram connecting web forms and CRM stages | `1280x800` (`16:10`) | Visualizes connected enquiry pipelines & workflow stages |
| **05. Business Intelligence Dashboard** *(Power BI)* | `power-bi-analytics-dashboard.jpg` | Original generated studio visual (STARKVEN owned) | Clean bright executive Power BI analytics dashboard displaying revenue charts and weekly KPIs | `1280x800` (`16:10`) | Shows clear KPI visualizations & sales reporting |
| **06. AI Customer Support Assistant** | `ai-support-workflow-ui.jpg` | Original generated studio visual (STARKVEN owned) | Bright modern AI customer support routing interface with structured FAQ cards and human handoff | `1280x800` (`16:10`) | Directly illustrates grounded FAQ + lead handoff UI |
| **Hero / Social Growth Showcase** *(Instagram Growth)* | `instagram-content-grid.jpg` | Original generated studio visual (STARKVEN owned) | Editorial bright-purple social media content calendar and Instagram reel grid layout | `1280x800` (`16:10`) | Represents 30 posts + 10 reels monthly social growth |

---

## 3. Phased Execution Roadmap (Strict Approval Gates)

- **Phase 0 (CURRENT — Complete, Awaiting Approval):** Repository audit (`CURRENT_WEBSITE_AUDIT.md`), video breakdown (`REFERENCE_ANALYSIS.md`), Bright Purple token spec (`DESIGN_TOKENS.md`), and this plan (`REDESIGN_PLAN.md`). Zero source files modified.
- **Phase 1 — Bright Purple Visual Redesign:** Apply CSS variable design tokens across `globals.css` & components; rebuild `Navbar`, `HeroSection`, `AboutSection`, `ServicesSection`, `WorkSection`, `PackagesSection`, `GrowthSection`, `ContactSection`, and `Footer` in the Bright Purple light theme; generate and wire the 7 unique industry-matched images; run Playwright multi-viewport QA (`360px`–`1920px`), `lint`, `tsc`, `build`.
- **Phase 2 — Public Pages & Technical SEO:** Polish all inner pages (`/about`, `/services/*` including `/services/automation` & `/services/data-analytics` route support, `/packages`, `/work/*`, `/growth`, `/insights/*`, `/contact`, `/faq`, `/privacy`, `/terms`), structured data, sitemap, robots, and Lighthouse/indexability audit.
- **Phase 3 — Authentication & Database:** Verified Supabase Auth (12+ char password, email OTP), PostgreSQL migrations, Supavisor pooling config, and strict RLS policies tested across roles.
- **Phase 4 — Customer & Admin Portal:** Connect `/dashboard` and `/admin` to live Supabase records with signed storage URLs and server-side validation.
- **Phase 5 — Integrations & Automation:** Official Meta OAuth (where authorized), provider-abstracted webhooks with execution caps, retry/idempotency, and monitoring.
- **Phase 6 — Production Readiness:** Security, Core Web Vitals, accessibility, and load-testing audit before launch.
