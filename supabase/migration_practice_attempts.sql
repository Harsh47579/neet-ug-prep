-- ==============================================================================
-- NEET UG PREPARATION PLATFORM - PRACTICE ATTEMPTS SCHEMA & RLS MIGRATION
-- ==============================================================================

-- 1. Create or update practice_attempts table
CREATE TABLE IF NOT EXISTS public.practice_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  selected_option TEXT NOT NULL,
  correct_option INTEGER,
  is_correct BOOLEAN NOT NULL,
  subject TEXT,
  chapter TEXT,
  mode TEXT NOT NULL DEFAULT 'practice',
  time_spent_seconds INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT practice_attempts_user_question_unique UNIQUE (user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_practice_attempts_user ON public.practice_attempts (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_question ON public.practice_attempts (question_id);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_sub_chap ON public.practice_attempts (user_id, subject, chapter);

-- Enable RLS
ALTER TABLE public.practice_attempts ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to manage their own attempts
DROP POLICY IF EXISTS "Users can view practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can view practice attempts"
  ON public.practice_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can insert practice attempts"
  ON public.practice_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can update practice attempts"
  ON public.practice_attempts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete practice attempts" ON public.practice_attempts;
CREATE POLICY "Users can delete practice attempts"
  ON public.practice_attempts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Service role full access
DROP POLICY IF EXISTS "Service role full access to practice_attempts" ON public.practice_attempts;
CREATE POLICY "Service role full access to practice_attempts"
  ON public.practice_attempts FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
