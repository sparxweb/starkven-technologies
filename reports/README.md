# STARKVEN Technologies — Audit & Health Intelligence Reports

- **Health Centre UI:** `/admin/health`
- **Report Generation Centre (30 Reports in PDF/CSV/JSON/HTML):** `/admin/health/reports`
- **Scheduled Cron Endpoint:** `GET /api/cron/health` (protected by `Authorization: Bearer <CRON_SECRET>`)
- **Database Migration:** `supabase/migrations/017_website_health_intelligence_centre.sql`

## Key Audit Reports
- [PRODUCTION_READINESS_REPORT.md](./health/PRODUCTION_READINESS_REPORT.md)
- [SYSTEM_AUDIT.md](../SYSTEM_AUDIT.md)
- [PAYMENT_WORKFLOW_AUDIT.md](../PAYMENT_WORKFLOW_AUDIT.md)
- [DATABASE_AUDIT.md](../DATABASE_AUDIT.md)
- [EMAIL_CONFIGURATION_AUDIT.md](../EMAIL_CONFIGURATION_AUDIT.md)
- [ISSUE_ROOT_CAUSE_REPORT.md](../ISSUE_ROOT_CAUSE_REPORT.md)
