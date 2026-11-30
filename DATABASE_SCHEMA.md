# STARKVEN Technologies — Database Schema (`001_phase3_customer_portal.sql`)

Migration file: `supabase/migrations/001_phase3_customer_portal.sql`

## Tables

### 1. `public.profiles`
- `id` (`uuid`, PK, FK -> `auth.users.id` ON DELETE CASCADE)
- `email` (`text`, not null)
- `full_name` (`text`)
- `business_name` (`text`)
- `phone` (`text`)
- `website_url` (`text`)
- `role` (`text`, `'customer' | 'admin'`, default `'customer'`)
- `created_at`, `updated_at` (`timestamptz`)

### 2. `public.project_requests`
- `id` (`uuid`, PK, `gen_random_uuid()`)
- `customer_id` (`uuid`, FK -> `auth.users.id` ON DELETE CASCADE)
- `package_id` (`text`, nullable)
- `package_name` (`text`, nullable)
- `status` (`text`: `'draft' | 'submitted' | 'under_review' | 'quoted' | 'approved' | 'rejected'`)
- `setup_fee_inr` (`integer`, >= 0)
- `monthly_fee_inr` (`integer`, >= 0)
- `ad_budget_inr` (`integer`, >= 0)
- `ad_budget_note` (`text`)
- `requires_custom_quotation` (`boolean`)
- `business_name`, `phone`, `website_url`, `notes` (`text`)
- `created_at`, `updated_at` (`timestamptz`)

### 3. `public.project_request_items`
- `id` (`uuid`, PK)
- `request_id` (`uuid`, FK -> `public.project_requests.id` ON DELETE CASCADE)
- `customer_id` (`uuid`, FK -> `auth.users.id` ON DELETE CASCADE)
- `category` (`text`: `website | marketing | automation | analytics`)
- `item_key`, `item_label` (`text`)
- `pricing_status` (`text`: `'included' | 'requires_quotation'`)
- `setup_fee_inr`, `monthly_fee_inr` (`integer`, nullable)
- `created_at` (`timestamptz`)

### 4. `public.project_request_notes`
- `id` (`uuid`, PK)
- `request_id` (`uuid`, FK -> `public.project_requests.id` ON DELETE CASCADE)
- `author_id` (`uuid`, FK -> `auth.users.id` ON DELETE CASCADE)
- `author_role` (`text`: `'customer' | 'admin'`)
- `body` (`text`, non-empty check)
- `created_at` (`timestamptz`)

### 5. `public.customer_notifications`
- `id` (`uuid`, PK)
- `customer_id` (`uuid`, FK -> `auth.users.id` ON DELETE CASCADE)
- `title`, `body` (`text`)
- `read_at` (`timestamptz`, nullable)
- `created_at` (`timestamptz`)
