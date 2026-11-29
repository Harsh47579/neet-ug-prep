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

export interface MockTestScore {
  id: string;
  user_id: string;
  test_name: string;
  test_date: string;
  physics_score: number; // max 180
  chemistry_score: number; // max 180
  botany_score: number; // max 180
  zoology_score: number; // max 180
  total_score: number; // max 720
  rank: number;
  proctoring_violations: number; // e.g. tab switches, multiple faces, noise
  proctoring_notes?: string;
}

export interface DailyProgress {
  id: string;
  user_id: string;
  date: string;
  questions_solved: number;
  correct_answers: number;
  accuracy: number; // percentage (0-100)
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
