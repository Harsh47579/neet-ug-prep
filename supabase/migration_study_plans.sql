-- Migration: Study Plans Table with RLS for Personal Daily Study Planner
CREATE TABLE IF NOT EXISTS public.study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT 'General' CHECK (subject IN ('Physics', 'Chemistry', 'Botany', 'Zoology', 'General')),
  target_time TEXT,
  plan_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for high-performance per-user queries
CREATE INDEX IF NOT EXISTS idx_study_plans_user_date ON public.study_plans(user_id, plan_date DESC);

-- Enable Row Level Security
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users can view their own study plans" ON public.study_plans;
CREATE POLICY "Users can view their own study plans"
  ON public.study_plans
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own study plans" ON public.study_plans;
CREATE POLICY "Users can create their own study plans"
  ON public.study_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own study plans" ON public.study_plans;
CREATE POLICY "Users can update their own study plans"
  ON public.study_plans
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own study plans" ON public.study_plans;
CREATE POLICY "Users can delete their own study plans"
  ON public.study_plans
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Service role bypass policy for admin/API operations
DROP POLICY IF EXISTS "Service role can manage all study plans" ON public.study_plans;
CREATE POLICY "Service role can manage all study plans"
  ON public.study_plans
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
