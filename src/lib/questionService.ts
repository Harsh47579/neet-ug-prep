import { Question, Subject, Difficulty, ModeType, TestAttempt } from '@/types/database';
import { supabase, isSupabaseConfigured } from './supabase/client';

export const CHAPTERS_BY_SUBJECT: Record<Subject, string[]> = {
  Physics: [
    'All Chapters',
    'Electrostatics & Gauss Law',
    'Current Electricity & Kirchhoff Laws',
    'Ray Optics & Optical Instruments',
    'Wave Optics & Interference',
    'Thermodynamics & Carnot Engine',
    'Modern Physics & Photoelectric Effect',
    'Atoms & Bohr Model',
    'Semiconductor Electronics & Logic Gates',
    'Work, Energy, Power & Collisions',
    'Rotational Dynamics & Moment of Inertia',
    'Gravitation & Kepler Laws',
    'Laws of Motion & Friction',
    'Oscillations & Simple Harmonic Motion',
    'Moving Charges & Magnetism',
    'Electromagnetic Induction & AC',
  ],
  Chemistry: [
    'All Chapters',
    'Some Basic Concepts & Mole Concept',
    'Structure of Atom & Quantum Numbers',
    'Chemical Thermodynamics & Hess Law',
    'Chemical & Ionic Equilibrium',
    'Redox Reactions & Electrochemistry',
    'Chemical Kinetics & Arrhenius Equation',
    'Solutions & Colligative Properties',
    'Coordination Compounds',
    'Aldehydes, Ketones & Carboxylic Acids',
    'Haloalkanes & Haloarenes ($S_N1$ & $S_N2$)',
    'p-Block Elements (Group 15, 16, 17, 18)',
    'd- and f-Block Elements & Coordination Compounds',
    'Biomolecules',
  ],
  Botany: [
    'All Chapters',
    'Cell: Unit of Life & Organelles',
    'Cell Cycle & Cell Division (Meiosis)',
    'Photosynthesis: Light Reactions & C3/C4 Cycle',
    'Respiration in Plants (Glycolysis & Krebs)',
    'Plant Growth & Phytohormones',
    'Sexual Reproduction in Flowering Plants',
    'Principles of Inheritance & Variation',
    'Molecular Basis of Inheritance (DNA & RNA)',
    'Ecology: Ecosystem & Biodiversity',
    'Plant Kingdom: Algae to Angiosperms',
    'Biological Classification & Monera/Fungi',
  ],
  Zoology: [
    'All Chapters',
    'Structural Organisation: Tissues & Cockroach',
    'Breathing & Exchange of Gases',
    'Body Fluids & Circulation (Cardiac Cycle)',
    'Excretory Products & Elimination (Nephron)',
    'Locomotion & Movement (Sliding Filament)',
    'Neural Control & Conduction of Impulse',
    'Chemical Coordination & Hormones',
    'Human Reproduction & Embryonic Development',
    'Reproductive Health & ART',
    'Evolution & Hardy-Weinberg Equilibrium',
    'Human Health & Disease (Immunity & AIDS)',
    'Biotechnology: Principles & Recombinant DNA',
    'Biotechnology Applications & Transgenics',
  ],
};

// Strip artificial bracket prefixes like "[Chapter • Q123]" or "**[Chapter • Q123]**"
export function cleanQuestionText(text: string): string {
  if (!text) return '';
  return text.replace(/^(\*\*\[.*?\]\*\*|\*\*\[.*?\]|\[.*?\])\s*/, '').trim();
}

