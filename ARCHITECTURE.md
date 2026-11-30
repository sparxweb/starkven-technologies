# STARKVEN Technologies — System Architecture

## 1. Overview

STARKVEN Technologies is a full-stack web platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL + Auth + RLS)**. It combines a high-performance, SEO-architected public agency website with a real authenticated customer portal, enquiry/project management workflows, and role-based access control.

> **Deployment Provider Status:** Deployment provider selection is intentionally **deferred**. The architecture is provider-agnostic, relying on standard Next.js App Router builds, environment-based configuration, and customer-owned Supabase PostgreSQL/Auth instances.

---

## 2. Technology Stack

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| Framework | Next.js (App Router) | Server Components by default, built-in SEO metadata/sitemap/robots, Server Actions & Route Handlers |
| Language | TypeScript (strict) | End-to-end type safety across UI, validation schemas, and database types |
| Styling | Tailwind CSS + CSS Variables | Tokenized light/dark theme system, zero-runtime CSS, responsive design |
| Motion | `framer-motion` (or `motion`) + CSS | Selective, `prefers-reduced-motion`-aware transitions and micro-interactions |
| Icons | `lucide-react` | Crisp, consistent vector iconography |
| Database & Auth | Supabase (PostgreSQL + GoTrue) | Native RLS, email verification, password recovery, SSR cookie sessions via `@supabase/ssr` |
| Validation | `zod` | Shared client/server schema validation |
| Testing | Vitest, React Testing Library, Playwright | Unit, integration, security/RLS, accessibility, and end-to-end verification |

---

## 3. Application Directory Structure

```text
src/
  app/
    (marketing)/
      page.tsx                    # / (Homepage)
      about/page.tsx              # /about
      services/
        page.tsx                  # /services
        web-development/page.tsx  # /services/web-development
        digital-marketing/page.tsx# /services/digital-marketing
        ai-automation/page.tsx    # /services/ai-automation
        data-intelligence/page.tsx# /services/data-intelligence
      work/
        page.tsx                  # /work
        [slug]/page.tsx           # /work/[slug]
      contact/page.tsx            # /contact
      insights/
        page.tsx                  # /insights
        [slug]/page.tsx           # /insights/[slug]
    (auth)/
      login/page.tsx              # /login
      signup/page.tsx             # /signup
      forgot-password/page.tsx    # /forgot-password
      reset-password/page.tsx     # /reset-password
      verify-email/page.tsx       # /verify-email
      auth/callback/route.ts      # Supabase PKCE/OTP exchange callback
    dashboard/
      layout.tsx                  # Protected shell + sidebar nav
      page.tsx                    # /dashboard (Overview)
      profile/page.tsx            # /dashboard/profile
      projects/page.tsx           # /dashboard/projects
      enquiries/page.tsx          # /dashboard/enquiries
      settings/page.tsx           # /dashboard/settings & security
    api/
      contact/route.ts            # Rate-limited public contact/enquiry endpoint
      health/route.ts             # Health check endpoint
    sitemap.ts                    # Dynamic /sitemap.xml (public routes only)
    robots.ts                     # /robots.txt (disallows /dashboard, /api, auth)
  proxy.ts (or middleware.ts)     # Version-verified Next.js request boundary (see Section 3.1)
  components/
    ui/                           # Design system primitives (Button, Input, Card, Badge, etc.)
    layout/                       # Navbar, Footer, ThemeToggle, MobileMenu
    marketing/                    # Hero visual, service cards, process timeline, FAQ, diagrams
    forms/                        # Contact, Enquiry, Auth, Profile forms
    dashboard/                    # Sidebar, ProjectStatusBadge, ActivityFeed, OverviewCards
  features/
    auth/                         # Server actions & auth helpers
    enquiries/                    # Enquiry submission & paginated queries
    projects/                     # Project & project_updates queries
    profiles/                     # Profile read/update actions
  lib/
    supabase/                     # client.ts, server.ts, session.ts, admin.ts (server-only)
    seo/                          # Metadata builders & JSON-LD schema helpers
    validation/                   # Zod schemas (auth, contact, enquiry, profile)
    security/                     # Rate limiter, sanitization, env validation, structured logger
  hooks/                          # Client hooks (theme, reduced-motion, etc.)
  types/                          # Database & domain TypeScript interfaces
  config/                         # Navigation, site metadata, service & portfolio data
supabase/
  migrations/                     # Versioned SQL migrations + RLS policies
  seed.sql                        # Idempotent initial services seed data
public/
  images/
  icons/
  graphics/
```

