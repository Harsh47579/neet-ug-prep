-- ==============================================================================
-- NEET UG PREPARATION PLATFORM - BOOKMARKS & MISTAKES SCHEMA & RLS MIGRATION
-- ==============================================================================

-- 1. Bookmarks Table
CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT bookmarks_user_question_unique UNIQUE (user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON public.bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_question ON public.bookmarks(question_id);

-- Enable RLS on bookmarks
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own bookmarks" ON public.bookmarks;
CREATE POLICY "Users can manage own bookmarks"
  ON public.bookmarks
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role full access to bookmarks" ON public.bookmarks;
CREATE POLICY "Service role full access to bookmarks"
  ON public.bookmarks
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 2. Mistakes Table
CREATE TABLE IF NOT EXISTS public.mistakes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL,
  selected_option TEXT,
  source TEXT NOT NULL DEFAULT 'practice',
  wrong_count INT NOT NULL DEFAULT 1,
  is_resolved BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT mistakes_user_question_unique UNIQUE (user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_mistakes_user ON public.mistakes(user_id);
CREATE INDEX IF NOT EXISTS idx_mistakes_resolved ON public.mistakes(user_id, is_resolved);

-- Enable RLS on mistakes
ALTER TABLE public.mistakes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own mistakes" ON public.mistakes;
CREATE POLICY "Users can manage own mistakes"
  ON public.mistakes
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role full access to mistakes" ON public.mistakes;
CREATE POLICY "Service role full access to mistakes"
  ON public.mistakes
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
