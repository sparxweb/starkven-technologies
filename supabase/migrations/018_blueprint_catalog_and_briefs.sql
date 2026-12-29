-- 018_blueprint_catalog_and_briefs.sql
-- Additive multinational agency blueprint schema:
--   service_packages, package_prices (regional overrides), service_addons,
--   project_briefs (multi-step public/portal briefs + lead pipeline), project_brief_files (private PDF/DOCX metadata).
-- Zero destructive DROP TABLE / TRUNCATE statements. DO NOT auto-execute against production without approval.

CREATE TABLE IF NOT EXISTS public.service_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  code text NOT NULL,
  name text NOT NULL,
  summary text NOT NULL DEFAULT '',
  suitable_for text NOT NULL DEFAULT '',
  setup_fee_inr integer NOT NULL CHECK (setup_fee_inr >= 0),
  monthly_fee_inr integer NOT NULL CHECK (monthly_fee_inr >= 0),
  features_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  not_included_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommended boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.package_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES public.service_packages(id) ON DELETE CASCADE,
  country_code text NOT NULL,
  currency_code text NOT NULL,
  setup_fee_minor integer NOT NULL CHECK (setup_fee_minor >= 0),
  monthly_fee_minor integer NOT NULL CHECK (monthly_fee_minor >= 0),
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (package_id, country_code, currency_code)
);