### 3.1 Next.js Request Boundary (`proxy.ts` Confirmed)

Verified installed version: **Next.js `16.4.6`** (`package.json` / `node_modules/next`).
- **Convention:** Next.js 16 uses `src/proxy.ts` exporting `proxy(request: NextRequest)` and `config.matcher` (replacing `middleware.ts`).
- `src/proxy.ts` will be implemented in Phase 3 to delegate to `updateSession(request)` in `src/lib/supabase/session.ts` for Supabase SSR cookie refresh and `/dashboard/*` route protection.

---

## 4. Route Map

### Public Marketing Routes (Indexed, SSR/SSG)
- `/` — Homepage
- `/about` — Company, Vision, Mission, Principles, Founder
- `/services` — Service Divisions Overview
- `/services/web-development` — Web Development & Digital Presence
- `/services/digital-marketing` — Digital Marketing & Business Growth
- `/services/ai-automation` — AI & Business Automation
- `/services/data-intelligence` — Data Analytics & Business Intelligence
- `/work` — Portfolio & Concept Demonstrations
- `/work/[slug]` — Detailed Case Study / Concept Demonstration
- `/contact` — Guest Project Enquiry Form
- `/insights` — Insights & Articles Index
- `/insights/[slug]` — Article Detail

### Authentication Routes (`noindex, nofollow`)
- `/login`
- `/signup`
- `/forgot-password`
- `/reset-password`
- `/verify-email`
- `/auth/callback`

### Protected Customer Dashboard Routes (`noindex, nofollow`, Auth-Gated)
- `/dashboard` — Overview (welcome, profile summary, enquiries, project status, recent activity)
- `/dashboard/profile` — View & update permitted personal/business contact details
- `/dashboard/projects` — Customer projects & `project_updates` timeline
- `/dashboard/enquiries` — Submitted authenticated enquiries & new enquiry submission
- `/dashboard/settings` — Account settings, theme preference, password management, security

---

## 5. Domain Separation: Contact Messages vs Enquiries vs Projects

| Entity | Audience & Entry Point | Authentication | Purpose & Lifecycle |
| :--- | :--- | :--- | :--- |
| **`contact_messages`** | Public visitors on `/contact` | Guest (unauthenticated) | Top-of-funnel sales/triage messages. Validated, rate-limited, and written server-side. **Not** shown in `/dashboard`; readable only by `admin`. |
| **`enquiries`** | Logged-in customers on `/dashboard/enquiries` | Required (`auth.uid()`) | Structured project requests tied to a `user_id` and `service_id`. Tracks pre-project lifecycle (`enquiry_received` -> `under_discussion` -> `proposal_sent` -> `approved`). |
| **`projects`** | Logged-in customers on `/dashboard/projects` | Required (`auth.uid()`) | Active or completed delivery engagements (optionally linked to `enquiry_id`), with `start_date`, `expected_delivery`, and `project_updates` audit trail. |

---

## 6. Database Architecture (PostgreSQL / Supabase)

