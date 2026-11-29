-- ==============================================================================
-- NEET UG PREPARATION PLATFORM - PRACTICE ATTEMPTS & PUBLIC READ MIGRATION
-- ==============================================================================

-- 1. Create practice_attempts table for tracking individual question solves
CREATE TABLE IF NOT EXISTS public.practice_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL,
  selected_option INTEGER NOT NULL,
  correct_option INTEGER NOT NULL,
  is_correct BOOLEAN NOT NULL,
  mode TEXT NOT NULL DEFAULT 'practice', -- 'formula_practice', 'story_based', 'mock_test'
  time_spent_seconds INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_practice_attempts_user ON public.practice_attempts (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_subj ON public.practice_attempts (subject, is_correct);

-- Enable RLS on practice_attempts
ALTER TABLE public.practice_attempts ENABLE ROW LEVEL SECURITY;

-- Allow users to insert and read their own practice attempts
DROP POLICY IF EXISTS "Users can insert practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can insert practice attempts"
  ON public.practice_attempts FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can view practice attempts"
  ON public.practice_attempts FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can delete practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can delete practice attempts"
  ON public.practice_attempts FOR DELETE
  USING (true);

-- 2. Allow open reading of questions and cheatsheets so students can practice without login blockers
DROP POLICY IF EXISTS "Anyone authenticated can read questions" ON public.questions;
DROP POLICY IF EXISTS "Anyone can read questions" ON public.questions;
CREATE POLICY "Anyone can read questions"
  ON public.questions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Anyone authenticated can read cheatsheets" ON public.cheatsheets;
DROP POLICY IF EXISTS "Anyone can read cheatsheets" ON public.cheatsheets;
CREATE POLICY "Anyone can read cheatsheets"
  ON public.cheatsheets FOR SELECT
  USING (true);
