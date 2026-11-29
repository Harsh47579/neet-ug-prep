'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { submitTestAttempt, recordQuestionAttempt, toggleQuestionBookmark, fetchUserBookmarks } from '@/lib/questionService';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { Question, Subject, TestAttempt, SubmissionType } from '@/types/database';
import { MathText } from '@/components/MathText';
import { 
  ShieldAlert, 
  Clock, 
  Maximize, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  Flag, 
  Eraser, 
  Save, 
  Send,
  Award,
  BookOpen,
  Shield,
  RotateCcw,
  Sparkles,
  Layers,
  X,
  Play,
  Star,
} from 'lucide-react';

type QuestionStatus = 'not_visited' | 'not_answered' | 'answered' | 'marked_review' | 'answered_marked_review';

export default function MockExamEnginePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const setId = parseInt((params?.setId as string) || '1', 10);

  // Exam States
  const [hasStarted, setHasStarted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<TestAttempt | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

  // Proctoring States
  const [violations, setViolations] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [proctoringAlert, setProctoringAlert] = useState<string | null>(null);

  // Time Remaining (180 minutes = 10,800 seconds)
  const [timeRemaining, setTimeRemaining] = useState(180 * 60);

  // Scorecard Question Review States
  const [showReview, setShowReview] = useState(false);
  const [reviewSubject, setReviewSubject] = useState<Subject | 'All'>('All');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'correct' | 'unattempted'>('all');

  const [currentSection, setCurrentSection] = useState<Subject>('Physics');
  const [currentIndex, setCurrentIndex] = useState(0);

  // User Responses State
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [statuses, setStatuses] = useState<Record<number, QuestionStatus>>({});
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadBookmarks() {
      if (!user?.id) return;
      try {
        const { bookmarkedQuestionIds } = await fetchUserBookmarks(user.id);
        const map: Record<string, boolean> = {};
        bookmarkedQuestionIds.forEach(id => {
          map[id] = true;
        });
        setBookmarkedIds(map);
      } catch (e) {
        console.warn('Error loading bookmarks:', e);
      }
    }
    loadBookmarks();
  }, [user?.id]);

  const handleToggleBookmark = async (q: Question) => {
    if (!q) return;
    const nextState = !bookmarkedIds[q.id];
    setBookmarkedIds(prev => ({ ...prev, [q.id]: nextState }));
    const res = await toggleQuestionBookmark({ userId: user?.id, question: q });
    if (!res || res.success === false) {
      setBookmarkedIds(prev => ({ ...prev, [q.id]: !nextState }));
    }
  };

  // Local Storage Mock Test Backup State (Safety Guard against network drops & page refresh)
  const backupKey = `neet_mock_backup_${setId}_${user?.id || 'student'}`;
  const [savedBackup, setSavedBackup] = useState<{
    answers: Record<number, number>;
    statuses: Record<number, QuestionStatus>;
    timeRemaining: number;
    currentIndex: number;
    violations: number;
    savedAt: number;
  } | null>(null);

  // Check for saved in-progress backup on mount (auto-resumes active test across F5 / refresh)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(backupKey);
      if (raw) {
        // If backup contains obsolete dummy questions, purge it immediately
        if (raw.includes('expected outcome when analyzing') || (raw.includes('mock-') && raw.includes('-physics-'))) {
          localStorage.removeItem(backupKey);
          return;
        }
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const elapsedSecs = parsed.savedAt ? Math.floor((Date.now() - parsed.savedAt) / 1000) : 0;
          const currentRemaining = Math.max(0, (parsed.timeRemaining || 180 * 60) - elapsedSecs);

          // If session was actively in progress and time has not expired (within 4 hours max)
          if (parsed.hasStarted && currentRemaining > 15 && elapsedSecs < 4 * 3600) {
            setAnswers(parsed.answers || {});
            setStatuses(parsed.statuses || {});
            setTimeRemaining(currentRemaining);
            setCurrentIndex(parsed.currentIndex || 0);
            setViolations(parsed.violations || 0);
            setHasStarted(true);
            setSavedBackup(parsed);
          } else if (currentRemaining > 15 && Object.keys(parsed.answers || {}).length > 0) {
            setSavedBackup({ ...parsed, timeRemaining: currentRemaining });
          }
        }
      }
    } catch (e) {
      console.warn('Backup check error:', e);
    }
  }, [backupKey]);

  // Periodic and change-based auto-save during active test
  useEffect(() => {
    if (!hasStarted || isSubmitted) return;
    try {
      const backupData = {
        setId,
        hasStarted: true,
        answers,
        statuses,
        timeRemaining,
        currentIndex,
        violations,
        startedAt: savedBackup?.savedAt || Date.now(),
        savedAt: Date.now(),
      };
      localStorage.setItem(backupKey, JSON.stringify(backupData));
    } catch (e) {
      // ignore
    }
  }, [hasStarted, isSubmitted, answers, statuses, timeRemaining, currentIndex, violations, backupKey, setId, savedBackup?.savedAt]);

  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch strictly REAL questions for this mock set from Supabase or verified dataset
  useEffect(() => {
    async function loadQuestions() {
      setIsLoadingQuestions(true);

      const subjects: Subject[] = ['Physics', 'Chemistry', 'Botany', 'Zoology'];
      const cleanText = (t: string) => (t || '').replace(/^(\*\*\[.*?\]\*\*|\*\*\[.*?\]|\[.*?\])\s*/, '').trim();
      const normKey = (t: string) => cleanText(t).toLowerCase().replace(/[^a-z0-9]/g, '');

      // 1. First attempt: Direct from live Supabase
      if (isSupabaseConfigured && supabase) {
        try {
          const orderedQuestions: Question[] = [];

          for (const s of subjects) {
            const { data, error } = await supabase
              .from('questions')
              .select('*')
              .eq('subject', s)
              .order('id', { ascending: true });

            if (!error && data && data.length > 0) {
              const seen = new Set<string>();
              const uniquePool: Question[] = [];
              for (const item of data as Question[]) {
                const k = normKey(item.question_text);
                if (!k || seen.has(k) || k.includes('expectedoutcomewhenanalyzing')) continue;
                seen.add(k);
                uniquePool.push({
                  ...item,
                  question_text: cleanText(item.question_text),
                });
              }

              // Slicing for this specific setId:
              const offset = ((setId - 1) * 45) % Math.max(1, uniquePool.length);
              for (let i = 0; i < 45; i++) {
                const picked = uniquePool[(offset + i) % uniquePool.length];
                if (picked) {
                  orderedQuestions.push({
                    ...picked,
                    mock_set_number: setId,
                  });
                }
              }
            }
          }

          if (orderedQuestions.length === 180) {
            setQuestions(orderedQuestions);
            setIsLoadingQuestions(false);
            return;
          }
        } catch (e) {
          console.warn('Supabase query error in mock-test, falling back to verified API:', e);
        }
      }

      // 2. Second attempt: Fetch from /api/questions (which contains verified seed dataset)
      try {
        const res = await fetch('/api/questions?pageSize=1000');
        const json = await res.json();
        if (json.success && Array.isArray(json.questions)) {
          const allPool: Question[] = json.questions;
          const orderedQuestions: Question[] = [];

          for (const s of subjects) {
            const subjectQuestions = allPool.filter(q => q.subject === s);
            const seen = new Set<string>();
            const uniquePool: Question[] = [];
            for (const item of subjectQuestions) {
              const k = normKey(item.question_text);
              if (!k || seen.has(k) || k.includes('expectedoutcomewhenanalyzing')) continue;
              seen.add(k);
              uniquePool.push({
                ...item,
                question_text: cleanText(item.question_text),
              });
            }

            const offset = ((setId - 1) * 45) % Math.max(1, uniquePool.length);
            for (let i = 0; i < 45; i++) {
              const picked = uniquePool[(offset + i) % uniquePool.length];
              if (picked) {
                orderedQuestions.push({
                  ...picked,
                  mock_set_number: setId,
                });
              }
            }
          }

          if (orderedQuestions.length === 180) {
            setQuestions(orderedQuestions);
            setIsLoadingQuestions(false);
            return;
          }
        }
      } catch (err) {
        console.error('Failed to load real mock questions:', err);
      }

      setIsLoadingQuestions(false);
    }

    loadQuestions();
  }, [setId]);

  // Section bounds: 45 questions each
  const sectionIndices: Record<Subject, { start: number; end: number }> = {
    Physics: { start: 0, end: 44 },
    Chemistry: { start: 45, end: 89 },
    Botany: { start: 90, end: 134 },
    Zoology: { start: 135, end: 179 },
  };

  const currentSectionRange = sectionIndices[currentSection];

  // Helper to submit the exam
  const handleFinalSubmit = useCallback(async (type: SubmissionType = 'manual') => {
    if (isSubmitted) return;
    setIsSubmitted(true);
    setShowSubmitModal(false);

    let totalScore = 0;
    let physicsScore = 0;
    let chemistryScore = 0;
    let botanyScore = 0;
    let zoologyScore = 0;
    let correctCount = 0;
    let wrongCount = 0;

    questions.forEach((q, idx) => {
      const chosen = answers[idx];
      let delta = 0;
      if (chosen !== undefined) {
        if (chosen === q.correct_option) {
          delta = 4;
          correctCount++;
        } else {
          delta = -1;
          wrongCount++;
        }
      }

      totalScore += delta;
      if (q.subject === 'Physics') physicsScore += delta;
      if (q.subject === 'Chemistry') chemistryScore += delta;
      if (q.subject === 'Botany') botanyScore += delta;
      if (q.subject === 'Zoology') zoologyScore += delta;
    });

    const attemptedCount = correctCount + wrongCount;
    const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100 * 10) / 10 : 0;
    const timeSpent = (180 * 60) - timeRemaining;

    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (e) {
        // ignore
      }
    }

    const attempt = await submitTestAttempt({
      user_id: user?.id || 'usr-std-01',
      mock_set_number: setId,
      score: Math.max(0, totalScore),
      physics_score: Math.max(0, physicsScore),
      chemistry_score: Math.max(0, chemistryScore),
      botany_score: Math.max(0, botanyScore),
      zoology_score: Math.max(0, zoologyScore),
      accuracy,
      time_taken_seconds: timeSpent,
      violation_count: violations,
      submission_type: type,
    });

    // Asynchronously record individual answered questions and log wrong answers into Mistake Notebook
    questions.forEach((q, idx) => {
      const chosen = answers[idx];
      if (chosen !== undefined) {
        recordQuestionAttempt({
          userId: user?.id,
          question: q,
          selectedOption: chosen,
          mode: 'mock_test',
        }).catch(() => {});

        // Auto-log incorrectly answered questions to Supabase mistakes table
        if (chosen !== q.correct_option) {
          fetch('/api/mistakes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user?.id || 'student-guest',
              questionId: q.id,
              question: q,
              selectedOption: chosen,
              source: `mock_test_set_${setId}`,
              isReattempt: false,
            }),
          }).catch(() => {});
        }
      }
    });

    // Clear saved in-progress backup on successful exam completion
    try {
      localStorage.removeItem(backupKey);
      setSavedBackup(null);
    } catch {}

    setSubmissionResult(attempt);
  }, [isSubmitted, questions, answers, timeRemaining, user, setId, violations, backupKey]);

  // Handle Proctoring Violation (3-Strike System)
  const recordViolation = useCallback((reason: string) => {
    if (!hasStarted || isSubmitted) return;

    setViolations(prev => {
      const newCount = prev + 1;

      if (newCount >= 3) {
        setProctoringAlert('3RD STRIKE DETECTED: Exam is being auto-terminated immediately due to repeated proctoring infractions.');
        setTimeout(() => {
          handleFinalSubmit('proctoring_violation');
        }, 1200);
      } else {
        setProctoringAlert(`PROCTORING WARNING (Strike ${newCount} of 3): ${reason}. A 3rd infraction will immediately terminate and submit your exam!`);
      }

      return newCount;
    });
  }, [hasStarted, isSubmitted, handleFinalSubmit]);

  // Zero-Lag Browser Proctoring Event Listeners
  useEffect(() => {
    if (!hasStarted || isSubmitted) return;

    const handleFullscreenChange = () => {
      const activeFs = Boolean(document.fullscreenElement);
      setIsFullscreen(activeFs);
      if (!activeFs) {
        recordViolation('Fullscreen exited');
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordViolation('Tab switched or browser window minimized');
      }
    };

    const handleWindowBlur = () => {
      recordViolation('Focus lost (clicked outside exam window)');
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    const handleClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      return false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        (e.ctrlKey && (e.key === 'u' || e.key === 'U' || e.key === 'c' || e.key === 'v'))
      ) {
        e.preventDefault();
        recordViolation(`Restricted shortcut (${e.key}) attempted`);
        return false;
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('copy', handleClipboard);
    window.addEventListener('paste', handleClipboard);
    window.addEventListener('cut', handleClipboard);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('copy', handleClipboard);
      window.removeEventListener('paste', handleClipboard);
      window.removeEventListener('cut', handleClipboard);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [hasStarted, isSubmitted, recordViolation]);

  // Live Timer Countdown (180:00) with Auto-Submit at 00:00
  useEffect(() => {
    if (!hasStarted || isSubmitted) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit('time_up');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [hasStarted, isSubmitted, handleFinalSubmit]);

  // Resume saved attempt from local backup
  const handleResumeExam = async () => {
    if (!savedBackup) return;
    setAnswers(savedBackup.answers || {});
    setStatuses(savedBackup.statuses || {});
    setTimeRemaining(savedBackup.timeRemaining);
    setCurrentIndex(savedBackup.currentIndex || 0);
    setViolations(savedBackup.violations || 0);

    try {
      if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch (e) {
      console.warn('Fullscreen request bypassed:', e);
    }
    setIsFullscreen(true);
    setHasStarted(true);
  };

  // Discard saved backup to start fresh
  const handleDiscardBackup = () => {
    if (window.confirm('Discard your saved in-progress answers and start this test from question 1?')) {
      try {
        localStorage.removeItem(backupKey);
      } catch {}
      setSavedBackup(null);
    }
  };

  // Start Fullscreen Exam
  const handleStartExam = async () => {
    try {
      if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch (e) {
      console.warn('Fullscreen request bypassed:', e);
    }
    setIsFullscreen(true);
    setHasStarted(true);

    const initialStatus: Record<number, QuestionStatus> = {};
    for (let i = 0; i < (questions.length || 180); i++) {
      initialStatus[i] = i === 0 ? 'not_answered' : 'not_visited';
    }
    setStatuses(initialStatus);
  };

  const handleReenterFullscreen = async () => {
    try {
      if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch (e) {
      // ignore
    }
    setIsFullscreen(true);
    setProctoringAlert(null);
  };

  const currentQ = questions[currentIndex];
  const userOption = answers[currentIndex];

  const handleSelectOption = (optIdx: number) => {
    setAnswers(prev => ({ ...prev, [currentIndex]: optIdx }));
  };

  const handleSaveAndNext = () => {
    const isAns = answers[currentIndex] !== undefined;
    setStatuses(prev => ({
      ...prev,
      [currentIndex]: isAns ? 'answered' : 'not_answered',
    }));

    if (currentIndex < (questions.length - 1)) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      if (statuses[nextIdx] === 'not_visited') {
        setStatuses(prev => ({ ...prev, [nextIdx]: 'not_answered' }));
      }
      if (nextIdx >= 135) setCurrentSection('Zoology');
      else if (nextIdx >= 90) setCurrentSection('Botany');
      else if (nextIdx >= 45) setCurrentSection('Chemistry');
      else setCurrentSection('Physics');
    }
  };

  const handleMarkForReviewAndNext = () => {
    const isAns = answers[currentIndex] !== undefined;
    setStatuses(prev => ({
      ...prev,
      [currentIndex]: isAns ? 'answered_marked_review' : 'marked_review',
    }));

    if (currentIndex < (questions.length - 1)) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      if (statuses[nextIdx] === 'not_visited') {
        setStatuses(prev => ({ ...prev, [nextIdx]: 'not_answered' }));
      }
      if (nextIdx >= 135) setCurrentSection('Zoology');
      else if (nextIdx >= 90) setCurrentSection('Botany');
      else if (nextIdx >= 45) setCurrentSection('Chemistry');
      else setCurrentSection('Physics');
    }
  };

  const handleClearResponse = () => {
    setAnswers(prev => {
      const copy = { ...prev };
      delete copy[currentIndex];
      return copy;
    });
    setStatuses(prev => ({ ...prev, [currentIndex]: 'not_answered' }));
  };

  const handleJumpToQuestion = (targetIdx: number) => {
    if (statuses[currentIndex] === 'not_visited') {
      setStatuses(prev => ({ ...prev, [currentIndex]: 'not_answered' }));
    }

    setCurrentIndex(targetIdx);
    if (statuses[targetIdx] === 'not_visited') {
      setStatuses(prev => ({ ...prev, [targetIdx]: 'not_answered' }));
    }

    if (targetIdx >= 135) setCurrentSection('Zoology');
    else if (targetIdx >= 90) setCurrentSection('Botany');
    else if (targetIdx >= 45) setCurrentSection('Chemistry');
    else setCurrentSection('Physics');
  };

  const formatTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const counts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let marked = 0;
    let ansMarked = 0;
    let notVisited = 0;

    for (let i = 0; i < (questions.length || 180); i++) {
      const s = statuses[i] || 'not_visited';
      if (s === 'answered') answered++;
      else if (s === 'not_answered') notAnswered++;
      else if (s === 'marked_review') marked++;
      else if (s === 'answered_marked_review') ansMarked++;
      else notVisited++;
    }
    return { answered, notAnswered, marked, ansMarked, notVisited };
  }, [statuses, questions.length]);

  // SCREEN 1: PRE-EXAM PROTOCOL
  if (!hasStarted && !isSubmitted) {
    return (
      <div className="max-w-3xl mx-auto my-12 p-6 sm:p-8 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-md">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-neutral-900 dark:text-white">
            NTA NEET UG Mock Examination — Set #{setId}
          </h1>
          <p className="text-xs text-neutral-500">
            Total Marks: 720 &bull; Duration: 180 Minutes (3:00:00) &bull; Questions: {questions.length}
          </p>
        </div>

        {/* Saved In-Progress Backup Alert (Resilience against network drops or accidental page refresh) */}
        {savedBackup && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                  <span>Unfinished Mock Session Detected</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold">
                    Safe Local Backup
                  </span>
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                  You have <strong className="text-amber-600">{Object.keys(savedBackup.answers).length} answered questions</strong> and <strong className="text-amber-600">{Math.floor(savedBackup.timeRemaining / 60)} minutes</strong> remaining from an earlier session.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <button
                onClick={handleResumeExam}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                Resume Exam
              </button>
              <button
                onClick={handleDiscardBackup}
                className="px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold text-xs transition-colors"
              >
                Discard & Fresh Start
              </button>
            </div>
          </div>
        )}

        <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 text-xs space-y-2.5">
          <div className="font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Mandatory Code of Conduct & Proctoring Regulations:
          </div>
          <ul className="list-disc list-inside space-y-1 text-neutral-600 dark:text-neutral-300">
            <li><strong>Fullscreen Mode is mandatory:</strong> Exiting fullscreen immediately triggers an infraction and pauses the test.</li>
            <li><strong>3-Strike Rule:</strong> Any tab switch, desktop minimization, or secondary window click is logged. On the 3rd strike, the test auto-terminates.</li>
            <li><strong>Right-click & shortcuts disabled:</strong> Context menus, text copying, and DevTools inspection are locked.</li>
            <li><strong>Marking Scheme:</strong> <span className="text-emerald-600 font-bold">+4</span> for correct answers, <span className="text-red-500 font-bold">-1</span> for incorrect, and <span className="font-bold">0</span> for unattempted.</li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800 gap-3">
          <button
            onClick={() => router.push('/mock-test')}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            Cancel & Return
          </button>

          <button
            onClick={handleStartExam}
            disabled={isLoadingQuestions}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Maximize className="w-4 h-4" />
            {isLoadingQuestions ? 'Loading Questions...' : 'Enter Fullscreen & Begin Proctored Exam'}
          </button>
        </div>
      </div>
    );
  }

  // SCREEN 2: POST-EXAM INSTANT SCORECARD
  if (isSubmitted && submissionResult) {
    return (
      <div className="max-w-4xl mx-auto my-10 p-6 sm:p-8 bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-6">
        <div className="text-center pb-6 border-b border-neutral-200 dark:border-neutral-800 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <Award className="w-4 h-4" />
            Official NTA NEET Scorecard Generated
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white">
            Score: {submissionResult.score} <span className="text-xl text-neutral-400 font-normal">/ 720</span>
          </h1>
          <p className="text-xs text-neutral-500">
            Mock Set #{setId} &bull; Submission Status: <span className="font-semibold text-neutral-700 dark:text-neutral-300 uppercase">{submissionResult.submission_type.replace('_', ' ')}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 text-center">
            <div className="text-xs font-semibold text-blue-600">Physics</div>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
              {submissionResult.physics_score} <span className="text-xs text-neutral-400 font-normal">/ 180</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-center">
            <div className="text-xs font-semibold text-amber-600">Chemistry</div>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
              {submissionResult.chemistry_score} <span className="text-xs text-neutral-400 font-normal">/ 180</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 text-center">
            <div className="text-xs font-semibold text-emerald-600">Botany</div>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
              {submissionResult.botany_score} <span className="text-xs text-neutral-400 font-normal">/ 180</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-900 text-center">
            <div className="text-xs font-semibold text-teal-600">Zoology</div>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
              {submissionResult.zoology_score} <span className="text-xs text-neutral-400 font-normal">/ 180</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
            <span className="text-neutral-500">Accuracy</span>
            <div className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5">{submissionResult.accuracy}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
            <span className="text-neutral-500">Time Taken</span>
            <div className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5">
              {formatTime(submissionResult.time_taken_seconds)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
            <span className="text-neutral-500">Proctoring Violations</span>
            <div className={`text-lg font-bold mt-0.5 ${submissionResult.violation_count > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
              {submissionResult.violation_count} flags
            </div>
          </div>
        </div>

        {/* Action Buttons & Review Toggle */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
          <button
            onClick={() => setShowReview(!showReview)}
            className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm text-center transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <BookOpen className="w-4 h-4" />
            {showReview ? 'Hide Question Solutions' : 'Review All 180 Answers & Solutions'}
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm text-center transition-colors"
          >
            Go to Student Dashboard
          </button>
          <button
            onClick={() => router.push('/mock-test')}
            className="flex-1 py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs sm:text-sm text-center transition-colors"
          >
            Mock Sets Roster
          </button>
        </div>

        {/* DETAILED QUESTION-BY-QUESTION SOLUTIONS REVIEW */}
        {showReview && (
          <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                Examination Answer Key & Step-by-Step Solutions
              </h2>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 text-xs">
                {(['all', 'incorrect', 'correct', 'unattempted'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setReviewFilter(f)}
                    className={`px-2.5 py-1 rounded-lg capitalize font-semibold transition-colors ${
                      reviewFilter === f
                        ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject Filters */}
            <div className="flex items-center gap-2 overflow-x-auto text-xs pb-1">
              {(['All', 'Physics', 'Chemistry', 'Botany', 'Zoology'] as const).map(subj => (
                <button
                  key={subj}
                  onClick={() => setReviewSubject(subj)}
                  className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-colors ${
                    reviewSubject === subj
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>

            {/* Questions List */}
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              {questions
                .map((q, idx) => ({ q, idx, userAns: answers[idx] }))
                .filter(({ q, userAns }) => {
                  if (reviewSubject !== 'All' && q.subject !== reviewSubject) return false;
                  if (reviewFilter === 'correct') return userAns === q.correct_option;
                  if (reviewFilter === 'incorrect') return userAns !== undefined && userAns !== q.correct_option;
                  if (reviewFilter === 'unattempted') return userAns === undefined;
                  return true;
                })
                .map(({ q, idx, userAns }) => {
                  const isAttempted = userAns !== undefined;
                  const isRight = isAttempted && userAns === q.correct_option;
                  const isWrong = isAttempted && !isRight;

                  return (
                    <div
                      key={q.id || idx}
                      className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-850 space-y-4"
                    >
                      <div className="flex items-center justify-between text-xs pb-2 border-b border-neutral-200 dark:border-neutral-700/60">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-neutral-900 dark:text-white font-mono">
                            Q {idx + 1}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                            {q.subject}
                          </span>
                          <span className="text-neutral-500 text-[11px]">
                            &bull; {q.chapter}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isRight && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> +4 Marks
                            </span>
                          )}
                          {isWrong && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> -1 Mark
                            </span>
                          )}
                          {!isAttempted && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">
                              0 Marks (Unattempted)
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(q)}
                            className="p-1 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                            title={bookmarkedIds[q.id] ? "Starred in Bookmarks" : "Star / Bookmark Question"}
                          >
                            <Star className={`w-3.5 h-3.5 ${bookmarkedIds[q.id] ? 'fill-amber-400 text-amber-400' : 'text-neutral-400'}`} />
                          </button>
                        </div>
                      </div>

                      {/* Question Text */}
                      <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100 leading-relaxed">
                        <MathText text={q.question_text} block />
                      </div>

                      {/* Options */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {q.options.map((opt, optIdx) => {
                          const isCorrectOpt = optIdx === q.correct_option;
                          const isUserChoice = optIdx === userAns;

                          let style = 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800';
                          if (isCorrectOpt) {
                            style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500';
                          } else if (isUserChoice && !isCorrectOpt) {
                            style = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-semibold ring-1 ring-red-500';
                          }

                          return (
                            <div
                              key={optIdx}
                              className={`p-3 rounded-xl border flex items-center justify-between ${style}`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-bold shrink-0">
                                  ({String.fromCharCode(65 + optIdx)})
                                </span>
                                <span>
                                  <MathText text={opt} />
                                </span>
                              </div>
                              {isCorrectOpt && (
                                <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded">
                                  Correct Key
                                </span>
                              )}
                              {isUserChoice && !isCorrectOpt && (
                                <span className="text-[10px] uppercase font-bold text-red-600 bg-red-100 dark:bg-red-900/60 px-1.5 py-0.5 rounded">
                                  Your Choice
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Detailed Solution */}
                      <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 space-y-1.5 text-xs">
                        <div className="font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                          NCERT Detailed Solution:
                        </div>
                        <div className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                          <MathText text={q.detailed_solution} block />
                        </div>
                      </div>

                      {/* Formula or Trick */}
                      {q.formula_or_trick && (
                        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                          <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            Shortcut Formula / Revision Mnemonic:
                          </div>
                          <div>
                            <MathText text={q.formula_or_trick} block />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // SCREEN 3: PROCTORED EXAM HALL (ACTIVE EXAM)
  if (!currentQ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-neutral-100 dark:bg-[#0c0d0e] flex flex-col select-none overflow-hidden"
    >
      {/* PROCTORING OVERLAY IF FULLSCREEN IS EXITED OR INFRACTION TRIGGERED */}
      {(!isFullscreen || proctoringAlert) && (
        <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white dark:bg-neutral-900 rounded-2xl border-2 border-amber-500 p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>

            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
              Anti-Cheating Proctoring Notice
            </h3>

            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {proctoringAlert || 'Fullscreen mode exited. The test timer is running. Re-enter fullscreen immediately to continue.'}
            </p>

            <div className="text-xs font-semibold text-amber-600">
              Total Infractions: {violations} of 3 Strikes
            </div>

            <button
              onClick={handleReenterFullscreen}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2"
            >
              <Maximize className="w-4 h-4" />
              Re-enter Fullscreen & Resume
            </button>
          </div>
        </div>
      )}

      {/* TOP BAR: EXAM HEADER & 3-HOUR TIMER */}
      <header className="h-14 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 flex items-center justify-between shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="font-extrabold text-sm text-neutral-900 dark:text-white flex items-center gap-1.5">
            NEET UG Mock &bull; Set #{setId}
          </span>
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
            <span>Candidate:</span>
            <strong className="text-neutral-800 dark:text-neutral-200">{user?.full_name || 'Aarav Sharma'}</strong>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono font-bold text-sm ${
            timeRemaining < 900
              ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 animate-pulse'
              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
          }`}>
            <Clock className="w-4 h-4" />
            <span>Time Left: {formatTime(timeRemaining)}</span>
          </div>

          <div className={`hidden md:flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded ${
            violations === 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
            violations === 1 ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
            'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
          }`}>
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Strikes: {violations}/3</span>
          </div>
        </div>
      </header>

      {/* SECTION TABS ROW */}
      <div className="bg-neutral-50 dark:bg-neutral-850 border-b border-neutral-200 dark:border-neutral-800 px-4 py-2 flex items-center justify-between overflow-x-auto text-xs shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-neutral-400 uppercase text-[10px]">Sections:</span>
          {(['Physics', 'Chemistry', 'Botany', 'Zoology'] as const).map(sec => {
            const range = sectionIndices[sec];
            let ansCount = 0;
            for (let i = range.start; i <= range.end; i++) {
              if (answers[i] !== undefined) ansCount++;
            }

            return (
              <button
                key={sec}
                onClick={() => {
                  setCurrentSection(sec);
                  handleJumpToQuestion(range.start);
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                  currentSection === sec
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs'
                    : 'bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200'
                }`}
              >
                <span>{sec}</span>
                <span className="text-[10px] px-1 py-0.2 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200">
                  {ansCount}/45
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-[11px] text-neutral-500 font-mono hidden lg:block">
          Q {currentIndex + 1} of {questions.length} (+4, -1, 0)
        </div>
      </div>

      {/* MAIN TWO-COLUMN BODY */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT / CENTER: QUESTION AREA */}
        <div className="flex-1 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto">
          
          <div className="max-w-3xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-neutral-900 dark:text-white">
                  Question No. {currentIndex + 1}
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-semibold">
                  {currentQ.subject}
                </span>
                <span className="text-neutral-400">
                  &bull; {currentQ.chapter}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-emerald-600 font-bold">+4</span>
                  <span className="text-neutral-300">|</span>
                  <span className="text-red-500 font-bold">-1</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleBookmark(currentQ)}
                  className="p-1 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  title={bookmarkedIds[currentQ.id] ? "Starred in Bookmarks" : "Star / Bookmark Question"}
                >
                  <Star className={`w-3.5 h-3.5 ${bookmarkedIds[currentQ.id] ? 'fill-amber-400 text-amber-400' : 'text-neutral-400'}`} />
                </button>
              </div>
            </div>

            <div className="text-sm sm:text-base font-medium text-neutral-900 dark:text-neutral-100 leading-relaxed">
              <MathText text={currentQ.question_text} block />
            </div>

            <div className="space-y-3 pt-2">
              {currentQ.options.map((opt, optIdx) => (
                <label
                  key={optIdx}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`flex items-start gap-3.5 p-3.5 sm:p-4 min-h-[48px] sm:min-h-[52px] rounded-xl border cursor-pointer text-xs sm:text-sm transition-all active:scale-[0.99] ${
                    userOption === optIdx
                      ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold ring-2 ring-emerald-500'
                      : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800/60 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${currentIndex}`}
                    checked={userOption === optIdx}
                    onChange={() => handleSelectOption(optIdx)}
                    className="mt-1 text-emerald-600 focus:ring-emerald-500 shrink-0"
                  />
                  <span className="font-bold shrink-0 text-sm">({String.fromCharCode(65 + optIdx)})</span>
                  <span className="leading-relaxed">
                    <MathText text={opt} />
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* QUESTION ACTION CONTROLS */}
          <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={handleMarkForReviewAndNext}
                className="px-3.5 py-2 rounded-lg bg-purple-100 dark:bg-purple-950/60 hover:bg-purple-200 text-purple-900 dark:text-purple-300 font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Flag className="w-3.5 h-3.5" />
                Mark for Review & Next
              </button>

              <button
                onClick={handleClearResponse}
                className="px-3.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Eraser className="w-3.5 h-3.5" />
                Clear Response
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentIndex === 0}
                onClick={() => handleJumpToQuestion(currentIndex - 1)}
                className="px-3.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 disabled:opacity-30 hover:bg-neutral-200 dark:hover:bg-neutral-800 font-semibold flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <button
                onClick={handleSaveAndNext}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                Save & Next
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: NTA QUESTION PALETTE (DESKTOP) */}
        <aside className="hidden md:flex md:w-80 bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 flex-col justify-between shrink-0">
          
          <div className="p-4 overflow-y-auto space-y-4">
            <div className="space-y-1.5 pb-3 border-b border-neutral-100 dark:border-neutral-800 text-[10px]">
              <div className="font-bold text-neutral-500 uppercase">Question Palette Status</div>
              <div className="grid grid-cols-2 gap-2 text-neutral-600 dark:text-neutral-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded bg-emerald-600 text-white font-bold flex items-center justify-center text-[9px]">{counts.answered}</span>
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded bg-red-500 text-white font-bold flex items-center justify-center text-[9px]">{counts.notAnswered}</span>
                  <span>Not Answered</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-bold flex items-center justify-center text-[9px]">{counts.notVisited}</span>
                  <span>Not Visited</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded bg-purple-600 text-white font-bold flex items-center justify-center text-[9px]">{counts.marked + counts.ansMarked}</span>
                  <span>Review</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2 text-neutral-800 dark:text-neutral-200">
                <span>{currentSection} Questions</span>
                <span className="text-[10px] text-neutral-400">Q {currentSectionRange.start + 1} - {currentSectionRange.end + 1}</span>
              </div>

              <div className="grid grid-cols-5 gap-1.5 max-h-64 overflow-y-auto pr-1">
                {Array.from({ length: 45 }).map((_, i) => {
                  const qIdx = currentSectionRange.start + i;
                  const st = statuses[qIdx] || 'not_visited';
                  const isCurrent = qIdx === currentIndex;

                  let colorStyle = 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300';
                  if (st === 'answered') colorStyle = 'bg-emerald-600 text-white';
                  else if (st === 'not_answered') colorStyle = 'bg-red-500 text-white';
                  else if (st === 'marked_review') colorStyle = 'bg-purple-600 text-white';
                  else if (st === 'answered_marked_review') colorStyle = 'bg-purple-700 text-white border-2 border-emerald-400';

                  return (
                    <button
                      key={qIdx}
                      onClick={() => handleJumpToQuestion(qIdx)}
                      className={`h-8 rounded font-mono font-bold text-xs flex items-center justify-center transition-all ${colorStyle} ${
                        isCurrent ? 'ring-2 ring-neutral-900 dark:ring-white scale-105' : ''
                      }`}
                    >
                      {qIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-850">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition-colors"
            >
              <Send className="w-4 h-4" />
              Submit NEET UG Exam
            </button>
          </div>
        </aside>
      </div>

      {/* MOBILE / TABLET FLOATING PALETTE TRIGGER BUTTON */}
      <div className="md:hidden fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setIsMobilePaletteOpen(true)}
          className="px-4 py-2.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold text-xs shadow-2xl flex items-center gap-2 border border-neutral-700/50 hover:scale-105 active:scale-95 transition-all"
        >
          <Layers className="w-4 h-4 text-emerald-500" />
          <span>Palette (180 Qs)</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-mono font-extrabold">
            {counts.answered}/180
          </span>
        </button>
      </div>

      {/* MOBILE / TABLET SLEEK BOTTOM SHEET PALETTE DRAWER */}
      {isMobilePaletteOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col justify-end">
          <div className="fixed inset-0" onClick={() => setIsMobilePaletteOpen(false)} />
          <div className="relative bg-white dark:bg-neutral-900 rounded-t-3xl border-t border-neutral-200 dark:border-neutral-800 p-5 max-h-[82vh] flex flex-col shadow-2xl z-10 space-y-4">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  NTA Question Palette (180 Questions)
                </h3>
              </div>
              <button
                onClick={() => setIsMobilePaletteOpen(false)}
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Section Switch Tabs */}
            <div className="grid grid-cols-4 gap-1.5">
              {(['Physics', 'Chemistry', 'Botany', 'Zoology'] as const).map(sec => {
                const range = sectionIndices[sec];
                let ansCount = 0;
                for (let i = range.start; i <= range.end; i++) {
                  if (answers[i] !== undefined) ansCount++;
                }

                return (
                  <button
                    key={sec}
                    onClick={() => {
                      setCurrentSection(sec);
                    }}
                    className={`py-1.5 px-2 rounded-lg text-center font-semibold text-xs transition-all ${
                      currentSection === sec
                        ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    <div>{sec.slice(0, 4)}</div>
                    <div className="text-[10px] opacity-75">{ansCount}/45</div>
                  </button>
                );
              })}
            </div>

            {/* Palette Status Legend */}
            <div className="grid grid-cols-4 gap-1 text-[10px] text-center bg-neutral-50 dark:bg-neutral-800/60 p-2 rounded-xl border border-neutral-200 dark:border-neutral-700/60">
              <div>
                <span className="inline-block w-4 h-4 rounded bg-emerald-600 text-white font-bold leading-4">{counts.answered}</span>
                <div className="text-neutral-500 text-[9px] mt-0.5">Ans</div>
              </div>
              <div>
                <span className="inline-block w-4 h-4 rounded bg-red-500 text-white font-bold leading-4">{counts.notAnswered}</span>
                <div className="text-neutral-500 text-[9px] mt-0.5">Not Ans</div>
              </div>
              <div>
                <span className="inline-block w-4 h-4 rounded bg-purple-600 text-white font-bold leading-4">{counts.marked + counts.ansMarked}</span>
                <div className="text-neutral-500 text-[9px] mt-0.5">Review</div>
              </div>
              <div>
                <span className="inline-block w-4 h-4 rounded bg-neutral-300 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-bold leading-4">{counts.notVisited}</span>
                <div className="text-neutral-500 text-[9px] mt-0.5">Left</div>
              </div>
            </div>

            {/* 45-Question Grid */}
            <div className="overflow-y-auto max-h-[35vh]">
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: 45 }).map((_, i) => {
                  const qIdx = currentSectionRange.start + i;
                  const st = statuses[qIdx] || 'not_visited';
                  const isCurrent = qIdx === currentIndex;

                  let colorStyle = 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300';
                  if (st === 'answered') colorStyle = 'bg-emerald-600 text-white';
                  else if (st === 'not_answered') colorStyle = 'bg-red-500 text-white';
                  else if (st === 'marked_review') colorStyle = 'bg-purple-600 text-white';
                  else if (st === 'answered_marked_review') colorStyle = 'bg-purple-700 text-white border-2 border-emerald-400';

                  return (
                    <button
                      key={qIdx}
                      onClick={() => {
                        handleJumpToQuestion(qIdx);
                        setIsMobilePaletteOpen(false);
                      }}
                      className={`h-9 rounded-lg font-mono font-bold text-xs flex items-center justify-center transition-all ${colorStyle} ${
                        isCurrent ? 'ring-2 ring-neutral-900 dark:ring-white scale-105' : ''
                      }`}
                    >
                      {qIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Button Inside Drawer */}
            <div className="pt-2">
              <button
                onClick={() => {
                  setIsMobilePaletteOpen(false);
                  setShowSubmitModal(true);
                }}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
              >
                <Send className="w-4 h-4" />
                Submit NEET UG Exam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION SUBMISSION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 space-y-5 shadow-2xl">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Confirm Final Examination Submission
            </h3>

            <div className="space-y-2 text-xs bg-neutral-50 dark:bg-neutral-800 p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 font-mono">
              <div className="flex justify-between">
                <span>Total Questions:</span>
                <strong>{questions.length}</strong>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Answered:</span>
                <strong>{counts.answered}</strong>
              </div>
              <div className="flex justify-between text-red-500">
                <span>Not Answered:</span>
                <strong>{counts.notAnswered}</strong>
              </div>
              <div className="flex justify-between text-purple-600">
                <span>Marked for Review:</span>
                <strong>{counts.marked + counts.ansMarked}</strong>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Not Visited:</span>
                <strong>{counts.notVisited}</strong>
              </div>
            </div>

            <p className="text-xs text-neutral-500 leading-relaxed">
              Are you sure you want to finalize your attempt? Once submitted, your answers cannot be altered and the scorecard will be saved permanently to your profile in Supabase.
            </p>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Continue Test
              </button>
              <button
                onClick={() => handleFinalSubmit('manual')}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs"
              >
                Yes, Submit Exam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
