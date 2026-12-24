# Supabase Migrations & RLS Review Notes

Migrations are applied sequentially in Supabase SQL Editor (or via `npx supabase db push` after verifying with `--dry-run --remote`):

- `001`–`004`: Customer portal, profiles, regional preferences, grants & RLS fixes
- `005`–`009`: Service marketplace, quotations, billing, invoices, payment instructions, `service_role` grants, role-escalation trigger guard
- `010`–`012`: Operations, i18n, email lifecycle, webhook deduplication, append-only audit logs
- `013`–`016`: Simplified Google Form manual payment workflow, verified receipts, hashed verification tokens
- `017`: Website Health & Intelligence Centre tables (`health_check_executions`, `health_incidents`, `health_reports`)
- `018`: Blueprint catalogue (`service_packages`, `package_prices`, `service_addons`), multi-step `project_briefs`, and `project_brief_files`

## Preliminary RLS Snapshot Review (`public` Role Policies)

A preliminary live export reported **16 public tables with RLS enabled** and **31 policies**, including policies targeting the PostgreSQL `public` role. Before live launch, inspect exact `USING` and `WITH CHECK` expressions directly in Supabase SQL Editor:

```sql
SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'project_request_items',
    'project_request_notes',
    'project_requests',
    'customer_notifications',
    'profiles',
    'quotation_requests',
    'quotation_status_history'
  )
ORDER BY tablename, policyname;
```

Confirm with **two separate customer accounts (Customer A, Customer B) and one Admin account** that:
1. Unauthenticated (`anon`) callers cannot read or write private customer records.
2. Customer A cannot read or modify Customer B's rows.
3. Customers cannot escalate their own role or approve payments.
4. `payment-assets` Storage bucket is **private** (`public = false`).
5. `service_role` retains required grants for `/api/cron/health` and `/api/briefs` uploads.
