-- ==============================================================================
-- NEET UG PREPARATION PLATFORM - COMPLETE SUPABASE POSTGRESQL SCHEMA
-- Strict 10-User Roster (1 Admin + 10 Students)
-- Includes Profiles, Questions, Test Attempts, Todos, and Cheatsheets
-- ==============================================================================

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'student')),
  target_year INTEGER DEFAULT 2027,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Daily Study Targets / To-Dos Table (Direct Real User CRUD)
CREATE TABLE IF NOT EXISTS public.todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  category TEXT DEFAULT 'Physics' CHECK (category IN ('Physics', 'Chemistry', 'Botany', 'Zoology', 'General')),
  completed BOOLEAN DEFAULT false NOT NULL,
  target_date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Core Question Bank Table (Filtered & Paginated queries)
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL CHECK (subject IN ('Physics', 'Chemistry', 'Botany', 'Zoology')),
  chapter TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  mode_type TEXT NOT NULL CHECK (mode_type IN ('formula_practice', 'story_based', 'mock_test')),
  mock_set_number INTEGER CHECK (mock_set_number >= 1 AND mock_set_number <= 10),
  is_pyq BOOLEAN DEFAULT false NOT NULL,
  pyq_year TEXT,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_option INTEGER NOT NULL CHECK (correct_option >= 0 AND correct_option <= 3),
  detailed_solution TEXT NOT NULL,
  formula_or_trick TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_questions_mode_subject_chap ON public.questions (mode_type, subject, chapter);
CREATE INDEX IF NOT EXISTS idx_questions_mock_set ON public.questions (mock_set_number, subject);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON public.questions (difficulty);

-- 4. Test Attempts Table (Real Mock & Practice Test Results)
CREATE TABLE IF NOT EXISTS public.test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mock_set_number INTEGER NOT NULL CHECK (mock_set_number >= 1 AND mock_set_number <= 10),
  score INTEGER NOT NULL,
  physics_score INTEGER NOT NULL,
  chemistry_score INTEGER NOT NULL,
  botany_score INTEGER NOT NULL,
  zoology_score INTEGER NOT NULL,
  accuracy NUMERIC(5, 2) NOT NULL,
  time_taken_seconds INTEGER NOT NULL,
  violation_count INTEGER DEFAULT 0 NOT NULL,
  submission_type TEXT NOT NULL CHECK (submission_type IN ('manual', 'time_up', 'proctoring_violation')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_test_attempts_user ON public.test_attempts (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_test_attempts_mock ON public.test_attempts (mock_set_number, score DESC);

-- 5. Cheatsheets Table (Formulas, Mnemonics & NCERT Highlights)
CREATE TABLE IF NOT EXISTS public.cheatsheets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL CHECK (subject IN ('Physics', 'Chemistry', 'Botany', 'Zoology')),
  chapter TEXT NOT NULL,
  title TEXT NOT NULL,
  key_formulas JSONB NOT NULL, -- Array of LaTeX formula strings
  mnemonics TEXT,
  ncert_highlights TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cheatsheets_subject ON public.cheatsheets (subject, chapter);

-- ==============================================================================
-- STRICT 10-STUDENT MAXIMUM ENFORCEMENT TRIGGER
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.check_max_ten_students()
RETURNS TRIGGER AS $$
DECLARE
  student_count INTEGER;
BEGIN
  IF NEW.role = 'student' THEN
    SELECT count(*) INTO student_count FROM public.profiles WHERE role = 'student';
    IF student_count >= 10 THEN
      RAISE EXCEPTION 'Cohort limit exceeded: Maximum 10 student profiles are permitted. Public self-signup is disabled.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS enforce_student_limit ON public.profiles;
CREATE TRIGGER enforce_student_limit
BEFORE INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.check_max_ten_students();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cheatsheets ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Admins can view all, Students can view their own
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin() OR auth.uid() = id);

-- Todos: Students manage their own, Admin can inspect
CREATE POLICY "Users can manage own todos"
  ON public.todos FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Questions: Readable by authenticated users, manageable by Admin
CREATE POLICY "Anyone authenticated can read questions"
  ON public.questions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage questions"
  ON public.questions FOR ALL
  USING (public.is_admin());

-- Test Attempts: Students insert & read their own, Admins inspect all
CREATE POLICY "Users can insert their test attempts"
  ON public.test_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can view test attempts"
  ON public.test_attempts FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

-- Cheatsheets: Read-only for authenticated students, manageable by Admin
CREATE POLICY "Anyone authenticated can read cheatsheets"
  ON public.cheatsheets FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage cheatsheets"
  ON public.cheatsheets FOR ALL
  USING (public.is_admin());