// Normalize question text for deduplication
export function normalizeQuestionText(text: string): string {
  return cleanQuestionText(text)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// In-Memory Zero-Repeat Guarantee: Deduplicate an array of questions
export function deduplicateQuestions(questions: Question[]): Question[] {
  const seen = new Set<string>();
  const result: Question[] = [];
  for (const q of questions) {
    const norm = normalizeQuestionText(q.question_text);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    result.push({
      ...q,
      question_text: cleanQuestionText(q.question_text),
    });
  }
  return result;
}

// Fetch Dynamic Chapters for Subject
export async function fetchChaptersForSubject(subject: Subject | 'All'): Promise<string[]> {
  try {
    const res = await fetch(`/api/questions?action=chapters&subject=${encodeURIComponent(subject)}`);
    const json = await res.json();
    if (json.success && json.chapters && json.chapters.length > 0) {
      return json.chapters;
    }
  } catch (e) {
    console.warn('Failed to fetch dynamic chapters from API:', e);
  }

  if (subject === 'All') {
    return ['All Chapters'];
  }
  return CHAPTERS_BY_SUBJECT[subject] || ['All Chapters'];
}

// Strict Paginated & Filtered Query Engine (Never dumps all 1,800 questions into memory)
export async function fetchQuestions({
  mode_type,
  subject,
  chapter,
  difficulty,
  is_pyq,
  page = 1,
  pageSize = 50,
  mock_set_number,
  exclude_story,
}: {
  mode_type?: ModeType | 'all';
  subject?: Subject | 'All';
  chapter?: string;
  difficulty?: Difficulty | 'All';
  is_pyq?: boolean | 'all';
  page?: number;
  pageSize?: number;
  mock_set_number?: number;
  exclude_story?: boolean;
}): Promise<{
  questions: Question[];
  totalCount: number;
  page: number;
  totalPages: number;
}> {
  try {
    const params = new URLSearchParams();
    if (subject) params.set('subject', subject);
    if (chapter) params.set('chapter', chapter);
    if (difficulty) params.set('difficulty', difficulty);
    if (is_pyq !== undefined && is_pyq !== 'all') params.set('is_pyq', String(is_pyq));
    if (mode_type) params.set('mode_type', mode_type);
    if (exclude_story) params.set('exclude_story', 'true');
    if (mock_set_number) params.set('mock_set_number', String(mock_set_number));
    params.set('page', String(page));
    params.set('pageSize', String(pageSize));

    const res = await fetch(`/api/questions?${params.toString()}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.questions)) {
      const deduped = deduplicateQuestions(json.questions);
      return {
        questions: deduped,
        totalCount: json.totalCount,
        page: json.page,
        totalPages: json.totalPages,
      };
    }
  } catch (e) {
    console.warn('Error fetching questions from API route:', e);
  }

  return {
    questions: [],
    totalCount: 0,
    page: 1,
    totalPages: 1,
  };
}

// --- LOCAL STORAGE HELPERS FOR ZERO-LAG RELOAD PERSISTENCE ---

export function getLocalPracticeAttempts(userId?: string): Record<string, { selected_option: number; is_correct: boolean; subject?: string; chapter?: string }> {
  if (typeof window === 'undefined') return {};
  try {
    const key = `neet_practice_attempts_${userId || 'student-guest'}`;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

export function saveLocalPracticeAttempt(
  userId: string | undefined,
  questionId: string,
  selectedOption: number,
  isCorrect: boolean,
  subject?: string,
  chapter?: string
) {
  if (typeof window === 'undefined') return;
  try {
    const key = `neet_practice_attempts_${userId || 'student-guest'}`;
    const current = getLocalPracticeAttempts(userId);
    current[questionId] = {
      selected_option: selectedOption,
      is_correct: isCorrect,
      subject,
      chapter,
    };
    localStorage.setItem(key, JSON.stringify(current));
  } catch (e) {
    console.warn('Failed to save attempt to localStorage:', e);
  }
}

export function clearLocalPracticeAttempts(
  userId?: string,
  scope: 'filter' | 'all' = 'all',
  subject?: string,
  chapter?: string
) {
  if (typeof window === 'undefined') return;
  try {
    const key = `neet_practice_attempts_${userId || 'student-guest'}`;
    if (scope === 'all') {
      localStorage.removeItem(key);
    } else {
      const current = getLocalPracticeAttempts(userId);
      const updated: Record<string, any> = {};
      Object.entries(current).forEach(([qId, val]) => {
        const matchSub = !subject || subject === 'All' || val.subject === subject;
        const matchChap = !chapter || chapter === 'All Chapters' || val.chapter === chapter;
        if (!(matchSub && matchChap)) {
          updated[qId] = val;
        }
      });
      localStorage.setItem(key, JSON.stringify(updated));
    }
  } catch (e) {
    console.warn('Failed to clear local practice attempts:', e);
  }
}

export function getPracticeSessionState(userId?: string, mode: string = 'formula'): any | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = `neet_practice_session_${userId || 'student-guest'}_${mode}`;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function savePracticeSessionState(userId: string | undefined, mode: string, state: any) {
  if (typeof window === 'undefined') return;
  try {
    const key = `neet_practice_session_${userId || 'student-guest'}_${mode}`;
    localStorage.setItem(key, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save session state:', e);
  }
}

export function clearPracticeSessionState(userId?: string, mode?: string) {
  if (typeof window === 'undefined') return;
  try {
    if (mode) {
      localStorage.removeItem(`neet_practice_session_${userId || 'student-guest'}_${mode}`);
    } else {
      localStorage.removeItem(`neet_practice_session_${userId || 'student-guest'}_formula`);
      localStorage.removeItem(`neet_practice_session_${userId || 'student-guest'}_story`);
    }
  } catch (e) {}
}

// Save Individual Question Attempt (for immediate scoring & review)
export async function recordQuestionAttempt({
  userId,
  question,
  selectedOption,
  timeSpentSeconds = 0,
  mode = 'practice',
}: {
  userId?: string;
  question: Question;
  selectedOption: number;
  timeSpentSeconds?: number;
  mode?: string;
}) {
  const isCorrect = selectedOption === question.correct_option;

  // 1. Immediately mirror to localStorage for zero-lag reload recovery
  saveLocalPracticeAttempt(userId, question.id, selectedOption, isCorrect, question.subject, question.chapter);

  try {
    const res = await fetch('/api/practice-attempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: userId || 'student-guest',
        questionId: question.id,
        subject: question.subject,
        chapter: question.chapter,
        selectedOption,
        correctOption: question.correct_option,
        isCorrect,
        mode,
        timeSpentSeconds,
        questionSnapshot: question,
      }),
    });
    // If answered incorrectly, automatically log into Mistake Notebook
    if (!isCorrect) {
      fetch('/api/mistakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId || 'student-guest',
          questionId: question.id,
          question,
          selectedOption,
          isReattempt: false,
        }),
      }).catch(() => {});
    }

    return await res.json();
  } catch (e) {
    console.warn('Failed to record question attempt to server:', e);
    return { success: true, localOnly: true };
  }
}

// Reset Practice Progress Service
export async function resetPracticeProgress({
  userId,
  scope,
  subject,
  chapter,
}: {
  userId?: string;
  scope: 'filter' | 'all';
  subject?: string;
  chapter?: string;
}) {
  // 1. Clear locally immediately
  clearLocalPracticeAttempts(userId, scope, subject, chapter);

  try {
    const res = await fetch('/api/practice-attempt', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: userId || 'student-guest',
        scope,
        subject,
        chapter,
      }),
    });
    return await res.json();
  } catch (e) {
    console.error('Failed to reset practice progress:', e);
    return { success: true, message: 'Progress reset locally' };
  }
}

// Fetch Previous Practice Attempts for loaded questions
export async function fetchUserPracticeAttempts({
  userId,
  questionIds,
  subject,
  chapter,
}: {
  userId?: string;
  questionIds?: string[];
  subject?: string;
  chapter?: string;
}) {
  // Read local attempts first for instant zero-lag response
  const localMap = getLocalPracticeAttempts(userId);
  const localAttempts = Object.entries(localMap).map(([qId, val]) => ({
    question_id: qId,
    selected_option: val.selected_option,
    is_correct: val.is_correct,
    subject: val.subject,
    chapter: val.chapter,
  }));

  try {
    const params = new URLSearchParams();
    if (userId) params.set('userId', userId);
    if (subject && subject !== 'All') params.set('subject', subject);
    if (chapter && chapter !== 'All Chapters') params.set('chapter', chapter);
    if (questionIds && questionIds.length > 0) params.set('questionIds', questionIds.join(','));

    const res = await fetch(`/api/practice-attempt?${params.toString()}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.attempts)) {
      // Merge server attempts with local attempts, preferring latest
      const mergedMap: Record<string, any> = {};
      localAttempts.forEach(a => { mergedMap[a.question_id] = a; });
      json.attempts.forEach((a: any) => { mergedMap[a.question_id] = a; });
      return { success: true, attempts: Object.values(mergedMap) };
    }
  } catch (e) {
    console.warn('Failed to fetch user practice attempts from API, using local:', e);
  }

  // Fallback to local
  let filteredLocal = localAttempts;
  if (questionIds && questionIds.length > 0) {
    const set = new Set(questionIds);
    filteredLocal = filteredLocal.filter(a => set.has(a.question_id));
  }
  return { success: true, attempts: filteredLocal };
}

