-- ==============================================================================
-- NEET UG PREPARATION PLATFORM - SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- Strict 10-User Roster (1 Admin + 10 Students)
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

-- 2. Daily Study Targets / To-Dos Table
CREATE TABLE IF NOT EXISTS public.todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  category TEXT DEFAULT 'Physics' CHECK (category IN ('Physics', 'Chemistry', 'Botany', 'Zoology', 'General')),
  completed BOOLEAN DEFAULT false NOT NULL,
  target_date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Mock Test Scores Table (NEET UG Pattern: 720 Marks total)
CREATE TABLE IF NOT EXISTS public.mock_test_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  test_name TEXT NOT NULL,
  test_date DATE DEFAULT CURRENT_DATE NOT NULL,
  physics_score INTEGER NOT NULL CHECK (physics_score >= 0 AND physics_score <= 180),
  chemistry_score INTEGER NOT NULL CHECK (chemistry_score >= 0 AND chemistry_score <= 180),
  botany_score INTEGER NOT NULL CHECK (botany_score >= 0 AND botany_score <= 180),
  zoology_score INTEGER NOT NULL CHECK (zoology_score >= 0 AND zoology_score <= 180),
  total_score INTEGER NOT NULL CHECK (total_score >= 0 AND total_score <= 720),
  rank INTEGER DEFAULT 1,
  proctoring_violations INTEGER DEFAULT 0 NOT NULL,
  proctoring_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Daily Progress Table
CREATE TABLE IF NOT EXISTS public.daily_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  questions_solved INTEGER DEFAULT 0 NOT NULL,
  correct_answers INTEGER DEFAULT 0 NOT NULL,
  accuracy NUMERIC(5, 2) DEFAULT 0.00 NOT NULL,
  hours_studied NUMERIC(4, 2) DEFAULT 0.00 NOT NULL,
  physics_accuracy NUMERIC(5, 2) DEFAULT 0.00 NOT NULL,
  chemistry_accuracy NUMERIC(5, 2) DEFAULT 0.00 NOT NULL,
  botany_accuracy NUMERIC(5, 2) DEFAULT 0.00 NOT NULL,
  zoology_accuracy NUMERIC(5, 2) DEFAULT 0.00 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, date)
);

-- ==============================================================================
-- STRICT 10-STUDENT MAXIMUM ENFORCEMENT TRIGGER
-- Prevents any unauthorized student from registering beyond the 10 quota
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.check_max_ten_students()
RETURNS TRIGGER AS $$
DECLARE
  student_count INTEGER;
BEGIN
  IF NEW.role = 'student' THEN
    SELECT count(*) INTO student_count FROM public.profiles WHERE role = 'student';
    IF student_count >= 10 THEN
      RAISE EXCEPTION 'Cohort limit exceeded: Maximum 10 student profiles are permitted. Self-registration is disabled.';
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
ALTER TABLE public.mock_test_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_progress ENABLE ROW LEVEL SECURITY;

-- Helper to check if caller is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles Policies
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin() OR auth.uid() = id);

CREATE POLICY "Admins can manage profiles"
  ON public.profiles FOR ALL
  USING (public.is_admin());

-- To-Dos Policies: Students can manage own targets, Admins can inspect all
CREATE POLICY "Users can manage own todos"
  ON public.todos FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Mock Test Scores: Admins see all for leaderboard, students see their own
CREATE POLICY "View mock test scores"
  ON public.mock_test_scores FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admins can insert or modify mock scores"
  ON public.mock_test_scores FOR ALL
  USING (public.is_admin());

-- Daily Progress: Admins see all, students see their own
CREATE POLICY "View daily progress"
  ON public.daily_progress FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Manage daily progress"
  ON public.daily_progress FOR ALL
  USING (auth.uid() = user_id OR public.is_admin());
