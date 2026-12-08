# Final Functionality Matrix — STARKVEN Technologies

**Audit Date:** December 8, 2026  
**Legend:** Verified (Playwright / Build / Tests) | Pre-010 Graceful (Tested at code/build level; live DB writes require Migration `010` + auth session).

---

## 1. Public Marketing & Auth Routes

| Route | Data & Functionality | Auth / Guard | Verification Status |
| :--- | :--- | :--- | :--- |
| `/` (and `/[locale]`) | Hero, About, Services, Work, Packages, Growth, Insights, Contact onboarding CTA | Public | **Verified and passed** (Playwright desktop `1280x800`, switcher `en->fr->ur`, `/ar` RTL) |
| `/about` | Agency story, founder-operated principles, localized metadata | Public | **Verified and passed** (`npm run build` + `tsc`) |
| `/services`, `/services/[slug]` | 4 service divisions + legacy redirects + dynamic `content_translations` overlay | Public | **Verified and passed** (`npm run build` + `tsc`) |
| `/packages` | Launch, Growth, Gold tiers, currency conversion, separate ad spend disclosures | Public | **Verified and passed** (Playwright `/fr/packages` & Mobile `/ar/packages`) |
| `/work`, `/work/[slug]` | Concept demonstrations with interactive UI mockups | Public | **Verified and passed** (`npm run build` + `tsc`) |
| `/growth`, `/insights`, `/insights/[slug]`, `/faq`, `/privacy`, `/terms` | Industry workflows, editorial articles, 12 FAQs, legal disclosures | Public | **Verified and passed** (`npm run build` + `tsc`) |
| `/contact` | Direct contact cards + `<ContactForm />` -> `POST /api/contact` (`contact_enquiries`) | Public | **Verified and passed** (Playwright Tablet `768x1024`, 11 visible fields; DB insert requires Migration `010`) |
| `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/callback` | Auth forms, 8-digit signup/recovery OTP verification, 12+ char password reset | Public / Session guard | **Verified and passed** (Playwright login redirect + unit tests; live email OTP requires Supabase SMTP) |

---

## 2. Customer Client Portal (`/portal/*`)

| Route | Data & Functionality | Auth / Guard | Verification Status |
| :--- | :--- | :--- | :--- |
| `/portal` | Customer KPIs, recent quotations & requests | Verified Customer | **Verified build/guard** (`/portal` auth redirect verified; authenticated UI not re-run) |
| `/portal/request-project` | 5-step `ProjectConfigurator` -> `POST /api/portal/requests` (`create_v1_quotation_atomic`) | Verified Customer | **Verified build/unit tests** (Auth session required for live DB write) |
| `/portal/projects`, `/portal/projects/[id]` | Customer projects list, detail, realtime sync, embedded `<CustomerMilestonesView />` | Verified Customer (`customer_id = auth.uid()`) | **Verified build/unit tests** (`projects` milestones require Migration `010`) |
| `/portal/milestones` | Dedicated delivery milestones, checklist items, completion %, overdue badges, non-internal logs | Verified Customer (`customer_id = auth.uid()`) | **Verified redirect** (`/login?next=%2Fportal%2Fmilestones`); full view requires Migration `010` |
| `/portal/requests`, `/portal/requests/[id]` | Quotation breakdown, PDF download, `<QuotationDecisionPanel />` (approve/decline/expiry + gateway status) | Verified Customer (`customer_id = auth.uid()`) | **Verified build/unit tests** (`customer_respond_quotation` RPC requires Migration `010`) |
| `/portal/payments`, `/portal/invoices`, `/portal/invoices/[id]` | Verified payment history, 6-char Billing ID receipts, PDF download (`/api/portal/invoices/[id]/pdf`) | Verified Customer (`customer_id = auth.uid()`) | **Verified build/unit tests** |
| `/portal/notifications` | `customer_notifications` feed + Read / Mark All Read (`PATCH /api/portal/notifications`) | Verified Customer (`auth.uid()`) | **Verified `401` API guard & build** |
| `/portal/support` | Pre-filled `<ContactForm sourcePage="/portal/support" />` | Verified Customer | **Verified build & validation** (DB persistence requires Migration `010`) |
| `/portal/profile`, `/portal/settings` | Profile editor + `RegionalPreferencesForm` (249 countries, 30 languages, 23 currencies, timezones) | Verified Customer | **Verified build & currency/locale unit tests** (30-language DB constraint requires Migration `010`) |

---

## 3. Admin Operations Console (`/admin/*`)

| Route | Data & Functionality | Auth / Guard | Verification Status |
| :--- | :--- | :--- | :--- |
| `/admin` | KPI metrics, recent projects/quotations, recent verified payments | Admin (`role = 'admin'`) | **Verified redirect (`401`/`/login`) & build** |
| `/admin/projects`, `/admin/projects/[id]`, `/admin/quotations`, `/admin/quotations/[id]` | Search, filters, pagination, payment instructions, manual confirmation, cancel, `<AdminMilestonesManager />` + admin-only `project_internal_notes` | Admin (`role = 'admin'`) | **Verified build & unit tests** (`projects`/milestones require Migration `010`) |
| `/admin/clients`, `/admin/clients/[id]` | Client directory, role/activity filters, customer history | Admin (`role = 'admin'`) | **Verified build** |
| `/admin/leads` | Searchable `contact_enquiries` list, status updates (`PATCH /api/admin/leads/[id]`), admin notes | Admin (`role = 'admin'`) | **Verified `401` API guard & build** (requires Migration `010`) |
| `/admin/payments` | Confirmed payments ledger, filters + **Export CSV** (`/api/admin/payments/export`) | Admin (`role = 'admin'`) | **Verified `401` API guard & CSV unit tests** |
| `/admin/invoices` | Paid invoices list, Receipt PDF download + **Resend Receipt Email** (`/api/admin/invoices/[id]/resend-receipt`) | Admin (`role = 'admin'`) | **Verified build & email unit tests** |
| `/admin/email-logs` | Persistent Resend email logs + Retry failed action (`/api/admin/email-logs/[id]/retry`) | Admin (`role = 'admin'`) | **Verified build & unit tests** |
| `/admin/notifications` | `admin_notifications` inbox + Mark All Read (`/api/admin/notifications`) | Admin (`role = 'admin'`) | **Verified `401` API guard & build** (requires Migration `010`) |
| `/admin/settings` | Env readiness, role protection summary, `<AdminDomainVerificationCard />`, `<AdminTranslationsPanel />` | Admin (`role = 'admin'`) | **Verified build & unit tests** (`content_translations` requires Migration `010`) |
