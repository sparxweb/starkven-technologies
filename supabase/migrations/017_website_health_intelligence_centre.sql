-- 017_website_health_intelligence_centre.sql
-- Permanent Website Health & Intelligence Centre tables, indexes, and strict admin-only RLS.
-- Safe forward migration. Never alters or deletes customer, quotation, payment, or project data.

CREATE TABLE IF NOT EXISTS public.health_check_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id uuid NOT NULL,
  check_id text NOT NULL,
  category text NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  execution_method text NOT NULL,
  expected_result text NOT NULL,
  actual_result text NOT NULL,
  status text NOT NULL CHECK (status IN ('HEALTHY', 'WARNING', 'DEGRADED', 'CRITICAL', 'UNKNOWN', 'NOT_CONFIGURED')),
  severity text NOT NULL CHECK (severity IN ('INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  duration_ms integer NOT NULL DEFAULT 0,
  evidence_ref text,
  error_redacted text,
  remediation text,
  check_version text NOT NULL DEFAULT '1.0.0',
  executed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  executed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_health_exec_run ON public.health_check_executions (run_id, executed_at DESC);
CREATE INDEX IF NOT EXISTS idx_health_exec_check ON public.health_check_executions (check_id, executed_at DESC);
CREATE INDEX IF NOT EXISTS idx_health_exec_status ON public.health_check_executions (status, executed_at DESC);

CREATE TABLE IF NOT EXISTS public.health_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dedupe_key text NOT NULL UNIQUE,
  check_id text NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'acknowledged', 'investigating', 'resolved', 'suppressed')),
  suppression_reason text,
  assigned_admin uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  resolution_notes text,
  occurrence_count integer NOT NULL DEFAULT 1,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_health_incidents_status ON public.health_incidents (status, last_seen_at DESC);

CREATE TABLE IF NOT EXISTS public.health_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_code text NOT NULL UNIQUE,
  report_type text NOT NULL,
  format text NOT NULL CHECK (format IN ('pdf', 'csv', 'json', 'html')),
  environment text NOT NULL DEFAULT 'production',
  checks_executed integer NOT NULL DEFAULT 0,
  checks_passed integer NOT NULL DEFAULT 0,
  checks_failed integer NOT NULL DEFAULT 0,
  warnings_count integer NOT NULL DEFAULT 0,
  not_tested_count integer NOT NULL DEFAULT 0,
  overall_score integer NOT NULL DEFAULT 0,
  readiness_status text NOT NULL,
  summary_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  generated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_health_reports_created ON public.health_reports (created_at DESC);

REVOKE ALL ON TABLE public.health_check_executions FROM public, anon, authenticated;
REVOKE ALL ON TABLE public.health_incidents FROM public, anon, authenticated;
REVOKE ALL ON TABLE public.health_reports FROM public, anon, authenticated;

GRANT SELECT, INSERT ON TABLE public.health_check_executions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.health_incidents TO authenticated;
GRANT SELECT, INSERT ON TABLE public.health_reports TO authenticated;

ALTER TABLE public.health_check_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage health executions" ON public.health_check_executions;
CREATE POLICY "Admins manage health executions"
  ON public.health_check_executions FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage health incidents" ON public.health_incidents;
CREATE POLICY "Admins manage health incidents"
  ON public.health_incidents FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage health reports" ON public.health_reports;
CREATE POLICY "Admins manage health reports"
  ON public.health_reports FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());
