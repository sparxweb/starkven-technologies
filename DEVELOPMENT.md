# STARKVEN Technologies — Master Development Plan & Checklist

## Current Phase: Phase 1 — Reference-Driven Public Agency Website Redesign (Complete, Awaiting Approval)

---

## Master Execution Roadmap

### Phase 1 — Public Agency Website (Complete, Verified)
- [x] Video reference visual breakdown (`REFERENCE_ANALYSIS.md`) & Git checkpoint (`5046890`)
- [x] Alternating dark (`#0A0A0C`) / crisp light (`#F4F4F6`) contrast sections, `#7C5CFF` pill CTAs, `Space Grotesk` + `Manrope` typography
- [x] Public navigation (`Home`, `About`, `Services`, `Packages`, `Work`, `Growth`, `Insights`, `Contact`) + `Login`, `Create Account`, `Start a Project` entry points
- [x] Hero (`YOUR DIGITAL GROWTH STARTS HERE.`) with 4-tile showcase (`01 / WEB`, `02 / CONTENT`, `03 / AUTOMATION`, `04 / ANALYTICS`), no 3D (`canvasCount: 0`)
- [x] About STARKVEN + 5-stage engineering/growth workflow (honest emerging agency, no fabricated testimonials or clients)
- [x] Four Service Divisions (`01`–`04`) in hairline expandable rows with deliverables & scope/limits disclosures
- [x] Official Packages & Pricing (`STARKVEN Launch ₹4,999 setup + ₹14,999/mo`, `STARKVEN Growth ₹9,999 setup + ₹24,999/mo` [Recommended], `STARKVEN Gold ₹19,999 setup + ₹39,999/mo`) — all including **30 social media posts/mo** and **10 reels/mo**, with organic publishing (Instagram, YouTube Shorts, X) separated from Instagram-only paid ads and transparent ad-budget/domain/hosting/API/GST disclosures
- [x] Concept Demonstrations (`PROJECTS` 2-panel stacked containers), Growth & FAQ accordion, Editorial Insights, Contact (`LET'S GET IN TOUCH` underline inputs), and `rounded-t-3xl` dark footer
- [x] Live Playwright browser QA (`360px`, `390px`, `768px`, `1440px`, `1920px`), `npm run lint`, `npx tsc --noEmit`, `npm run build` (`33/33` static/SSG routes), and `PHASE_1_REFERENCE_REDESIGN_REPORT.md`

### Phase 2 — Authentication (Pending Phase 1 Approval)
- [ ] Supabase Auth signup (12+ char password policy, terms acceptance)
- [ ] Email verification OTP flow + resend cooldown + masked email UI
- [ ] Login, logout, forgot password, password reset, session refresh (`src/proxy.ts`)
- [ ] Real email delivery verification & `PHASE_2_AUTH_REPORT.md`

### Phase 3 — Customer and Admin Foundation
- [ ] Supabase PostgreSQL migrations + RLS policies (`profiles`, `businesses`, `business_members`, `projects`, `project_milestones`, `project_updates`, `deliverables`, `enquiries`, `activity_logs`)
- [ ] Customer `/dashboard` shell & core project views
- [ ] Verified `/admin` platform shell & role enforcement
- [ ] Two-customer isolation test & `PHASE_3_PORTAL_REPORT.md`

### Phase 4 — Business Growth Integrations
- [ ] `/dashboard/website`, `/dashboard/social` (official Meta OAuth — no scraping/passwords), `/dashboard/analytics`, `/dashboard/leads`, `/dashboard/reports`, `/dashboard/support`
- [ ] `PHASE_4_GROWTH_REPORT.md`

### Phase 5 — Billing and Admin Operations
- [ ] Packages, Promotions/Coupons, Invoices, Payment Records, Notifications, Support Management
- [ ] `PHASE_5_OPERATIONS_REPORT.md`

### Phase 6 — Security, Performance and Production Readiness
- [ ] Full RLS, auth, rate-limit, file-access, responsive, accessibility, and performance audit
- [ ] `PHASE_6_PRODUCTION_REPORT.md`
