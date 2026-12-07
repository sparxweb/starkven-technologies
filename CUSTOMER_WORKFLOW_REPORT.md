# STARKVEN Technologies — Customer Workflow Report

This report documents the end-to-end customer journey across public discovery, lead capture, portal onboarding, quotation lifecycle, payments, receipts, delivery milestones, notifications, and support.

---

## 1. Public & Support Lead Capture Flow (`/contact` & `/portal/support`)
- **UI Component:** `src/components/marketing/ContactForm.tsx` embedded on `src/app/contact/page.tsx` and pre-filled with profile details on `src/app/portal/support/page.tsx`.
- **Server Endpoint:** `POST /api/contact` (`src/app/api/contact/route.ts`).
- **Safeguards Implemented:**
  - Client & server validation via `validateContactPayload` (`fullName`, `email`, international/Indian `phone`, `service`, `estimatedBudget`, optional `websiteUrl`, `message`, privacy consent).
  - Hidden honeypot spam field (`companyWebsiteConfirm`).
  - Per-IP sliding-window rate limiter (`5` requests per `60s` returning HTTP `429` with `Retry-After: 60`).
  - SHA-256 deduplication hash rejecting duplicate identical enquiries within `5` minutes.
  - Persists to `contact_enquiries` (gracefully reporting `503 MIGRATION_REQUIRED` with direct email fallback instructions if Migration `010` has not yet been applied).
  - Dispatches localized manager & acknowledgement emails via `sendContactEnquiryEmails` and emits an `admin_notifications` alert.

## 2. Quotation Lifecycle (`portal/request-project` -> `/portal/requests/[id]`)
- **Creation:** Authenticated verified customers configure Launch/Growth/Gold packages or Custom Scope items in `ProjectConfigurator` (`POST /api/portal/requests`). Server calculates authoritative INR pricing (`calculateProjectEstimate`), issues `SVQ-...` reference atomically (`create_v1_quotation_atomic`), emails both manager and customer in the customer's `preferred_language` (`en` or `fr`), and records both admin and customer notifications.
- **Approval, Rejection & Expiry:** `src/components/portal/QuotationDecisionPanel.tsx` on `/portal/requests/[id]` calls `POST /api/portal/quotations/[id]/decision`, invoking PostgreSQL RPC `customer_respond_quotation`. The RPC checks ownership, excludes paid/cancelled quotes, validates `quote_valid_until >= current_date` (auto-transitioning past-due quotes to `EXPIRED`), updates customer response fields, logs non-internal `quotation_status_history`, and dispatches admin & customer notifications.
- **PDF Download:** Verified customers download quote PDFs (`GET /api/portal/quotations/[id]/pdf`) and official paid receipt PDFs (`GET /api/portal/invoices/[id]/pdf`) after ownership enforcement.

## 3. Payment Workflow (Manual Verification & Online Gateway Readiness)
- **Manual Payment Verification:** Manager sends official UPI/bank instructions via `/admin/quotations/[id]` (`admin_send_payment_instructions` RPC), triggering localized payment instructions email + customer notification. Once funds clear, manager confirms payment (`admin_confirm_quotation_payment`), issuing a unique 6-character Billing ID (`invoices`), verified paid PDF receipt, English/French confirmation email, notification, and automatic delivery project row (`admin_create_project_from_quotation`).
- **Online Gateway Integration Ready (`src/lib/payments/gateway.ts`, `/api/portal/payments/initiate`, `/api/webhooks/payments`):**
  - When Razorpay or Stripe secrets are absent, `/api/portal/payments/initiate` returns `configured: false` / HTTP `503 GATEWAY_NOT_CONFIGURED` honestly and the UI keeps verified manual bank/UPI instructions active without faking checkout.
  - When gateway secrets are configured, `POST /api/portal/payments/initiate` creates a Razorpay order or Stripe Checkout Session in INR paise and `POST /api/webhooks/payments` verifies `x-razorpay-signature` or `stripe-signature` via HMAC-SHA256 and `crypto.timingSafeEqual`, enforces `payment_gateway_events` idempotency, confirms payment atomically, creates the delivery project, and emails the paid receipt.

## 4. Delivery Milestones, Notifications & Portal Navigation
- **`/portal/milestones` & `/portal/projects/[id]`:** `<CustomerMilestonesView />` displays customer delivery project progress %, overdue indicators, deliverable checklists, customer-visible milestone updates, and non-internal activity logs (`is_internal = false`). Internal admin notes are never fetched or exposed.
- **`/portal/notifications`:** `<NotificationsClient />` reads `customer_notifications` (`GET/PATCH /api/portal/notifications`) with ownership-scoped Read/Mark-All-Read actions.
- **Customer Portal Sidebar (`PortalShell.tsx`):** Overview, Request Project, Projects, Milestones, My Requests, Payments, Invoices, Notifications, Support, Profile, Settings.
