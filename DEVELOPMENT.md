# STARKVEN Technologies — Master Development Plan & Checklist

## Current Phase: Phase 1 — Public Agency Website (In Progress)

---

## Master Execution Roadmap

### Phase 1 — Public Agency Website (Complete, Verified)
- [x] Audit existing Next.js `16.4.6` / React `19.3.1` / TypeScript `5.9.3` / Tailwind `4.3.5` / GSAP codebase
- [x] Public navigation (`Home`, `About`, `Services`, `Packages`, `Work`, `Growth`, `Insights`, `Contact`) + `Login`, `Create Account`, `Client Portal` entry points
- [x] Hero (`Your Business Deserves A Stronger Digital Future.`) with 2D editorial composition (no 3D)
- [x] Trust & Positioning + About STARKVEN (honest emerging agency, no fabricated testimonials)
- [x] Four Service Divisions with deliverables, benefits, limitations, and pricing approach
- [x] Packages & Pricing (`Launch Website ₹7,999`, `Growth ₹4,999/mo`, `Intelligence ₹5,999`, `Automation ₹5,000`) + configurable Promotional Offer data model (no fake discounts/timers)
- [x] Business Growth Benefits, 7 Industries, 7-stage Process (`Discovery -> Strategy -> Proposal -> Design -> Development -> Launch -> Support`), and 10-topic FAQs
- [x] Six Concept Demonstrations (Work), Editorial Insights, and Contact Enquiry UI
- [x] `/login` and `/signup` public entry-point routes (Phase 1 shell; real Supabase OTP auth in Phase 2)
- [x] Live Playwright browser QA (`375px`, `390px`, `768px`, `1366px`, `1920px`), `lint`, `typecheck`, `build`, and `PHASE_1_PUBLIC_WEBSITE_REPORT.md`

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
