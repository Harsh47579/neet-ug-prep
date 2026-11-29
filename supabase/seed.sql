-- ==============================================================================
-- NEET UG 10-STUDENT + 1 ADMIN SEED SCRIPT
-- Run in Supabase SQL Editor to seed the 10 students and 1 admin profile
-- ==============================================================================

-- Tip: In Supabase Dashboard -> Authentication -> Users, create these users with email & password,
-- then their IDs will map to public.profiles. Or if using mock mode, this is pre-configured.

-- 1 Admin + 10 Pre-Created Students:
-- 1. admin@neet.prep -> Dr. Rajesh Khanna (Admin)
-- 2. aarav.sharma@neet.prep -> Aarav Sharma (Rank 1)
-- 3. diya.patel@neet.prep -> Diya Patel (Rank 2)
-- 4. rohan.verma@neet.prep -> Rohan Verma (Rank 3)
-- 5. ananya.iyer@neet.prep -> Ananya Iyer (Rank 4)
-- 6. kabir.singh@neet.prep -> Kabir Singh (Rank 5)
-- 7. priya.nair@neet.prep -> Priya Nair (Rank 6)
-- 8. aditya.joshi@neet.prep -> Aditya Joshi (Rank 7)
-- 9. meera.sen@neet.prep -> Meera Sen (Rank 8)
-- 10. vikram.malhotra@neet.prep -> Vikram Malhotra (Rank 9)
-- 11. sneha.kulkarni@neet.prep -> Sneha Kulkarni (Rank 10)

-- Example insertion for Supabase Auth users trigger:
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, target_year)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    CASE WHEN NEW.email LIKE '%admin%' THEN 'admin' ELSE 'student' END,
    2027
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
