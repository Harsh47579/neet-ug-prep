import { Profile, MockTestScore, DailyProgress, StudyTarget, StudentAnalytics } from '@/types/database';

export const ADMIN_PROFILE: Profile = {
  id: 'usr-admin-01',
  full_name: 'Dr. Rajesh Khanna (Academics Head)',
  email: 'admin@neet.prep',
  role: 'admin',
  created_at: '2026-01-01T00:00:00Z',
};

export const INITIAL_STUDENTS: Profile[] = [
  {
    id: 'usr-std-01',
    full_name: 'Aarav Sharma',
    email: 'aarav.sharma@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-05T00:00:00Z',
  },
  {
    id: 'usr-std-02',
    full_name: 'Diya Patel',
    email: 'diya.patel@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-05T00:00:00Z',
  },
  {
    id: 'usr-std-03',
    full_name: 'Rohan Verma',
    email: 'rohan.verma@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-06T00:00:00Z',
  },
  {
    id: 'usr-std-04',
    full_name: 'Ananya Iyer',
    email: 'ananya.iyer@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-06T00:00:00Z',
  },
  {
    id: 'usr-std-05',
    full_name: 'Kabir Singh',
    email: 'kabir.singh@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-07T00:00:00Z',
  },
  {
    id: 'usr-std-06',
    full_name: 'Priya Nair',
    email: 'priya.nair@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-07T00:00:00Z',
  },
  {
    id: 'usr-std-07',
    full_name: 'Aditya Joshi',
    email: 'aditya.joshi@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-08T00:00:00Z',
  },
  {
    id: 'usr-std-08',
    full_name: 'Meera Sen',
    email: 'meera.sen@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-08T00:00:00Z',
  },
  {
    id: 'usr-std-09',
    full_name: 'Vikram Malhotra',
    email: 'vikram.malhotra@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-09T00:00:00Z',
  },
  {
    id: 'usr-std-10',
    full_name: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@neet.prep',
    role: 'student',
    target_year: 2027,
    created_at: '2026-01-09T00:00:00Z',
  },
];