CREATE TABLE IF NOT EXISTS public.service_addons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  addon_key text NOT NULL UNIQUE,
  category text NOT NULL CHECK (category IN ('content', 'website', 'advertising', 'automation', 'seo')),
  label text NOT NULL,
  description text NOT NULL DEFAULT '',
  billing_type text NOT NULL CHECK (billing_type IN ('per_item', 'one_time', 'monthly', 'custom_quote')),
  unit_label text NOT NULL DEFAULT 'item',
  unit_price_inr integer NOT NULL DEFAULT 0 CHECK (unit_price_inr >= 0),
  allow_quantity boolean NOT NULL DEFAULT true,
  max_quantity integer NOT NULL DEFAULT 10 CHECK (max_quantity >= 1),
  pricing_status text NOT NULL DEFAULT 'priced' CHECK (pricing_status IN ('priced', 'requires_quotation')),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_briefs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brief_ref text NOT NULL UNIQUE,
  customer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  company_name text NOT NULL DEFAULT '',
  country_code text NOT NULL DEFAULT 'IN',
  preferred_language text NOT NULL DEFAULT 'en',
  display_currency text NOT NULL DEFAULT 'INR',
  target_market text NOT NULL DEFAULT '',
  business_category text NOT NULL DEFAULT '',
  package_slug text NOT NULL,
  addons_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  server_setup_total_inr integer NOT NULL DEFAULT 0 CHECK (server_setup_total_inr >= 0),
  server_monthly_total_inr integer NOT NULL DEFAULT 0 CHECK (server_monthly_total_inr >= 0),
  budget_range text NOT NULL DEFAULT '',
  timeline text NOT NULL DEFAULT '',
  project_description text NOT NULL,
  additional_requirements text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'proposal_sent', 'won', 'lost')),
  dedupe_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.project_brief_admin_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brief_id uuid NOT NULL REFERENCES public.project_briefs(id) ON DELETE CASCADE,
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  note text NOT NULL CHECK (char_length(note) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_brief_admin_notes_brief ON public.project_brief_admin_notes (brief_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_project_briefs_status ON public.project_briefs (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_briefs_dedupe ON public.project_briefs (dedupe_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_briefs_customer ON public.project_briefs (customer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.project_brief_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brief_id uuid NOT NULL REFERENCES public.project_briefs(id) ON DELETE CASCADE,
  storage_bucket text NOT NULL DEFAULT 'project-briefs',
  storage_path text NOT NULL,
  original_filename text NOT NULL,
  mime_type text NOT NULL CHECK (mime_type IN ('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')),
  file_size_bytes integer NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_brief_files_brief ON public.project_brief_files (brief_id);

-- Seed real existing STARKVEN packages & add-ons safely (idempotent)
INSERT INTO public.service_packages (slug, code, name, summary, suitable_for, setup_fee_inr, monthly_fee_inr, recommended, sort_order)
VALUES
  ('launch', 'PKG—01', 'STARKVEN Launch', '3-page business website with deployment, WhatsApp/contact capture, and monthly content across Instagram, YouTube Shorts, and X.', 'Small businesses, local brands, coaches & new founders in India.', 2999, 6999, false, 1),
  ('growth', 'PKG—02', 'STARKVEN Growth', '5-page maintained business website, 12 IG posts + 5 Reels/Shorts + 12 X posts monthly, plus 1 active Instagram ad campaign and monthly report.', 'Growing businesses needing a 5-page website, maintenance & Instagram ad management.', 4999, 9999, true, 2),
  ('gold', 'PKG—03', 'STARKVEN Gold', '8-page maintained website, 12 IG posts + 5 Reels/Shorts + 12 X posts monthly, up to 2 active Instagram ad campaigns, monthly report, and priority support.', 'Established businesses wanting an 8-page website, 2 ad campaigns & priority support.', 7999, 14999, false, 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.service_addons (addon_key, category, label, description, billing_type, unit_label, unit_price_inr, allow_quantity, max_quantity, pricing_status, sort_order)
VALUES
  ('addon-instagram-post', 'content', 'Additional Instagram Post', 'Extra feed post creation and publishing beyond the 12 included monthly posts.', 'per_item', 'post', 250, true, 50, 'priced', 1),
  ('addon-instagram-reel', 'content', 'Additional Instagram Reel Editing', 'Extra Reel editing from client-supplied footage beyond the 5 included monthly Reels.', 'per_item', 'reel', 800, true, 30, 'priced', 2),
  ('addon-youtube-shorts', 'content', 'Additional YouTube Shorts Editing', 'Extra YouTube Shorts editing for separately requested videos only.', 'per_item', 'Short', 500, true, 30, 'priced', 3),
  ('addon-x-post', 'content', 'Additional X (Twitter) Post', 'Extra X post creation and publishing beyond the 12 included monthly posts.', 'per_item', 'post', 150, true, 50, 'priced', 4),
  ('addon-website-page', 'website', 'Additional Website Page', 'One-time extra page beyond your selected package limit (3, 5, or 8 pages).', 'one_time', 'page', 1000, true, 25, 'priced', 5),
  ('addon-instagram-ad-campaign', 'advertising', 'Additional Instagram Ad Campaign Management', 'Monthly management of an extra Instagram ad campaign (ad spend paid separately to Meta).', 'monthly', 'campaign', 1500, true, 10, 'priced', 6),
  ('addon-custom-web-functionality', 'website', 'Custom Website Feature', 'Custom booking flows, calculators, or specialized frontend features scoped separately.', 'custom_quote', 'feature', 0, false, 1, 'requires_quotation', 7)
ON CONFLICT (addon_key) DO NOTHING;

-- Row-Level Security
REVOKE ALL ON TABLE public.service_packages FROM public, anon, authenticated;
REVOKE ALL ON TABLE public.package_prices FROM public, anon, authenticated;
REVOKE ALL ON TABLE public.service_addons FROM public, anon, authenticated;
REVOKE ALL ON TABLE public.project_briefs FROM public, anon, authenticated;
REVOKE ALL ON TABLE public.project_brief_admin_notes FROM public, anon, authenticated;
REVOKE ALL ON TABLE public.project_brief_files FROM public, anon, authenticated;

GRANT SELECT ON TABLE public.service_packages TO anon, authenticated;
GRANT SELECT ON TABLE public.package_prices TO anon, authenticated;
GRANT SELECT ON TABLE public.service_addons TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.service_packages TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.package_prices TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.service_addons TO authenticated;

GRANT SELECT, UPDATE ON TABLE public.project_briefs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.project_brief_admin_notes TO authenticated;
GRANT SELECT ON TABLE public.project_brief_files TO authenticated;

ALTER TABLE public.service_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_brief_admin_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_brief_files ENABLE ROW LEVEL SECURITY;

-- Public catalogue read policies (active rows only)
DROP POLICY IF EXISTS "Public read active packages" ON public.service_packages;
CREATE POLICY "Public read active packages"
  ON public.service_packages FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage packages" ON public.service_packages;
CREATE POLICY "Admins manage packages"
  ON public.service_packages FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read active package prices" ON public.package_prices;
CREATE POLICY "Public read active package prices"
  ON public.package_prices FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage package prices" ON public.package_prices;
CREATE POLICY "Admins manage package prices"
  ON public.package_prices FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read active addons" ON public.service_addons;
CREATE POLICY "Public read active addons"
  ON public.service_addons FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage addons" ON public.service_addons;
CREATE POLICY "Admins manage addons"
  ON public.service_addons FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Strict customer-owned / admin brief policies
DROP POLICY IF EXISTS "Customers read own briefs" ON public.project_briefs;
CREATE POLICY "Customers read own briefs"
  ON public.project_briefs FOR SELECT TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage briefs" ON public.project_briefs;
CREATE POLICY "Admins manage briefs"
  ON public.project_briefs FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage brief admin notes" ON public.project_brief_admin_notes;
CREATE POLICY "Admins manage brief admin notes"
  ON public.project_brief_admin_notes FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Customers read own brief files" ON public.project_brief_files;
CREATE POLICY "Customers read own brief files"
  ON public.project_brief_files FOR SELECT TO authenticated
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.project_briefs b
      WHERE b.id = project_brief_files.brief_id AND b.customer_id = auth.uid()
    )
  );
