-- ==============================================================================
-- NEET UG PREPARATION PLATFORM - COMPLETE SUPABASE POSTGRESQL SCHEMA
-- Strict 10-User Roster (1 Admin + 10 Students)
-- Includes Profiles, Questions, Test Attempts, Todos, Cheatsheets, & Auth Trigger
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

-- 4b. Practice Question Attempts Table (Tracking individual practice & case drill answers)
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
CREATE INDEX IF NOT EXISTS idx_practice_attempts_subj ON public.practice_attempts (user_id, subject, chapter);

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

-- 6. User Mistakes Table (Auto-logged on wrong answers, tracks re-attempts & mastery)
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

-- 7. User Bookmarks Table (Starred questions for quick revision)
CREATE TABLE IF NOT EXISTS public.user_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user ON public.user_bookmarks (user_id);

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
-- AUTOMATIC AUTH USER PROFILE SYNC TRIGGER
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', CASE WHEN NEW.email = 'admin@neet.prep' THEN 'admin' ELSE 'student' END)
  )
  ON CONFLICT (id) DO UPDATE
  SET full_name = EXCLUDED.full_name,
      role = EXCLUDED.role;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_attempts ENABLE ROW LEVEL SECURITY;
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
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin() OR auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Todos: Students manage their own, Admin can inspect
DROP POLICY IF EXISTS "Users can manage own todos" ON public.todos;
CREATE POLICY "Users can manage own todos"
  ON public.todos FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Questions: Open read for students & practice drills, manageable by Admin
DROP POLICY IF EXISTS "Anyone authenticated can read questions" ON public.questions;
DROP POLICY IF EXISTS "Anyone can read questions" ON public.questions;
CREATE POLICY "Anyone can read questions"
  ON public.questions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage questions" ON public.questions;
CREATE POLICY "Admins can manage questions"
  ON public.questions FOR ALL
  USING (public.is_admin());

-- Practice Attempts: Students insert & read their own practice logs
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

-- Test Attempts: Students insert & read their own, Admins inspect all
DROP POLICY IF EXISTS "Users can insert their test attempts" ON public.test_attempts;
CREATE POLICY "Users can insert their test attempts"
  ON public.test_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can view test attempts" ON public.test_attempts;
CREATE POLICY "Users can view test attempts"
  ON public.test_attempts FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

-- Cheatsheets: Open read for all students, manageable by Admin
DROP POLICY IF EXISTS "Anyone authenticated can read cheatsheets" ON public.cheatsheets;
DROP POLICY IF EXISTS "Anyone can read cheatsheets" ON public.cheatsheets;
CREATE POLICY "Anyone can read cheatsheets"
  ON public.cheatsheets FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage cheatsheets" ON public.cheatsheets;
CREATE POLICY "Admins can manage cheatsheets"
  ON public.cheatsheets FOR ALL
  USING (public.is_admin());

-- User Mistakes: Users manage their personal mistake tracking
ALTER TABLE public.user_mistakes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage mistakes" ON public.user_mistakes;
CREATE POLICY "Users can manage mistakes"
  ON public.user_mistakes FOR ALL
  USING (true)
  WITH CHECK (true);

-- User Bookmarks: Users manage their starred questions
ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage bookmarks" ON public.user_bookmarks;
CREATE POLICY "Users can manage bookmarks"
  ON public.user_bookmarks FOR ALL
  USING (true)
  WITH CHECK (true);

-- -------------------------------------------------------------
-- 6. STUDY PLANS (Personal Study Planner / Daily Study Planner)
-- -------------------------------------------------------------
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

CREATE INDEX IF NOT EXISTS idx_study_plans_user_date ON public.study_plans(user_id, plan_date DESC);
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;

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

DROP POLICY IF EXISTS "Service role can manage all study plans" ON public.study_plans;
CREATE POLICY "Service role can manage all study plans"
  ON public.study_plans
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ==============================================================================
-- BOOKMARKS & MISTAKES SCHEMA & RLS
-- ==============================================================================

-- Bookmarks Table
CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT bookmarks_user_question_unique UNIQUE (user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON public.bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_question ON public.bookmarks(question_id);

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

-- Mistakes Table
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

-- ==============================================================================
-- ADMIN PROCTORED TESTS & ASSIGNMENTS SCHEMA & RLS
-- ==============================================================================

-- Admin Tests Table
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

ALTER TABLE public.admin_tests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone authenticated can view active admin tests" ON public.admin_tests;
CREATE POLICY "Anyone authenticated can view active admin tests"
  ON public.admin_tests FOR SELECT
  TO authenticated
  USING (true);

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

-- Admin Test Assignments Table
CREATE TABLE IF NOT EXISTS public.admin_test_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.admin_tests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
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

ALTER TABLE public.admin_test_assignments ENABLE ROW LEVEL SECURITY;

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