export const INITIAL_MOCK_TESTS: Record<string, MockTestScore[]> = {
  'usr-std-01': [ // Aarav
    { id: 'mt-01-1', user_id: 'usr-std-01', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 165, chemistry_score: 170, botany_score: 175, zoology_score: 172, total_score: 682, rank: 1, proctoring_violations: 0 },
    { id: 'mt-01-2', user_id: 'usr-std-01', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 168, chemistry_score: 175, botany_score: 178, zoology_score: 174, total_score: 695, rank: 1, proctoring_violations: 0 },
    { id: 'mt-01-3', user_id: 'usr-std-01', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 170, chemistry_score: 176, botany_score: 176, zoology_score: 178, total_score: 700, rank: 1, proctoring_violations: 1, proctoring_notes: '1 tab switch detected (brief calculator lookup)' },
  ],
  'usr-std-02': [ // Diya
    { id: 'mt-02-1', user_id: 'usr-std-02', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 160, chemistry_score: 168, botany_score: 175, zoology_score: 175, total_score: 678, rank: 2, proctoring_violations: 0 },
    { id: 'mt-02-2', user_id: 'usr-std-02', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 162, chemistry_score: 170, botany_score: 177, zoology_score: 176, total_score: 685, rank: 2, proctoring_violations: 0 },
    { id: 'mt-02-3', user_id: 'usr-std-02', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 166, chemistry_score: 172, botany_score: 178, zoology_score: 176, total_score: 692, rank: 2, proctoring_violations: 0 },
  ],
  'usr-std-03': [ // Rohan
    { id: 'mt-03-1', user_id: 'usr-std-03', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 155, chemistry_score: 160, botany_score: 170, zoology_score: 168, total_score: 653, rank: 3, proctoring_violations: 2, proctoring_notes: 'Window unfocused twice' },
    { id: 'mt-03-2', user_id: 'usr-std-03', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 160, chemistry_score: 165, botany_score: 172, zoology_score: 170, total_score: 667, rank: 3, proctoring_violations: 0 },
    { id: 'mt-03-3', user_id: 'usr-std-03', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 164, chemistry_score: 168, botany_score: 174, zoology_score: 172, total_score: 678, rank: 3, proctoring_violations: 1, proctoring_notes: 'Multiple faces momentarily flagged' },
  ],
  'usr-std-04': [ // Ananya
    { id: 'mt-04-1', user_id: 'usr-std-04', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 150, chemistry_score: 162, botany_score: 172, zoology_score: 165, total_score: 649, rank: 5, proctoring_violations: 0 },
    { id: 'mt-04-2', user_id: 'usr-std-04', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 155, chemistry_score: 165, botany_score: 175, zoology_score: 169, total_score: 664, rank: 4, proctoring_violations: 0 },
    { id: 'mt-04-3', user_id: 'usr-std-04', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 158, chemistry_score: 168, botany_score: 176, zoology_score: 170, total_score: 672, rank: 4, proctoring_violations: 0 },
  ],
  'usr-std-05': [ // Kabir
    { id: 'mt-05-1', user_id: 'usr-std-05', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 148, chemistry_score: 158, botany_score: 165, zoology_score: 160, total_score: 631, rank: 7, proctoring_violations: 4, proctoring_notes: 'Frequent alt-tabbing flagged' },
    { id: 'mt-05-2', user_id: 'usr-std-05', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 152, chemistry_score: 162, botany_score: 168, zoology_score: 165, total_score: 647, rank: 6, proctoring_violations: 1 },
    { id: 'mt-05-3', user_id: 'usr-std-05', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 156, chemistry_score: 165, botany_score: 170, zoology_score: 168, total_score: 659, rank: 5, proctoring_violations: 2, proctoring_notes: 'Audio noise above threshold' },
  ],
  'usr-std-06': [ // Priya
    { id: 'mt-06-1', user_id: 'usr-std-06', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 145, chemistry_score: 155, botany_score: 168, zoology_score: 166, total_score: 634, rank: 6, proctoring_violations: 0 },
    { id: 'mt-06-2', user_id: 'usr-std-06', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 150, chemistry_score: 160, botany_score: 170, zoology_score: 168, total_score: 648, rank: 5, proctoring_violations: 0 },
    { id: 'mt-06-3', user_id: 'usr-std-06', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 152, chemistry_score: 162, botany_score: 172, zoology_score: 170, total_score: 656, rank: 6, proctoring_violations: 0 },
  ],
  'usr-std-07': [ // Aditya
    { id: 'mt-07-1', user_id: 'usr-std-07', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 140, chemistry_score: 150, botany_score: 162, zoology_score: 160, total_score: 612, rank: 8, proctoring_violations: 1 },
    { id: 'mt-07-2', user_id: 'usr-std-07', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 146, chemistry_score: 154, botany_score: 166, zoology_score: 162, total_score: 628, rank: 8, proctoring_violations: 0 },
    { id: 'mt-07-3', user_id: 'usr-std-07', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 150, chemistry_score: 158, botany_score: 169, zoology_score: 165, total_score: 642, rank: 7, proctoring_violations: 0 },
  ],
  'usr-std-08': [ // Meera
    { id: 'mt-08-1', user_id: 'usr-std-08', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 135, chemistry_score: 148, botany_score: 165, zoology_score: 162, total_score: 610, rank: 9, proctoring_violations: 0 },
    { id: 'mt-08-2', user_id: 'usr-std-08', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 142, chemistry_score: 152, botany_score: 167, zoology_score: 165, total_score: 626, rank: 9, proctoring_violations: 0 },
    { id: 'mt-08-3', user_id: 'usr-std-08', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 145, chemistry_score: 155, botany_score: 170, zoology_score: 168, total_score: 638, rank: 8, proctoring_violations: 0 },
  ],
  'usr-std-09': [ // Vikram
    { id: 'mt-09-1', user_id: 'usr-std-09', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 130, chemistry_score: 145, botany_score: 158, zoology_score: 154, total_score: 587, rank: 10, proctoring_violations: 3, proctoring_notes: 'Webcam feed disconnected for 45s' },
    { id: 'mt-09-2', user_id: 'usr-std-09', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 138, chemistry_score: 148, botany_score: 160, zoology_score: 158, total_score: 604, rank: 10, proctoring_violations: 1 },
    { id: 'mt-09-3', user_id: 'usr-std-09', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 142, chemistry_score: 150, botany_score: 162, zoology_score: 160, total_score: 614, rank: 9, proctoring_violations: 2 },
  ],
  'usr-std-10': [ // Sneha
    { id: 'mt-10-1', user_id: 'usr-std-10', test_name: 'Full Mock 1 (AIIMS Pattern)', test_date: '2026-11-05', physics_score: 125, chemistry_score: 140, botany_score: 152, zoology_score: 150, total_score: 567, rank: 11, proctoring_violations: 0 },
    { id: 'mt-10-2', user_id: 'usr-std-10', test_name: 'Full Mock 2 (High Yield)', test_date: '2026-11-12', physics_score: 132, chemistry_score: 144, botany_score: 156, zoology_score: 154, total_score: 586, rank: 11, proctoring_violations: 0 },
    { id: 'mt-10-3', user_id: 'usr-std-10', test_name: 'Full Mock 3 (All-India NTA)', test_date: '2026-11-20', physics_score: 138, chemistry_score: 147, botany_score: 158, zoology_score: 157, total_score: 600, rank: 10, proctoring_violations: 0 },
  ],
};