// Fetch Bookmarked Question IDs for active user
export async function fetchUserBookmarks(userId?: string): Promise<{ bookmarkedQuestionIds: string[] }> {
  try {
    const res = await fetch(`/api/bookmarks?userId=${encodeURIComponent(userId || 'student-guest')}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.bookmarkedQuestionIds)) {
      return { bookmarkedQuestionIds: json.bookmarkedQuestionIds };
    }
    return { bookmarkedQuestionIds: [] };
  } catch (e) {
    console.warn('Failed to fetch user bookmarks:', e);
    return { bookmarkedQuestionIds: [] };
  }
}

// Toggle Star/Bookmark on Question
export async function toggleQuestionBookmark({
  userId,
  question,
}: {
  userId?: string;
  question: Question;
}) {
  try {
    const res = await fetch('/api/bookmarks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: userId || 'student-guest',
        questionId: question.id,
        question,
      }),
    });
    return await res.json();
  } catch (e) {
    console.warn('Failed to toggle bookmark:', e);
    return null;
  }
}

// Test Attempt Submission Service
export async function submitTestAttempt(attempt: Omit<TestAttempt, 'id' | 'created_at'>): Promise<TestAttempt> {
  const newAttempt: TestAttempt = {
    ...attempt,
    id: 'att-' + Date.now(),
    created_at: new Date().toISOString(),
  };

  // Sync to Supabase if live
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('test_attempts').insert({
        user_id: attempt.user_id,
        mock_set_number: attempt.mock_set_number,
        score: attempt.score,
        physics_score: attempt.physics_score,
        chemistry_score: attempt.chemistry_score,
        botany_score: attempt.botany_score,
        zoology_score: attempt.zoology_score,
        accuracy: attempt.accuracy,
        time_taken_seconds: attempt.time_taken_seconds,
        violation_count: attempt.violation_count,
        submission_type: attempt.submission_type,
      });
    } catch (e) {
      console.error('Failed to sync attempt to Supabase:', e);
    }
  }

  // Local storage caching
  const key = `neet_attempts_${attempt.user_id}`;
  try {
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.unshift(newAttempt);
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (e) {
    // ignore
  }

  return newAttempt;
}
