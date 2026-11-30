# STARKVEN Technologies — Customer Project Configurator

## Location & Access
- Route: `/portal/request-project` (protected by `src/proxy.ts` and `src/app/portal/layout.tsx`)
- Component: `src/components/portal/ProjectConfigurator.tsx`
- Configuration: `src/config/configurator.ts` (reusing `AGENCY_PACKAGES` from `src/config/packages.ts`)
- API Endpoint: `POST /api/portal/requests` (`src/app/api/portal/requests/route.ts`)

## 5-Step Flow
1. **Step 1 — Package Selection**: Choose `STARKVEN Launch` (`₹4,999 + ₹14,999/mo`), `STARKVEN Growth` (`₹9,999 + ₹24,999/mo`), `STARKVEN Gold` (`₹19,999 + ₹39,999/mo`), or `Custom Scope Only`.
2. **Step 2 — Custom Requirements**: Toggle 16 scoped capabilities across **Website & Product**, **Marketing & Content**, **AI & Automation**, and **Data & Analytics**. Every custom requirement is clearly tagged **"Requires STARKVEN quotation"**.
3. **Step 3 — Advertising Budget**: Select a preset or custom monthly ad budget in INR, kept strictly separate from STARKVEN setup and monthly service fees.
4. **Step 4 — Project Summary**: Review separated setup fee, monthly fee, first-month STARKVEN total, separate ad budget, and custom quotation items.
5. **Step 5 — Business Context & Submit**: Provide business name, optional phone, website URL, and project notes, then **Submit Project Request** (`submitted`) or **Save as Draft** (`draft`).
