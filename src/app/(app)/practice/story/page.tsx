'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Subject, Difficulty, Question } from '@/types/database';
import { useAuth } from '@/context/AuthContext';
import { 
  fetchQuestions, 
  fetchChaptersForSubject, 
  recordQuestionAttempt, 
  toggleQuestionBookmark, 
  fetchUserPracticeAttempts, 
  fetchUserBookmarks,
  getLocalPracticeAttempts,
  getPracticeSessionState,
  savePracticeSessionState,
  clearPracticeSessionState,
} from '@/lib/questionService';
import { MathText } from '@/components/MathText';
import { ResetPracticeModal } from '@/components/ResetPracticeModal';
import { 
  Stethoscope, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  RotateCcw,
  Sparkles,
  Database,
  BookmarkCheck,
  FileQuestion,
  Star,
  Check
} from 'lucide-react';

export default function StoryPracticePage() {
  const { user } = useAuth();

  // Filters
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [selectedChapter, setSelectedChapter] = useState<string>('All Chapters');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'All'>('All');
  const [pyqOnly, setPyqOnly] = useState<boolean>(false);

  // Chapters list
  const [availableChapters, setAvailableChapters] = useState<string[]>(['All Chapters']);

  // Questions & Session state
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Reset Modal & notification
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetNotification, setResetNotification] = useState<string | null>(null);

  // Live session score
  const [score, setScore] = useState({ correct: 0, attempted: 0, netMarks: 0 });

  // Target index for restoring saved question index on refresh
  const targetIndexRef = useRef<number | null>(null);
  const isFirstMount = useRef(true);
  const prevSubjectRef = useRef<Subject | 'All'>('All');

  // 1. Restore saved session state & pre-hydrate attempts from localStorage on mount
  useEffect(() => {
    const saved = getPracticeSessionState(user?.id, 'story');
    if (saved) {
      if (saved.selectedSubject) {
        setSelectedSubject(saved.selectedSubject);
        prevSubjectRef.current = saved.selectedSubject;
      }
      if (saved.selectedChapter) setSelectedChapter(saved.selectedChapter);
      if (saved.selectedDifficulty) setSelectedDifficulty(saved.selectedDifficulty);
      if (saved.pyqOnly !== undefined) setPyqOnly(saved.pyqOnly);
      if (saved.page) setPage(saved.page);
      if (saved.currentIndex !== undefined) targetIndexRef.current = saved.currentIndex;
    }

    // Pre-hydrate attempts from localStorage immediately for zero-lag reload recovery
    const localAttempts = getLocalPracticeAttempts(user?.id);
    if (localAttempts && Object.keys(localAttempts).length > 0) {
      const preOpts: Record<string, number> = {};
      let att = 0;
      let corr = 0;
      Object.entries(localAttempts).forEach(([qid, item]) => {
        preOpts[qid] = item.selected_option;
        att++;
        if (item.is_correct) corr++;
      });
      setSelectedOptions(prev => ({ ...preOpts, ...prev }));
      setScore({
        attempted: att,
        correct: corr,
        netMarks: (corr * 4) - ((att - corr) * 1),
      });
    }
  }, [user?.id]);

  // 2. Persist active session state to localStorage whenever filters or index change
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    savePracticeSessionState(user?.id, 'story', {
      selectedSubject,
      selectedChapter,
      selectedDifficulty,
      pyqOnly,
      page,
      currentIndex,
    });
  }, [selectedSubject, selectedChapter, selectedDifficulty, pyqOnly, page, currentIndex, user?.id]);

  // Load dynamic chapters when subject changes
  useEffect(() => {
    async function loadChapters() {
      const chaps = await fetchChaptersForSubject(selectedSubject);
      setAvailableChapters(chaps);
      if (prevSubjectRef.current !== selectedSubject) {
        prevSubjectRef.current = selectedSubject;
        setSelectedChapter('All Chapters');
        setPage(1);
        setCurrentIndex(0);
      }
    }
    loadChapters();
  }, [selectedSubject]);

  const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>({});

  // Load questions matching all filters (strictly story_based scenarios, limit 20 per page for ultra-fast mobile loading)
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const res = await fetchQuestions({
        mode_type: 'story_based', // STRICT SEPARATION: Only authentic scenario, A-R & cases
        subject: selectedSubject,
        chapter: selectedChapter,
        difficulty: selectedDifficulty,
        is_pyq: pyqOnly ? true : 'all',
        page,
        pageSize: 20, // Lightweight mobile query pagination
      });
      setQuestions(res.questions);
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.totalCount || 0);

      // Restore saved question index or maintain current index within page
      if (targetIndexRef.current !== null && targetIndexRef.current < res.questions.length) {
        setCurrentIndex(targetIndexRef.current);
        targetIndexRef.current = null;
      } else {
        setCurrentIndex(prev => (prev < res.questions.length ? prev : 0));
      }

      // Fetch user's previous attempts for these questions if available
      if (res.questions.length > 0) {
        try {
          const qIds = res.questions.map(q => q.id);
          const attemptsRes = await fetchUserPracticeAttempts({
            userId: user?.id,
            questionIds: qIds,
          });
          if (attemptsRes?.success && Array.isArray(attemptsRes.attempts)) {
            const loadedOpts: Record<string, number> = {};
            let att = 0;
            let corr = 0;
            attemptsRes.attempts.forEach((a: any) => {
              loadedOpts[a.question_id] = Number(a.selected_option);
              att++;
              if (a.is_correct) corr++;
            });
            setSelectedOptions(prev => ({ ...prev, ...loadedOpts }));
            setScore({
              attempted: att,
              correct: corr,
              netMarks: (corr * 4) - ((att - corr) * 1),
            });
          }
        } catch (e) {
          console.warn('Error loading practice attempts:', e);
        }
      }

      setIsLoading(false);
    }
    loadData();
  }, [selectedSubject, selectedChapter, selectedDifficulty, pyqOnly, page, user?.id]);

  // Fetch existing bookmarks for the user
  useEffect(() => {
    async function loadUserBookmarks() {
      if (!user?.id) return;
      try {
        const { bookmarkedQuestionIds } = await fetchUserBookmarks(user.id);
        const map: Record<string, boolean> = {};
        bookmarkedQuestionIds.forEach(id => {
          map[id] = true;
        });
        setBookmarkedIds(map);
      } catch (e) {
        console.warn('Error loading user bookmarks:', e);
      }
    }
    loadUserBookmarks();
  }, [user?.id]);

  const currentQ = questions[currentIndex];
  const userChoice = currentQ ? selectedOptions[currentQ.id] : undefined;
  const isAnswered = userChoice !== undefined;
  const isCorrect = isAnswered && userChoice === currentQ?.correct_option;

  const handleToggleBookmark = async () => {
    if (!currentQ) return;
    const nextState = !bookmarkedIds[currentQ.id];
    setBookmarkedIds(prev => ({ ...prev, [currentQ.id]: nextState }));
    const res = await toggleQuestionBookmark({ userId: user?.id, question: currentQ });
    if (!res || res.success === false) {
      setBookmarkedIds(prev => ({ ...prev, [currentQ.id]: !nextState }));
    }
  };

  const handleSelectOption = async (optIndex: number) => {
    if (!currentQ || isAnswered) return;

    setSelectedOptions(prev => ({ ...prev, [currentQ.id]: optIndex }));

    const right = optIndex === currentQ.correct_option;
    setScore(prev => ({
      attempted: prev.attempted + 1,
      correct: right ? prev.correct + 1 : prev.correct,
      netMarks: prev.netMarks + (right ? 4 : -1),
    }));

    // Persist answer immediately to Supabase
    await recordQuestionAttempt({
      userId: user?.id,
      question: currentQ,
      selectedOption: optIndex,
      mode: 'story_based',
    });
  };

  const handleResetSession = () => {
    setSelectedOptions({});
    setScore({ correct: 0, attempted: 0, netMarks: 0 });
    setCurrentIndex(0);
  };

  const handleResetComplete = (scope: 'filter' | 'all', message: string) => {
    setSelectedOptions({});
    setScore({ correct: 0, attempted: 0, netMarks: 0 });
    setCurrentIndex(0);
    clearPracticeSessionState(user?.id, 'story');
    setResetNotification(message);
    setTimeout(() => {
      setResetNotification(null);
    }, 6000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-semibold border border-blue-300 dark:border-blue-800 flex items-center gap-1">
              <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
              Mode 2: Story, Assertion-Reason & Clinical Cases
            </span>
            <span className="text-xs text-neutral-400">
              Entire 1,800 Question Pool
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            NCERT Clinical Case Scenarios & Critical Deductions
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Master multi-step reasoning, pedigree analysis, and statement-based questions matching latest NTA trends.
          </p>
        </div>

        {/* Live Score Counter */}
        <div className="flex items-center gap-3 bg-white dark:bg-neutral-900 p-2.5 px-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xs text-xs">
          <div>
            <div className="text-[10px] text-neutral-400 uppercase font-semibold">Net Marks</div>
            <div className={`font-mono font-bold text-base ${score.netMarks >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {score.netMarks > 0 ? `+${score.netMarks}` : score.netMarks}
            </div>
          </div>
          <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-700" />
          <div>
            <div className="text-[10px] text-neutral-400 uppercase font-semibold">Accuracy</div>
            <div className="font-mono font-bold text-base text-neutral-900 dark:text-white">
              {score.attempted > 0 ? `${Math.round((score.correct / score.attempted) * 100)}%` : '0%'}
            </div>
          </div>
          <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-700" />
          <div>
            <div className="text-[10px] text-neutral-400 uppercase font-semibold">Solved</div>
            <div className="font-mono font-bold text-base text-neutral-900 dark:text-white">
              {score.correct}/{score.attempted}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-3">
        {/* Subject Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-neutral-400 font-semibold shrink-0">Subject:</span>
          {(['All', 'Botany', 'Zoology', 'Chemistry', 'Physics'] as const).map(subj => (
            <button
              key={subj}
              onClick={() => setSelectedSubject(subj)}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-colors ${
                selectedSubject === subj
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {/* Chapter, Difficulty & PYQ Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Dynamic Chapter Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 font-semibold">Chapter:</span>
              <select
                value={selectedChapter}
                onChange={e => setSelectedChapter(e.target.value)}
                className="max-w-[240px] px-2.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-medium focus:ring-2 focus:ring-blue-500 outline-none truncate"
              >
                {availableChapters.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 font-semibold">Difficulty:</span>
              <select
                value={selectedDifficulty}
                onChange={e => setSelectedDifficulty(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy (Conceptual)</option>
                <option value="Medium">Medium (Application)</option>
                <option value="Hard">Hard (Assertion-Reason)</option>
              </select>
            </div>

            {/* PYQ Toggle Button */}
            <button
              onClick={() => setPyqOnly(!pyqOnly)}
              className={`px-3 py-1.5 rounded-lg font-semibold border flex items-center gap-1.5 transition-colors ${
                pyqOnly
                  ? 'bg-blue-100 dark:bg-blue-950/60 border-blue-400 text-blue-900 dark:text-blue-200'
                  : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <BookmarkCheck className={`w-3.5 h-3.5 ${pyqOnly ? 'text-blue-600' : 'text-neutral-400'}`} />
              PYQ Only (2014–2025)
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/60 text-xs font-bold transition-all shadow-2xs hover:scale-[1.02] shrink-0"
              title="Reset practice attempts and re-solve"
            >
              <RotateCcw className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
              <span>Reset Progress</span>
            </button>

            <div className="text-neutral-500 font-mono text-[11px] shrink-0">
              {totalCount || questions.length} Scenarios Available
            </div>
          </div>
        </div>
      </div>

      {/* Reset Success Notice Banner */}
      {resetNotification && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold">{resetNotification}</span>
          </div>
          <button
            onClick={() => setResetNotification(null)}
            className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 p-0.5"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Question Card */}
      {isLoading ? (
        <div className="py-24 text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-xs text-neutral-500">Querying NCERT clinical cases...</p>
        </div>
      ) : questions.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
          <Database className="w-10 h-10 text-neutral-400 mx-auto opacity-50" />
          <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200">
            No Questions Match These Filters
          </h3>
          <p className="text-xs text-neutral-500 max-w-md mx-auto">
            Try switching to &quot;All Chapters&quot; or clearing filters to practice case studies across all subjects.
          </p>
          <button
            onClick={() => { setSelectedSubject('All'); setSelectedChapter('All Chapters'); setPyqOnly(false); setSelectedDifficulty('All'); }}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 shadow-xs space-y-6">
          
          {/* Top Question Metadata */}
          <div className="flex items-center justify-between text-xs pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold px-2.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 font-mono">
                Scenario {currentIndex + 1} of {questions.length}
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {currentQ.subject}
              </span>
              <span className="text-neutral-500 text-[11px]">
                &bull; {currentQ.chapter}
              </span>
              {currentQ.is_pyq && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                  {currentQ.pyq_year || 'NEET PYQ'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                currentQ.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                currentQ.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
              }`}>
                {currentQ.difficulty}
              </span>

              <button
                onClick={handleToggleBookmark}
                className="p-1 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                title={bookmarkedIds[currentQ.id] ? "Starred in Bookmarks" : "Star / Bookmark Question"}
              >
                <Star className={`w-3.5 h-3.5 ${bookmarkedIds[currentQ.id] ? 'fill-amber-400 text-amber-400' : 'text-neutral-400'}`} />
              </button>
            </div>
          </div>

          {/* Question Text with MathText */}
          <div className="text-base sm:text-lg font-medium text-neutral-900 dark:text-neutral-100 leading-relaxed bg-neutral-50/50 dark:bg-neutral-850 p-4 rounded-xl border border-neutral-100 dark:border-neutral-800">
            <MathText text={currentQ.question_text} block />
          </div>

          {/* Options Grid */}
          <div className="space-y-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = userChoice === idx;
              const isRightAnswer = isAnswered && idx === currentQ.correct_option;
              const isWrongChoice = isSelected && !isRightAnswer;

              let btnStyle = 'border-neutral-200 dark:border-neutral-700 hover:border-blue-500 bg-neutral-50 dark:bg-neutral-800/60';
              if (isRightAnswer) {
                btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold ring-2 ring-emerald-500';
              } else if (isWrongChoice) {
                btnStyle = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-semibold ring-2 ring-red-500';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isAnswered}
                  className={`w-full p-4 rounded-xl border text-left text-sm sm:text-base flex items-center justify-between transition-all ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-white dark:bg-neutral-700 border border-neutral-300 dark:border-neutral-600 flex items-center justify-center font-bold text-xs text-neutral-700 dark:text-neutral-200 shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-relaxed">
                      <MathText text={opt} />
                    </span>
                  </div>

                  {isRightAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {isWrongChoice && (
                    <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Detailed Solution (Visible Once Answered) */}
          {isAnswered && (
            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-2 text-xs sm:text-sm">
              <div className="font-bold flex items-center gap-1.5 text-blue-900 dark:text-blue-300">
                <BookOpen className="w-4 h-4 text-blue-600" />
                NCERT Deductive Reasoning & Clinical Explanation:
              </div>
              <div className="text-neutral-800 dark:text-neutral-200 leading-relaxed">
                <MathText text={currentQ.detailed_solution} block />
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="space-y-4 pt-6 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  if (currentIndex > 0) {
                    setCurrentIndex(prev => prev - 1);
                  } else if (page > 1) {
                    setPage(prev => prev - 1);
                  }
                }}
                disabled={currentIndex === 0 && page === 1}
                className="px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous Case
              </button>

              <div className="text-center">
                <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Case {(page - 1) * 20 + currentIndex + 1}
                </span>
                <span className="text-[11px] text-neutral-400"> of {totalCount}</span>
              </div>

              <button
                onClick={() => {
                  if (currentIndex < questions.length - 1) {
                    setCurrentIndex(prev => prev + 1);
                  } else if (page < totalPages) {
                    setPage(prev => prev + 1);
                  }
                }}
                disabled={currentIndex === questions.length - 1 && page === totalPages}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 shadow-xs transition-colors"
              >
                Next Case
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile / Tablet Batch Pagination Selector */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800/60 text-xs text-neutral-600 dark:text-neutral-300">
                <span className="text-[11px]">
                  Batch {page} of {totalPages} (20/batch)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage(prev => Math.max(1, prev - 1))}
                    className="px-2.5 py-1 rounded bg-white dark:bg-neutral-700 text-[11px] font-semibold disabled:opacity-40"
                  >
                    &larr; Prev 20
                  </button>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
                    className="px-2.5 py-1 rounded bg-white dark:bg-neutral-700 text-[11px] font-semibold disabled:opacity-40"
                  >
                    Next 20 &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reset Practice Progress Modal */}
      <ResetPracticeModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        userId={user?.id}
        selectedSubject={selectedSubject}
        selectedChapter={selectedChapter}
        questionCount={totalCount || questions.length}
        onResetComplete={handleResetComplete}
      />
    </div>
  );
}