### Tables & Relationships
1. **`profiles`**: `id` UUID PK -> `auth.users(id) ON DELETE CASCADE`, `full_name`, `business_name`, `email`, `phone`, `role` TEXT NOT NULL CHECK (`role IN ('customer', 'admin')`) DEFAULT `'customer'`, `created_at`, `updated_at`
2. **`services`**: `id` UUID PK, `slug` TEXT UNIQUE NOT NULL, `name` TEXT NOT NULL, `category` TEXT NOT NULL, `summary` TEXT NOT NULL, `is_active` BOOLEAN DEFAULT `true`, `created_at`
3. **`enquiries`**: `id` UUID PK, `user_id` UUID FK -> `profiles(id) ON DELETE CASCADE` NOT NULL, `service_id` UUID FK -> `services(id)` NOT NULL, `project_title` TEXT NOT NULL, `project_description` TEXT NOT NULL, `budget_range` TEXT NOT NULL, `preferred_contact_method` TEXT NOT NULL, `status` TEXT NOT NULL CHECK (`status IN ('enquiry_received', 'under_discussion', 'proposal_sent', 'approved', 'in_progress', 'under_review', 'completed')`) DEFAULT `'enquiry_received'`, `created_at`, `updated_at`
4. **`projects`**: `id` UUID PK, `user_id` UUID FK -> `profiles(id) ON DELETE CASCADE` NOT NULL, `enquiry_id` UUID FK -> `enquiries(id) ON DELETE SET NULL` NULLABLE, `project_name` TEXT NOT NULL, `description` TEXT NOT NULL, `status` TEXT NOT NULL CHECK (`status IN ('enquiry_received', 'under_discussion', 'proposal_sent', 'approved', 'in_progress', 'under_review', 'completed')`) DEFAULT `'approved'`, `start_date` DATE, `expected_delivery` DATE, `created_at`, `updated_at`
5. **`project_updates`**: `id` UUID PK, `project_id` UUID FK -> `projects(id) ON DELETE CASCADE` NOT NULL, `update_message` TEXT NOT NULL, `created_by` UUID FK -> `profiles(id) ON DELETE SET NULL`, `created_at`
6. **`contact_messages`**: `id` UUID PK, `name` TEXT NOT NULL, `email` TEXT NOT NULL, `phone` TEXT, `business_name` TEXT, `service` TEXT NOT NULL, `budget_range` TEXT, `preferred_contact_method` TEXT, `message` TEXT NOT NULL, `ip_hash` TEXT NOT NULL, `created_at`
7. **`activity_logs`**: `id` UUID PK, `user_id` UUID FK -> `profiles(id) ON DELETE CASCADE` NOT NULL, `activity_type` TEXT NOT NULL, `description` TEXT NOT NULL, `created_at`

### Database Indexes
- `idx_enquiries_user_created` on `enquiries(user_id, created_at DESC)`
- `idx_projects_user_created` on `projects(user_id, created_at DESC)`
- `idx_projects_status` on `projects(status)`
- `idx_project_updates_project_created` on `project_updates(project_id, created_at DESC)`
- `idx_activity_logs_user_created` on `activity_logs(user_id, created_at DESC)`
- `idx_contact_messages_created` on `contact_messages(created_at DESC)`
- Unique index on `services(slug)`

### Row Level Security (RLS) & Admin Role-Management Architecture
- **RLS enabled on all 7 tables.**
- **Zero-Trust Customer Signup:** The `auth.users` `AFTER INSERT` trigger (`handle_new_user`) unconditionally sets `profiles.role = 'customer'`, ignoring any client-supplied role metadata.
- **Role-Escalation Prevention:**
  - `profiles` `UPDATE` policy allows `auth.uid() = id`, and a `BEFORE UPDATE` trigger (`prevent_customer_role_change`) raises an exception if `NEW.role IS DISTINCT FROM OLD.role` when `current_setting('request.jwt.claim.role', true)` is not `'service_role'`.
  - Normal customers can never change their own `role` or grant themselves admin privileges via UI, Server Actions, or direct REST API calls.
- **Admin Verification Helper:** `public.is_admin()` (`SECURITY DEFINER`, `SET search_path = public`) checks `EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')`.
- **Table Policies:**
  - `profiles`: `SELECT` / `UPDATE` own row (`auth.uid() = id`) or `is_admin()`.
  - `enquiries`: Customers `SELECT` and `INSERT` only where `user_id = auth.uid()` (status forced to `'enquiry_received'` on insert). Only `is_admin()` can `UPDATE` status or view all enquiries.
  - `projects`: Customers `SELECT` only where `user_id = auth.uid()`. Only `is_admin()` can `INSERT`/`UPDATE`/`DELETE`.
  - `project_updates`: Customers `SELECT` only where parent `projects.user_id = auth.uid()`. Only `is_admin()` can `INSERT`/`UPDATE`/`DELETE`.
  - `activity_logs`: Customers `SELECT` only where `user_id = auth.uid()`. Inserts performed server-side or via trusted triggers.
  - `contact_messages`: No `anon` or `customer` `SELECT`/`UPDATE`/`DELETE` policies. Inserts executed strictly through the server-side `/api/contact` route using the server-only secret key; `SELECT` restricted to `is_admin()`.
  - `services`: Public `SELECT` where `is_active = true`; mutations restricted to `is_admin()`.
