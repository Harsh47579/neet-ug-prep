'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Question, Subject } from '@/types/database';
import { MathText } from '@/components/MathText';
import { toggleQuestionBookmark, fetchUserBookmarks } from '@/lib/questionService';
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
  Flame,
} from 'lucide-react';

type QuestionStatus = 'not_visited' | 'not_answered' | 'answered' | 'marked_review' | 'answered_marked_review';

export default function ProctoredExamRoomPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const testId = params?.testId as string;

  // Exam States
  const [test, setTest] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Proctoring States
  const [violations, setViolations] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [proctoringAlert, setProctoringAlert] = useState<string | null>(null);

  // Time Remaining (default 180 mins = 10,800 seconds)
  const [timeRemaining, setTimeRemaining] = useState(180 * 60);

  // Navigation & Responses
  const [currentSection, setCurrentSection] = useState<Subject>('Physics');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [statuses, setStatuses] = useState<Record<number, QuestionStatus>>({});
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>({});

  // Review Filter States
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'correct' | 'unattempted'>('all');
  const [reviewSubject, setReviewSubject] = useState<Subject | 'All'>('All');

  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Fetch Assigned Test and Questions
  useEffect(() => {
    async function loadTest() {
      if (!testId || !user?.id) return;
      setIsLoading(true);
      setLoadError(null);

      try {
        const res = await fetch(`/api/proctored-test?testId=${encodeURIComponent(testId)}&userId=${encodeURIComponent(user.id)}`);
        const json = await res.json();

        if (json.success && json.test && Array.isArray(json.questions)) {
          setTest(json.test);
          setQuestions(json.questions);

          // If student had previous in_progress state or saved answers
          if (json.assignment) {
            setViolations(json.assignment.tab_switches || 0);
            if (json.assignment.answers && typeof json.assignment.answers === 'object') {
              setAnswers(json.assignment.answers);
            }
            if (json.assignment.status === 'submitted' || json.assignment.status === 'auto_submitted_violation') {
              setIsSubmitted(true);
              setSubmissionResult({
                score: json.assignment.score || 0,
                maxScore: 720,
              });
            } else if (json.assignment.status === 'in_progress') {
              // Seamlessly resume in-progress proctored test across browser refresh
              const durationSecs = (json.test.duration_minutes || 180) * 60;
              if (json.assignment.started_at) {
                const elapsed = Math.floor((Date.now() - new Date(json.assignment.started_at).getTime()) / 1000);
                const rem = Math.max(0, durationSecs - elapsed);
                setTimeRemaining(rem);
              }
              setHasStarted(true);
            }
          }

          // Initialize Question Statuses
          const initialStatus: Record<number, QuestionStatus> = {};
          json.questions.forEach((_: any, idx: number) => {
            if (json.assignment?.answers?.[idx] !== undefined) {
              initialStatus[idx] = 'answered';
            } else {
              initialStatus[idx] = idx === 0 ? 'not_answered' : 'not_visited';
            }
          });
          setStatuses(initialStatus);

          const durationSecs = (json.test.duration_minutes || 180) * 60;
          setTimeRemaining(durationSecs);
        } else {
          setLoadError(json.error || 'Failed to load assigned test.');
        }
      } catch (err: any) {
        setLoadError(err.message || 'Error connecting to exam server.');
      } finally {
        setIsLoading(false);
      }
    }

    loadTest();
  }, [testId, user?.id]);

  // Load Bookmarks for user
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
      } catch (e) {}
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

  // Section Index Ranges (45 Questions Each)
  const sectionIndices = useMemo(() => ({
    Physics: { start: 0, end: 44 },
    Chemistry: { start: 45, end: 89 },
    Botany: { start: 90, end: 134 },
    Zoology: { start: 135, end: 179 },
  }), []);

  const currentSectionRange = sectionIndices[currentSection];

  // Auto-Save Answers to Supabase every 30 seconds
  useEffect(() => {
    if (!hasStarted || isSubmitted) return;

    const interval = setInterval(() => {
      fetch('/api/proctored-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync_answers',
          testId,
          userId: user?.id,
          answers,
        }),
      }).catch(() => {});
    }, 30000);

    return () => clearInterval(interval);
  }, [hasStarted, isSubmitted, testId, user?.id, answers]);

  // Handle Final Exam Submit
  const handleFinalSubmit = useCallback(async (reason = 'manual') => {
    if (isSubmitted || isSubmitting) return;
    setIsSubmitting(true);

    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (e) {}

    try {
      const res = await fetch('/api/proctored-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit',
          testId,
          userId: user?.id,
          answers,
          reason,
        }),
      });

      const json = await res.json();
      if (json.success && json.result) {
        setSubmissionResult(json.result);
        setIsSubmitted(true);
        setShowSubmitModal(false);
      }
    } catch (err) {
      console.error('Final submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitted, isSubmitting, testId, user?.id, answers]);

  // Handle Proctoring Violation (3-Strike System)
  const recordViolation = useCallback(async (reasonText: string) => {
    if (!hasStarted || isSubmitted) return;

    try {
      const res = await fetch('/api/proctored-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'tab_switch',
          testId,
          userId: user?.id,
          reason: reasonText,
        }),
      });

      const json = await res.json();
      if (json.success) {
        const newCount = json.tab_switches || (violations + 1);
        setViolations(newCount);

        if (json.autoTerminated || newCount >= 3) {
          setProctoringAlert('3RD STRIKE DETECTED: Exam is auto-terminated immediately due to repeated proctoring infractions.');
          setTimeout(() => {
            handleFinalSubmit('proctoring_violation');
          }, 1500);
        } else {
          setProctoringAlert(`PROCTORING WARNING (Strike ${newCount} of 3): ${reasonText}. A 3rd infraction will immediately terminate your exam!`);
        }
      }
    } catch (e) {
      setViolations(prev => prev + 1);
    }
  }, [hasStarted, isSubmitted, testId, user?.id, violations, handleFinalSubmit]);

  // Proctoring Listeners: Fullscreen, Tab Switch, Window Blur, Right-Click, Copy/Paste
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
        recordViolation('Tab switched or browser minimized');
      }
    };

    const handleWindowBlur = () => {
      recordViolation('Focus lost (clicked outside proctored window)');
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
        recordViolation('Forbidden developer tools/shortcut key pressed');
        return false;
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleClipboard);
    document.addEventListener('paste', handleClipboard);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleClipboard);
      document.removeEventListener('paste', handleClipboard);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [hasStarted, isSubmitted, recordViolation]);

  // Countdown Timer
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

  // Start Fullscreen Exam
  const handleStartExam = async () => {
    try {
      if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch (e) {
      console.warn('Fullscreen bypassed:', e);
    }

    setIsFullscreen(true);
    setHasStarted(true);

    fetch('/api/proctored-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'start',
        testId,
        userId: user?.id,
      }),
    }).catch(() => {});
  };

  const handleReenterFullscreen = async () => {
    try {
      if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch (e) {}
    setIsFullscreen(true);
    setProctoringAlert(null);
  };

  // Option selection
  const handleSelectOption = (optIndex: number) => {
    setAnswers(prev => ({ ...prev, [currentIndex]: optIndex }));
    setStatuses(prev => ({ ...prev, [currentIndex]: 'answered' }));
  };

  const handleClearResponse = () => {
    setAnswers(prev => {
      const copy = { ...prev };
      delete copy[currentIndex];
      return copy;
    });
    setStatuses(prev => ({ ...prev, [currentIndex]: 'not_answered' }));
  };

  const handleMarkForReviewAndNext = () => {
    const isAns = answers[currentIndex] !== undefined;
    setStatuses(prev => ({
      ...prev,
      [currentIndex]: isAns ? 'answered_marked_review' : 'marked_review',
    }));
    handleNextQuestion();
  };

  const handleSaveAndNext = () => {
    if (answers[currentIndex] === undefined) {
      setStatuses(prev => ({ ...prev, [currentIndex]: 'not_answered' }));
    }
    handleNextQuestion();
  };

  const handleNextQuestion = () => {
    if (currentIndex < (questions.length || 180) - 1) {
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

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);

      if (prevIdx < 45) setCurrentSection('Physics');
      else if (prevIdx < 90) setCurrentSection('Chemistry');
      else if (prevIdx < 135) setCurrentSection('Botany');
      else setCurrentSection('Zoology');
    }
  };

  const handleJumpToQuestion = (targetIdx: number) => {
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

  // Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-white">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold">Preparing Secure Proctored Examination Hall...</p>
        </div>
      </div>
    );
  }

  // Error Screen
  if (loadError || !test) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white dark:bg-neutral-900 rounded-2xl border border-red-200 dark:border-red-900 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <X className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Exam Access Blocked</h2>
        <p className="text-xs text-neutral-500">
          {loadError || 'This proctored test has either expired, was deleted, or you are not an assigned student.'}
        </p>
        <button
          onClick={() => router.push('/dashboard')}
          className="px-4 py-2 bg-neutral-900 text-white rounded-lg text-xs font-semibold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  // SCREEN 1: PRE-EXAM PROTOCOL
  if (!hasStarted && !isSubmitted) {
    return (
      <div ref={containerRef} className="max-w-3xl mx-auto my-12 p-6 sm:p-8 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-md">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-neutral-900 dark:text-white">
            {test.title}
          </h1>
          <p className="text-xs text-neutral-500">
            Total Marks: 720 &bull; Duration: {test.duration_minutes || 180} Minutes &bull; 180 Questions (45 Physics, 45 Chemistry, 45 Botany, 45 Zoology)
          </p>
        </div>

        <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 text-xs space-y-2.5">
          <div className="font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Mandatory NTA Code of Conduct & Strict Proctoring Rules:
          </div>
          <ul className="list-disc list-inside space-y-1.5 text-neutral-600 dark:text-neutral-300">
            <li><strong>Mandatory Fullscreen:</strong> Exiting fullscreen triggers an anti-cheating warning infraction.</li>
            <li><strong>3-Strike Auto-Termination:</strong> Any tab switch, window minimization, or secondary screen click is logged in real time. On the <strong>3rd strike</strong>, the exam auto-terminates and submits automatically.</li>
            <li><strong>Disabled Inputs:</strong> Right-click, inspect element (DevTools), copy/paste, and text selection are locked.</li>
            <li><strong>Marking Scheme:</strong> <span className="text-emerald-600 font-bold">+4</span> for correct answers, <span className="text-red-500 font-bold">-1</span> for incorrect, and <span className="font-bold">0</span> for unattempted.</li>
            <li><strong>Autosave:</strong> Answers are safely auto-synced to Supabase every 30 seconds.</li>
          </ul>
        </div>

        <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-between text-xs">
          <div>
            <div className="font-bold text-indigo-900 dark:text-indigo-200">Candidate Identity Verified:</div>
            <div className="text-neutral-500">{user?.full_name} ({user?.email})</div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Launch
          </span>
        </div>

        <button
          onClick={handleStartExam}
          className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/25 transition-all"
        >
          <Maximize className="w-5 h-5" />
          <span>Enter Fullscreen & Launch 3-Hour Exam</span>
        </button>
      </div>
    );
  }

  // SCREEN 3: SCORECARD & STEP-BY-STEP REVIEW
  if (isSubmitted && submissionResult) {
    return (
      <div className="max-w-4xl mx-auto my-10 p-6 sm:p-8 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-6">
        <div className="text-center space-y-2 pb-6 border-b border-neutral-200 dark:border-neutral-800">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
            <Award className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 dark:text-white">
            Official NTA Proctored Exam Scorecard
          </h1>
          <p className="text-xs text-neutral-500">
            {test.title} &bull; Candidate: {user?.full_name} ({user?.email})
          </p>
        </div>

        {/* Violations notice if any */}
        {violations > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>Recorded {violations} tab-switch / focus-loss infractions during this session.</span>
          </div>
        )}

        {/* Big Score Display */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
            <div className="text-[11px] font-semibold text-neutral-500 uppercase">NEET Score</div>
            <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
              {submissionResult.score} <span className="text-sm font-normal text-neutral-400">/ 720</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <div className="text-[11px] font-semibold text-neutral-500 uppercase">Accuracy</div>
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {submissionResult.accuracy || 0}%
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <div className="text-[11px] font-semibold text-neutral-500 uppercase">Correct Solves</div>
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {submissionResult.correct || 0}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
            <div className="text-[11px] font-semibold text-neutral-500 uppercase">Incorrect Solves</div>
            <div className="text-3xl font-black text-rose-600 dark:text-rose-400 mt-1">
              {submissionResult.incorrect || 0}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm text-center transition-colors"
          >
            Go to Student Dashboard
          </button>
          <button
            onClick={() => router.push('/mistakes')}
            className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm text-center transition-colors"
          >
            Review Mistake Notebook
          </button>
        </div>

        {/* Step-by-Step Question Review */}
        <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Examination Answer Key & NCERT Solutions
            </h2>

            {/* Filter buttons */}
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

          {/* Subject Filter */}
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

          {/* Questions review list */}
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

                    <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100 leading-relaxed">
                      <MathText text={q.question_text} block />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, optIdx) => {
                        const isCorrectOpt = optIdx === q.correct_option;
                        const isUserChoice = userAns === optIdx;

                        let style = 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200';
                        if (isCorrectOpt) {
                          style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold ring-1 ring-emerald-500';
                        } else if (isUserChoice && !isCorrectOpt) {
                          style = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-bold ring-1 ring-red-500';
                        }

                        return (
                          <div key={optIdx} className={`p-3 rounded-xl border flex items-start gap-2 ${style}`}>
                            <span className="font-bold shrink-0">({String.fromCharCode(65 + optIdx)})</span>
                            <span className="leading-relaxed">
                              <MathText text={opt} />
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700/60 text-xs space-y-1.5">
                      <span className="font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                        NCERT Explanation:
                      </span>
                      <div className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                        <MathText text={q.detailed_solution} block />
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 2: ACTIVE PROCTORED EXAM (180 QUESTIONS)
  const currentQ = questions[currentIndex] || questions[0];
  const userOption = answers[currentIndex];

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-100 dark:bg-[#0b0c0e] flex flex-col select-none">
      
      {/* Proctoring Infraction Modal */}
      {proctoringAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 p-6 rounded-2xl border-2 border-red-500 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-950/80 text-red-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-red-600 dark:text-red-400">
              ANTI-CHEATING INFRACTION!
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 font-medium leading-relaxed">
              {proctoringAlert}
            </p>
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-xs font-mono font-bold text-red-700 dark:text-red-300">
              Infractions Recorded: {violations} / 3 Strikes
            </div>
            <button
              onClick={handleReenterFullscreen}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-colors"
            >
              Resume Fullscreen Exam
            </button>
          </div>
        </div>
      )}

      {/* TOP STATUS BAR */}
      <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 sm:px-6 py-2.5 flex items-center justify-between shadow-xs sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            NTA
          </div>
          <div>
            <div className="font-extrabold text-xs sm:text-sm text-neutral-900 dark:text-white truncate max-w-[200px] sm:max-w-md">
              {test.title}
            </div>
            <div className="text-[10px] text-neutral-400 font-medium">
              Candidate: {user?.full_name} &bull; Marks: 720
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Strikes Counter */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-[11px] font-bold text-amber-700 dark:text-amber-300">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Strikes: {violations}/3</span>
          </div>

          {/* Countdown Timer */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-mono font-bold text-xs sm:text-sm shadow-xs">
            <Clock className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
            <span>{formatTime(timeRemaining)}</span>
          </div>

          {/* Submit Test Button */}
          <button
            onClick={() => setShowSubmitModal(true)}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition-colors"
          >
            Submit Test
          </button>
        </div>
      </header>

      {/* SECTION TABS BAR */}
      <div className="bg-neutral-50 dark:bg-neutral-850 border-b border-neutral-200 dark:border-neutral-800 px-4 sm:px-6 py-2 flex items-center justify-between text-xs overflow-x-auto">
        <div className="flex items-center gap-1.5">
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
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                  currentSection === sec
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs'
                    : 'bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100'
                }`}
              >
                <span>{sec}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-neutral-200/60 dark:bg-neutral-700 font-mono">
                  {ansCount}/45
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-[11px] font-mono text-neutral-500 shrink-0 hidden sm:block">
          Question {currentIndex + 1} of {questions.length} (+4, -1, 0)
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

          {/* BOTTOM CONTROLS */}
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
                className="px-3.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Eraser className="w-3.5 h-3.5" />
                Clear Response
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevQuestion}
                disabled={currentIndex === 0}
                className="px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 disabled:opacity-40 text-neutral-700 dark:text-neutral-300 font-semibold flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>
              <button
                onClick={handleSaveAndNext}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 shadow-xs transition-colors"
              >
                <span>Save & Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: NTA QUESTION PALETTE */}
        <aside className="w-full md:w-80 border-t md:border-t-0 md:border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <span className="font-bold text-neutral-900 dark:text-white uppercase tracking-wider text-[11px]">
                NTA Question Palette
              </span>
              <span className="text-[11px] text-neutral-400 font-mono">
                {counts.answered}/180 Solved
              </span>
            </div>

            {/* Status Legend */}
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">{counts.answered}</span>
                <span className="text-neutral-600 dark:text-neutral-300">Answered</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{counts.notAnswered}</span>
                <span className="text-neutral-600 dark:text-neutral-300">Not Answered</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-purple-600 text-white text-[10px] font-bold flex items-center justify-center">{counts.marked + counts.ansMarked}</span>
                <span className="text-neutral-600 dark:text-neutral-300">Marked Review</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-bold flex items-center justify-center">{counts.notVisited}</span>
                <span className="text-neutral-600 dark:text-neutral-300">Not Visited</span>
              </div>
            </div>

            {/* 45 Questions in Active Section */}
            <div className="pt-2">
              <div className="text-[11px] font-bold text-neutral-400 mb-2">
                Section: {currentSection} (Q{currentSectionRange.start + 1} &ndash; Q{currentSectionRange.end + 1})
              </div>
              <div className="grid grid-cols-6 gap-1.5 max-h-[35vh] overflow-y-auto pr-1">
                {Array.from({ length: 45 }).map((_, i) => {
                  const qIdx = currentSectionRange.start + i;
                  const st = statuses[qIdx] || 'not_visited';
                  const isCurrent = qIdx === currentIndex;

                  let style = 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300';
                  if (st === 'answered') style = 'bg-emerald-600 text-white font-bold';
                  else if (st === 'not_answered') style = 'bg-red-500 text-white font-bold';
                  else if (st === 'marked_review') style = 'bg-purple-600 text-white font-bold';
                  else if (st === 'answered_marked_review') style = 'bg-purple-700 text-white font-bold ring-1 ring-emerald-400';

                  return (
                    <button
                      key={qIdx}
                      onClick={() => handleJumpToQuestion(qIdx)}
                      className={`h-8 rounded-lg font-mono text-xs flex items-center justify-center transition-all ${style} ${
                        isCurrent ? 'ring-2 ring-indigo-500 scale-105' : ''
                      }`}
                    >
                      {qIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Submit Full Examination</span>
          </button>
        </aside>
      </div>

      {/* CONFIRM SUBMIT MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-indigo-600" />
                Submit Examination?
              </h3>
              <button onClick={() => setShowSubmitModal(false)}>
                <X className="w-4 h-4 text-neutral-400 hover:text-neutral-600" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <div className="text-neutral-500 text-[10px]">Answered</div>
                <div className="font-bold text-lg text-emerald-600">{counts.answered}</div>
              </div>
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800">
                <div className="text-neutral-500 text-[10px]">Unanswered</div>
                <div className="font-bold text-lg text-red-600">{counts.notAnswered + counts.notVisited}</div>
              </div>
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Are you sure you want to finalize and submit? You will immediately see your official score (/720), accuracy, and step-by-step NCERT solutions.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Resume Exam
              </button>
              <button
                onClick={() => handleFinalSubmit('manual')}
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Yes, Submit Final Score'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
