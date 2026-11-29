export type UserRole = 'admin' | 'student';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url?: string;
  target_year?: number;
  phone?: string;
  created_at: string;
  last_active_at?: string;
  total_active_minutes?: number;
}

export type Subject = 'Physics' | 'Chemistry' | 'Botany' | 'Zoology';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ModeType = 'formula_practice' | 'story_based' | 'mock_test';
export type SubmissionType = 'manual' | 'time_up' | 'proctoring_violation';

export interface Question {
  id: string;
  subject: Subject;
  chapter: string;
  difficulty: Difficulty;
  mode_type: ModeType;
  mock_set_number: number | null;
  is_pyq: boolean;
  pyq_year: string | null;
  question_text: string;
  options: string[];
  correct_option: number;
  detailed_solution: string;
  formula_or_trick: string | null;
}

export interface TestAttempt {
  id: string;
  user_id: string;
  mock_set_number: number;
  score: number;
  physics_score: number;
  chemistry_score: number;
  botany_score: number;
  zoology_score: number;
  accuracy: number;
  time_taken_seconds: number;
  violation_count: number;
  submission_type: SubmissionType;
  created_at: string;
}

export interface StudyTarget {
  id: string;
  user_id: string;
  text: string;
  category: 'Physics' | 'Chemistry' | 'Botany' | 'Zoology' | 'General';
  completed: boolean;
  target_date: string;
  created_at: string;
}

export type StudyPlanSubject = 'Physics' | 'Chemistry' | 'Botany' | 'Zoology' | 'General';

export interface StudyPlan {
  id: string;
  user_id: string;
  title: string;
  subject: StudyPlanSubject;
  target_time?: string | null;
  plan_date: string;
  is_completed: boolean;
  created_at?: string;
}

export interface Cheatsheet {
  id: string;
  subject: Subject;
  chapter: string;
  title: string;
  key_formulas: string[];
  mnemonics: string | null;
  ncert_highlights: string | null;
  created_at: string;
}