- **Admin Provisioning:** Initial admin accounts are promoted out-of-band via SQL Editor / CLI migration (never via public signup). Any future admin UI routes must verify both `supabase.auth.getUser()` and `profiles.role === 'admin'` on the server.

---

## 7. Authentication Lifecycle (Supabase SSR)

1. **Signup (`/signup`):**
   - Zod validates `fullName`, optional `businessName`, `email`, password complexity, `confirmPassword`, and `termsAccepted`.
   - Server Action calls `supabase.auth.signUp()` with `emailRedirectTo: ${SITE_URL}/auth/callback?next=/dashboard`.
   - Redirects to `/verify-email` with clear instructions and a rate-limited resend-verification option.
2. **Email Verification & Auth Callback (`/auth/callback`):**
   - Handles both PKCE `code` (`exchangeCodeForSession(code)`) and `token_hash` + `type` (`verifyOtp({ token_hash, type })`).
   - Validates `next` parameter against an allowlist of relative internal paths (preventing open redirects).
   - Expired or invalid links redirect to `/verify-email?error=expired` or `/login?error=auth_callback_failed` with actionable recovery UI.
3. **Session Refresh (`proxy.ts` / `middleware.ts`):**
   - Calls `supabase.auth.getUser()` (never trusting `getSession()` alone on the server) to validate JWTs with Supabase Auth and refresh HTTP-only cookies on every matched request.
   - Redirects unauthenticated `/dashboard/*` requests to `/login?next=...`.
4. **Login (`/login`):**
   - Server Action calls `supabase.auth.signInWithPassword()`, logs sanitized login errors without leaking sensitive internals, and redirects to `/dashboard`.
5. **Logout:**
   - Server Action calls `supabase.auth.signOut()`, clears SSR cookies, and redirects to `/login`.
6. **Password Recovery (`/forgot-password` -> `/auth/callback` -> `/reset-password`):**
   - `/forgot-password` calls `supabase.auth.resetPasswordForEmail(email, { redirectTo: ${SITE_URL}/auth/callback?next=/reset-password })`.
   - `/reset-password` requires an active recovery session, validates the new password with Zod, calls `supabase.auth.updateUser({ password })`, and redirects cleanly.

---

## 8. Guest Enquiry Submission Flow (`/contact` -> `/api/contact`)

1. **Client Form:** Collects `name`, `businessName`, `email`, `phone`, `service`, `budgetRange`, `preferredContactMethod`, `message`, plus a hidden honeypot field (`website`) and form-render timestamp.
2. **Abuse Protection:**
   - Rejects submissions where the honeypot is populated or submission occurred impossibly fast (< 1.5s).
   - Applies sliding-window rate limiting keyed by hashed client IP + normalized email (`429 Too Many Requests` with `Retry-After` header).
3. **Server-Side Validation:** Strict Zod schema trims strings, enforces min/max lengths, and validates enum values.
4. **Database Write:** Server-only Supabase admin client inserts into `contact_messages` with a salted SHA-256 `ip_hash` (no raw IP stored).
5. **Response:** Returns `201 Created` with a generic confirmation payload; logs structured event without PII leaks.

---

## 9. Scalability, Performance & Observability Architecture

