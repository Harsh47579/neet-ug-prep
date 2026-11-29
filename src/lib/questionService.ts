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

// Generate Authentic Fallback Mock Test Questions (180 Questions: 45 Phys, 45 Chem, 45 Bot, 45 Zoo)
export function generateMockQuestions(setId: number): Question[] {
  const subjects: Subject[] = ['Physics', 'Chemistry', 'Botany', 'Zoology'];
  const questions: Question[] = [];

  subjects.forEach(subj => {
    const chapters = CHAPTERS_BY_SUBJECT[subj].filter(c => c !== 'All Chapters');
    for (let i = 1; i <= 45; i++) {
      const chapter = chapters[(i - 1) % chapters.length];
      const qNum = (subjects.indexOf(subj) * 45) + i;
      questions.push({
        id: `mock-${setId}-${subj.toLowerCase()}-${i}`,
        subject: subj,
        chapter,
        difficulty: i <= 15 ? 'Easy' : i <= 35 ? 'Medium' : 'Hard',
        mode_type: 'mock_test',
        mock_set_number: setId,
        is_pyq: i % 4 === 0,
        pyq_year: i % 4 === 0 ? `NEET 202${(i % 5) + 1}` : null,
        question_text: `[Q${qNum} • ${subj} • ${chapter}]\nWhat is the expected outcome when analyzing the principle of ${chapter.toLowerCase()} under standard conditions according to NCERT syllabus?`,
        options: [
          `Option A: Primary state proportional to direct factor`,
          `Option B: Inverse equilibrium state governed by constant`,
          `Option C: Stationary boundary condition with zero net flux`,
          `Option D: Exponential attenuation dependent on active gradient`
        ],
        correct_option: (i % 4),
        detailed_solution: `According to NCERT ${subj} curriculum for ${chapter}, the relation holds directly where the primary state is verified experimentally.`,
        formula_or_trick: `Shortcut Key for ${chapter}: Recall the fundamental conservation principle to eliminate inverse options.`
      });
    }
  });

  return questions;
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
      return {
        questions: json.questions,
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
    console.warn('Failed to record question attempt:', e);
    return null;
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
