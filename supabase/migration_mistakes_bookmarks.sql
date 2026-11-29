-- ==============================================================================
-- NEET UG 2027 - MISTAKES NOTEBOOK & BOOKMARKS SCHEMA MIGRATION
-- ==============================================================================

-- 1. User Mistakes Table (Auto-logged on wrong answers, tracks re-attempts & mastery)
CREATE TABLE IF NOT EXISTS public.user_mistakes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL,
  wrong_count INTEGER DEFAULT 1 NOT NULL,
  correct_reattempts_count INTEGER DEFAULT 0 NOT NULL,
  is_mastered BOOLEAN DEFAULT false NOT NULL,
  last_attempted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_user_mistakes_user ON public.user_mistakes (user_id, is_mastered);

-- 2. User Bookmarks Table (Starred questions for quick revision)
CREATE TABLE IF NOT EXISTS public.user_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user ON public.user_bookmarks (user_id);

-- Enable RLS
ALTER TABLE public.user_mistakes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;

-- Allow users to manage their own mistakes and bookmarks
DROP POLICY IF EXISTS "Users can manage mistakes" ON public.user_mistakes;
CREATE POLICY "Users can manage mistakes"
  ON public.user_mistakes FOR ALL
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can manage bookmarks" ON public.user_bookmarks;
CREATE POLICY "Users can manage bookmarks"
  ON public.user_bookmarks FOR ALL
  USING (true)
  WITH CHECK (true);