- **Database Indexing:** All foreign keys and `(user_id, created_at DESC)` / `(project_id, created_at DESC)` access paths indexed (Section 6).
- **Pagination:** All dashboard lists (`enquiries`, `projects`, `project_updates`, `activity_logs`) and `/insights` enforce bounded server-side pagination (`pageSize` default 10, max 50) using `.range(from, to)` or cursor pagination. Unbounded queries are prohibited.
- **Query Optimisation:** Explicit column selection on every query (no `select('*')`), avoiding N+1 patterns by fetching joined/related summaries in single queries.
- **Caching Strategy:**
  - Public marketing pages (`/`, `/about`, `/services/*`, `/work/*`, `/insights/*`): Static / ISR with explicit `revalidate` windows.
  - Auth & Dashboard routes (`/login`, `/signup`, `/dashboard/*`): Dynamic (`no-store`), user-scoped, never cached across users.
- **Rate Limiting:** Pluggable rate-limiter interface (`src/lib/security/rate-limit.ts`) supporting in-memory sliding window for local dev/single-node and external store (e.g., Redis/Upstash) for multi-instance production.
- **Error Monitoring & Boundaries:** Route-level `error.tsx` and root `global-error.tsx` boundaries, sanitized user-facing error messages, and an error-reporting hook ready for APM integration (e.g., Sentry/OpenTelemetry).
- **Logging:** Structured JSON logger (`src/lib/security/logger.ts`) emitting `timestamp`, `level`, `event`, `requestId`, and non-sensitive context; strictly redacts passwords, tokens, and keys.
- **Image Optimisation:** `next/image` with explicit dimensions, `sizes` attributes, AVIF/WebP delivery, lazy loading below the fold, and `priority` reserved for above-the-fold LCP media.
- **Future Horizontal Scaling:** Stateless Next.js compute tier, Supabase Supavisor connection pooling (transaction mode) for serverless/edge workloads, and modular `src/features/*` boundaries so high-volume AI/analytics workloads can be extracted to dedicated workers without rewriting the core app.

---

## 10. Design System Tokens

### Light Theme (`:root`)
- `--bg`: `#F5F4EF` (Warm Ivory)
- `--surface`: `#FFFFFF` (White)
- `--text-primary`: `#17191D` (Charcoal)
- `--text-secondary`: `#595D66` / `#666A73` (Muted Grey — verified for WCAG AA >= 4.5:1 contrast)
- `--accent`: `#365CDB` (Restrained Blue)
- `--border`: `#E5E5E0` (Soft Grey)

### Dark Theme (`.dark`)
- `--bg`: `#14161A` (Deep Charcoal)
- `--surface`: `#1D2026` (Elevated Charcoal)
- `--text-primary`: `#F5F5F2` (Off-White)
- `--text-secondary`: `#A4A8B1` (Cool Grey)
- `--accent`: `#7895FF` (Soft Electric Blue)
- `--border`: `#30343C` (Slate Border)

### Typography
- Headings & UI: `Manrope` (primary), `Inter` (fallback/body)
- Editorial display accents: `DM Sans`
- Fluid scale using `clamp()`, `65ch` max prose width, weights `400–700`.

---

## 11. Environment Separation & Supabase Key Convention

### Development vs Production Separation
- **Separate Supabase Projects:** Dedicated Development/Staging Supabase project and Production Supabase project.
- **Environment Files:** `.env.example` (committed, placeholders only); `.env.local` (gitignored, local dev only).
- **Migration Discipline:** Schema and RLS changes are authored exclusively in `supabase/migrations/*.sql` and promoted from dev to prod; `supabase/seed.sql` is idempotent.
- **Runtime Validation:** `src/lib/security/env.ts` validates required variables on startup and fails safely with clear diagnostics if missing.

### Supabase Key Naming Convention & Legacy Compatibility
- **Current Standard (Preferred):**
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) — Client-safe public key.
  - `SUPABASE_SECRET_KEY` (`sb_secret_...`) — Privileged server-only key; **never** prefixed with `NEXT_PUBLIC_` or imported into Client Components.
- **Legacy Compatibility:**
  - If an existing Supabase project uses legacy JWT keys (`NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`), `env.ts` will accept the current keys first and fall back to the legacy names with a deprecation note, while `.env.example` documents both clearly.
- **Site URL:** `NEXT_PUBLIC_SITE_URL` (e.g. `http://localhost:3000` in dev, canonical `https://...` in prod).
