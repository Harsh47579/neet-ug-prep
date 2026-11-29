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
  mock_set_number: number | null; // 1 to 10, nullable
  is_pyq: boolean;
  pyq_year: string | null; // e.g. 'NEET 2022'
  question_text: string;
  options: string[]; // 4 items
  correct_option: number; // 0-3 index
  detailed_solution: string;
  formula_or_trick: string | null;
}

export interface TestAttempt {
  id: string;
  user_id: string;
  mock_set_number: number;
  score: number; // max 720
  physics_score: number; // max 180
  chemistry_score: number; // max 180
  botany_score: number; // max 180
  zoology_score: number; // max 180
  accuracy: number;
  time_taken_seconds: number;
  violation_count: number;
  submission_type: SubmissionType;
  created_at: string;
}

export interface MockTestScore {
  id: string;
  user_id: string;
  test_name: string;
  test_date: string;
  physics_score: number;
  chemistry_score: number;
  botany_score: number;
  zoology_score: number;
  total_score: number;
  rank: number;
  proctoring_violations: number;
  proctoring_notes?: string;
}

export interface DailyProgress {
  id: string;
  user_id: string;
  date: string;
  questions_solved: number;
  correct_answers: number;
  accuracy: number;
  hours_studied: number;
  physics_accuracy: number;
  chemistry_accuracy: number;
  botany_accuracy: number;
  zoology_accuracy: number;
}

export interface StudyTarget {
  id: string;
  user_id: string;
  text: string;
  subject: 'Physics' | 'Chemistry' | 'Botany' | 'Zoology' | 'General';
  completed: boolean;
  target_date: string;
  created_at: string;
}

export interface StudentAnalytics {
  profile: Profile;
  latestScore: number;
  avgScore: number;
  highestScore: number;
  totalQuestionsSolved: number;
  overallAccuracy: number;
  physicsAccuracy: number;
  chemistryAccuracy: number;
  botanyAccuracy: number;
  zoologyAccuracy: number;
  totalViolations: number;
  testCount: number;
  rank: number;
  recentMockScores: MockTestScore[];
  progressHistory: DailyProgress[];
  activeTargetsCount: number;
  completedTargetsCount: number;
}
