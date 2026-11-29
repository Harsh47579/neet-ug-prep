-- ==============================================================================
-- NEET UG PREPARATION PLATFORM - ADMIN PROCTORED TESTS SCHEMA & RLS MIGRATION
-- ==============================================================================

-- 1. Admin Tests Table
CREATE TABLE IF NOT EXISTS public.admin_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  scheduled_start_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  duration_minutes INT NOT NULL DEFAULT 180,
  question_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_tests_status ON public.admin_tests(status);
CREATE INDEX IF NOT EXISTS idx_admin_tests_start ON public.admin_tests(scheduled_start_at);

-- 2. Admin Test Assignments Table
CREATE TABLE IF NOT EXISTS public.admin_test_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.admin_tests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'in_progress', 'submitted', 'auto_submitted_violation'
  started_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  score INT,
  tab_switches INT NOT NULL DEFAULT 0,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  CONSTRAINT admin_test_assignments_test_user_unique UNIQUE (test_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_admin_assignments_user ON public.admin_test_assignments(user_id, status);
CREATE INDEX IF NOT EXISTS idx_admin_assignments_test ON public.admin_test_assignments(test_id);

-- Enable RLS
ALTER TABLE public.admin_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_test_assignments ENABLE ROW LEVEL SECURITY;

-- RLS: admin_tests
-- Authenticated users can SELECT any test where they have an assignment or if admin
DROP POLICY IF EXISTS "Students can view assigned admin tests" ON public.admin_tests;
DROP POLICY IF EXISTS "Anyone authenticated can view active admin tests" ON public.admin_tests;
CREATE POLICY "Students can view assigned admin tests"
  ON public.admin_tests FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT test_id FROM public.admin_test_assignments WHERE user_id = auth.uid()
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can manage admin tests" ON public.admin_tests;
CREATE POLICY "Admins can manage admin tests"
  ON public.admin_tests FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Service role full access to admin tests" ON public.admin_tests;
CREATE POLICY "Service role full access to admin tests"
  ON public.admin_tests FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- RLS: admin_test_assignments
DROP POLICY IF EXISTS "Users can view own test assignments" ON public.admin_test_assignments;
CREATE POLICY "Users can view own test assignments"
  ON public.admin_test_assignments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own test assignments" ON public.admin_test_assignments;
CREATE POLICY "Users can update own test assignments"
  ON public.admin_test_assignments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage test assignments" ON public.admin_test_assignments;
CREATE POLICY "Admins can manage test assignments"
  ON public.admin_test_assignments FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Service role full access to test assignments" ON public.admin_test_assignments;
CREATE POLICY "Service role full access to test assignments"
  ON public.admin_test_assignments FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
