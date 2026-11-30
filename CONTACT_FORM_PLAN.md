# Contact Form Implementation Plan (Phase 2C-B)

1. **Fields & Options:**
   - **Required:** Full name, Business name, Email address, Phone number (validates Indian `+91` / 10-digit numbers as well as international E.164-style numbers), Service interested in (`Web Development`, `Digital Marketing`, `AI & Automation`, `Data Analytics`, `Multiple Services`, `Other`), Estimated budget, Project description (min 20 / max 2000 chars), Privacy Policy acknowledgement checkbox (unchecked by default).
   - **Optional:** Website URL (validated `http://` or `https://`), Preferred contact method (`Email`, `Phone`, `WhatsApp`).
   - **Honeypot:** Hidden `companyWebsiteConfirm` anti-bot field.
2. **Estimator Prefill Integration:**
   - Reads typed URL query parameters (`package`, `adBudget`, `domain`, `hosting`, `automation`, `extras`) on `/contact`, recalculates authoritative package fees from `src/config/packages.ts`, and displays an editable summary card above the form.
3. **Server Endpoint (`POST /api/contact`):**
   - Validates all fields server-side using `src/lib/validation/contact.ts`.
   - Enforces in-memory per-IP rate limiting (safe fallback in serverless/local node) and honeypot spam check.
   - Recalculates any attached package estimate on the server (never trusting client-calculated totals).
   - **Honest Backend Boundary:** Checks whether Supabase (`NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`) or an email API key is configured. Because neither is currently configured, `POST /api/contact` returns `503` (`code: "BACKEND_NOT_CONFIGURED"`) after passing validation, and the UI truthfully informs the user that live database submission requires backend setup (Phase 3), while offering a pre-filled email fallback without ever claiming the enquiry was saved to a database.