export const INITIAL_DAILY_PROGRESS: Record<string, DailyProgress[]> = {
  'usr-std-01': [
    { id: 'dp-1', user_id: 'usr-std-01', date: '2026-11-23', questions_solved: 120, correct_answers: 112, accuracy: 93.3, hours_studied: 7.5, physics_accuracy: 91, chemistry_accuracy: 94, botany_accuracy: 96, zoology_accuracy: 92 },
    { id: 'dp-2', user_id: 'usr-std-01', date: '2026-11-24', questions_solved: 135, correct_answers: 128, accuracy: 94.8, hours_studied: 8.0, physics_accuracy: 93, chemistry_accuracy: 95, botany_accuracy: 97, zoology_accuracy: 94 },
    { id: 'dp-3', user_id: 'usr-std-01', date: '2026-11-25', questions_solved: 110, correct_answers: 103, accuracy: 93.6, hours_studied: 6.8, physics_accuracy: 92, chemistry_accuracy: 93, botany_accuracy: 96, zoology_accuracy: 94 },
    { id: 'dp-4', user_id: 'usr-std-01', date: '2026-11-26', questions_solved: 145, correct_answers: 139, accuracy: 95.8, hours_studied: 8.5, physics_accuracy: 95, chemistry_accuracy: 96, botany_accuracy: 98, zoology_accuracy: 95 },
    { id: 'dp-5', user_id: 'usr-std-01', date: '2026-11-27', questions_solved: 130, correct_answers: 123, accuracy: 94.6, hours_studied: 7.2, physics_accuracy: 93, chemistry_accuracy: 94, botany_accuracy: 97, zoology_accuracy: 95 },
    { id: 'dp-6', user_id: 'usr-std-01', date: '2026-11-28', questions_solved: 150, correct_answers: 144, accuracy: 96.0, hours_studied: 9.0, physics_accuracy: 95, chemistry_accuracy: 96, botany_accuracy: 98, zoology_accuracy: 96 },
    { id: 'dp-7', user_id: 'usr-std-01', date: '2026-11-29', questions_solved: 125, correct_answers: 119, accuracy: 95.2, hours_studied: 7.8, physics_accuracy: 94, chemistry_accuracy: 95, botany_accuracy: 98, zoology_accuracy: 95 },
  ],
  'usr-std-02': [
    { id: 'dp-21', user_id: 'usr-std-02', date: '2026-11-23', questions_solved: 110, correct_answers: 100, accuracy: 90.9, hours_studied: 7.0, physics_accuracy: 89, chemistry_accuracy: 92, botany_accuracy: 95, zoology_accuracy: 92 },
    { id: 'dp-22', user_id: 'usr-std-02', date: '2026-11-24', questions_solved: 125, correct_answers: 115, accuracy: 92.0, hours_studied: 7.5, physics_accuracy: 90, chemistry_accuracy: 93, botany_accuracy: 96, zoology_accuracy: 93 },
    { id: 'dp-23', user_id: 'usr-std-02', date: '2026-11-25', questions_solved: 130, correct_answers: 121, accuracy: 93.1, hours_studied: 8.0, physics_accuracy: 91, chemistry_accuracy: 94, botany_accuracy: 97, zoology_accuracy: 94 },
    { id: 'dp-24', user_id: 'usr-std-02', date: '2026-11-26', questions_solved: 115, correct_answers: 106, accuracy: 92.2, hours_studied: 7.2, physics_accuracy: 90, chemistry_accuracy: 93, botany_accuracy: 96, zoology_accuracy: 93 },
    { id: 'dp-25', user_id: 'usr-std-02', date: '2026-11-27', questions_solved: 140, correct_answers: 131, accuracy: 93.5, hours_studied: 8.2, physics_accuracy: 92, chemistry_accuracy: 94, botany_accuracy: 97, zoology_accuracy: 94 },
    { id: 'dp-26', user_id: 'usr-std-02', date: '2026-11-28', questions_solved: 145, correct_answers: 137, accuracy: 94.4, hours_studied: 8.8, physics_accuracy: 93, chemistry_accuracy: 95, botany_accuracy: 98, zoology_accuracy: 95 },
    { id: 'dp-27', user_id: 'usr-std-02', date: '2026-11-29', questions_solved: 120, correct_answers: 113, accuracy: 94.1, hours_studied: 7.4, physics_accuracy: 92, chemistry_accuracy: 94, botany_accuracy: 97, zoology_accuracy: 94 },
  ],
};

export const INITIAL_STUDY_TARGETS: Record<string, StudyTarget[]> = {
  'usr-std-01': [
    { id: 'tgt-1', user_id: 'usr-std-01', text: 'Revise Electrostatics formulas & Gauss Law applications', subject: 'Physics', completed: true, target_date: '2026-11-29', created_at: '2026-11-29T06:00:00Z' },
    { id: 'tgt-2', user_id: 'usr-std-01', text: 'Solve 45 Botany PYQs on Photosynthesis & C4 Pathway', subject: 'Botany', completed: true, target_date: '2026-11-29', created_at: '2026-11-29T06:15:00Z' },
    { id: 'tgt-3', user_id: 'usr-std-01', text: 'Practice 30 Organic Reaction Mechanisms (Aldehydes & Ketones)', subject: 'Chemistry', completed: false, target_date: '2026-11-29', created_at: '2026-11-29T06:30:00Z' },
    { id: 'tgt-4', user_id: 'usr-std-01', text: 'Human Physiology: Cardiac Cycle & ECG graph interpretation', subject: 'Zoology', completed: false, target_date: '2026-11-29', created_at: '2026-11-29T07:00:00Z' },
    { id: 'tgt-5', user_id: 'usr-std-01', text: 'Review incorrect questions from Full Mock Test 3', subject: 'General', completed: false, target_date: '2026-11-29', created_at: '2026-11-29T07:15:00Z' },
  ],
  'usr-std-02': [
    { id: 'tgt-21', user_id: 'usr-std-02', text: 'Current Electricity: Kirchhoff Laws & Wheatstone Bridge PYQs', subject: 'Physics', completed: true, target_date: '2026-11-29', created_at: '2026-11-29T06:00:00Z' },
    { id: 'tgt-22', user_id: 'usr-std-02', text: 'Chemical Equilibrium: Le Chatelier Principle numericals', subject: 'Chemistry', completed: true, target_date: '2026-11-29', created_at: '2026-11-29T06:20:00Z' },
    { id: 'tgt-23', user_id: 'usr-std-02', text: 'Genetics: Dihybrid Cross & Morgan Linkage exceptions', subject: 'Botany', completed: false, target_date: '2026-11-29', created_at: '2026-11-29T06:40:00Z' },
  ],
};

// Compute analytics for all 10 students
export function getStudentAnalytics(studentId: string): StudentAnalytics {
  const profile = INITIAL_STUDENTS.find(s => s.id === studentId) || INITIAL_STUDENTS[0];
  const mockScores = INITIAL_MOCK_TESTS[studentId] || [
    { id: `mt-${studentId}-1`, user_id: studentId, test_name: 'Full Mock 1', test_date: '2026-11-05', physics_score: 140, chemistry_score: 145, botany_score: 155, zoology_score: 155, total_score: 595, rank: 8, proctoring_violations: 0 },
    { id: `mt-${studentId}-2`, user_id: studentId, test_name: 'Full Mock 2', test_date: '2026-11-12', physics_score: 144, chemistry_score: 150, botany_score: 160, zoology_score: 158, total_score: 612, rank: 8, proctoring_violations: 0 },
    { id: `mt-${studentId}-3`, user_id: studentId, test_name: 'Full Mock 3', test_date: '2026-11-20', physics_score: 148, chemistry_score: 154, botany_score: 162, zoology_score: 160, total_score: 624, rank: 8, proctoring_violations: 1 },
  ];

  const progressHistory = INITIAL_DAILY_PROGRESS[studentId] || generateDefaultProgress(studentId);
  const targets = INITIAL_STUDY_TARGETS[studentId] || generateDefaultTargets(studentId);

  const latestScore = mockScores[mockScores.length - 1]?.total_score || 600;
  const highestScore = Math.max(...mockScores.map(m => m.total_score));
  const avgScore = Math.round(mockScores.reduce((acc, m) => acc + m.total_score, 0) / mockScores.length);
  const totalViolations = mockScores.reduce((acc, m) => acc + (m.proctoring_violations || 0), 0);
  const totalQuestionsSolved = progressHistory.reduce((acc, d) => acc + d.questions_solved, 0);
  const overallAccuracy = Math.round((progressHistory.reduce((acc, d) => acc + d.accuracy, 0) / progressHistory.length) * 10) / 10;

  const physicsAccuracy = Math.round(progressHistory.reduce((acc, d) => acc + d.physics_accuracy, 0) / progressHistory.length);
  const chemistryAccuracy = Math.round(progressHistory.reduce((acc, d) => acc + d.chemistry_accuracy, 0) / progressHistory.length);
  const botanyAccuracy = Math.round(progressHistory.reduce((acc, d) => acc + d.botany_accuracy, 0) / progressHistory.length);
  const zoologyAccuracy = Math.round(progressHistory.reduce((acc, d) => acc + d.zoology_accuracy, 0) / progressHistory.length);

  return {
    profile,
    latestScore,
    avgScore,
    highestScore,
    totalQuestionsSolved,
    overallAccuracy,
    physicsAccuracy,
    chemistryAccuracy,
    botanyAccuracy,
    zoologyAccuracy,
    totalViolations,
    testCount: mockScores.length,
    rank: 1, // dynamically calculated in leaderboard
    recentMockScores: mockScores,
    progressHistory,
    activeTargetsCount: targets.filter(t => !t.completed).length,
    completedTargetsCount: targets.filter(t => t.completed).length,
  };
}

export function getAllStudentsAnalytics(): StudentAnalytics[] {
  const analytics = INITIAL_STUDENTS.map(s => getStudentAnalytics(s.id));
  // Sort descending by latest mock test score
  analytics.sort((a, b) => b.latestScore - a.latestScore);
  // Assign rank
  return analytics.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

function generateDefaultProgress(userId: string): DailyProgress[] {
  const dates = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'];
  return dates.map((date, i) => {
    const base = 85 + (i * 1.5) % 8;
    return {
      id: `dp-${userId}-${i}`,
      user_id: userId,
      date,
      questions_solved: 90 + (i * 7) % 35,
      correct_answers: Math.round((90 + (i * 7) % 35) * (base / 100)),
      accuracy: Math.round(base * 10) / 10,
      hours_studied: 6.5 + (i % 3) * 0.5,
      physics_accuracy: Math.min(96, Math.round(base - 3)),
      chemistry_accuracy: Math.min(97, Math.round(base)),
      botany_accuracy: Math.min(98, Math.round(base + 4)),
      zoology_accuracy: Math.min(98, Math.round(base + 2)),
    };
  });
}

function generateDefaultTargets(userId: string): StudyTarget[] {
  return [
    { id: `tgt-${userId}-1`, user_id: userId, text: 'Solve 30 Ray Optics & Wave Optics PYQs', subject: 'Physics', completed: true, target_date: '2026-11-29', created_at: '2026-11-29T06:00:00Z' },
    { id: `tgt-${userId}-2`, user_id: userId, text: 'Coordination Compounds: Crystal Field Theory revision', subject: 'Chemistry', completed: false, target_date: '2026-11-29', created_at: '2026-11-29T06:15:00Z' },
    { id: `tgt-${userId}-3`, user_id: userId, text: 'Biological Classification: NCERT line-by-line memorization', subject: 'Botany', completed: true, target_date: '2026-11-29', created_at: '2026-11-29T06:30:00Z' },
  ];
}
