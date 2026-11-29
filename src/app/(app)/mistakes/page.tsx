'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Subject, Difficulty, Question } from '@/types/database';
import { useAuth } from '@/context/AuthContext';
import { MathText } from '@/components/MathText';
import { 
  BookmarkCheck, 
  Star, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  BookOpen, 
  Sparkles, 
  Trash2, 
  Filter, 
  Award, 
  ShieldCheck,
  Atom,
  TestTubes,
  Leaf,
  Dna,
  Search,
  Check
} from 'lucide-react';

interface MistakeRecord {
  id: string;
  user_id: string;
  question_id: string;
  subject: Subject;
  chapter: string;
  question_snapshot?: Question;
  wrong_count: number;
  correct_reattempts_count: number;
  is_mastered: boolean;
  last_attempted_at: string;
  created_at: string;
}

interface BookmarkRecord {
  id: string;
  user_id: string;
  question_id: string;
  subject: Subject;
  chapter: string;
  question_snapshot?: Question;
  created_at: string;
}

export default function MistakeNotebookPage() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'mistakes' | 'bookmarks'>('mistakes');
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Mistake Notebook state
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [isLoadingMistakes, setIsLoadingMistakes] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'mastered'>('all');

  // Bookmarks state
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [isLoadingBookmarks, setIsLoadingBookmarks] = useState(true);

  // Active re-attempt options & solutions toggle state per card
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [reattemptFeedback, setReattemptFeedback] = useState<Record<string, { isCorrect: boolean; message: string }>>({});
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  // 1. Fetch live mistakes
  const loadMistakes = async () => {
    setIsLoadingMistakes(true);
    try {
      const res = await fetch(`/api/mistakes?userId=${encodeURIComponent(user?.id || 'student-guest')}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.mistakes)) {
        setMistakes(json.mistakes);
      }
    } catch (e) {
      console.warn('Error loading mistakes:', e);
    }
    setIsLoadingMistakes(false);
  };

  // 2. Fetch live bookmarks
  const loadBookmarks = async () => {
    setIsLoadingBookmarks(true);
    try {
      const res = await fetch(`/api/bookmarks?userId=${encodeURIComponent(user?.id || 'student-guest')}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.bookmarks)) {
        setBookmarks(json.bookmarks);
      }
    } catch (e) {
      console.warn('Error loading bookmarks:', e);
    }
    setIsLoadingBookmarks(false);
  };

  useEffect(() => {
    loadMistakes();
    loadBookmarks();
  }, [user]);

  // Handle Interactive Re-Attempt on a Mistake
  const handleReattempt = async (mistake: MistakeRecord, chosenOption: number) => {
    const q = mistake.question_snapshot;
    if (!q) return;

    setSelectedOptions(prev => ({ ...prev, [mistake.question_id]: chosenOption }));

    const isCorrect = chosenOption === q.correct_option;

    try {
      const res = await fetch('/api/mistakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'student-guest',
          questionId: mistake.question_id,
          question: q,
          selectedOption: chosenOption,
          isReattempt: true,
        }),
      });
      const json = await res.json();

      if (json.success) {
        setReattemptFeedback(prev => ({
          ...prev,
          [mistake.question_id]: {
            isCorrect,
            message: isCorrect
              ? (json.mistake.is_mastered ? 'EXCELLENT! Mastered this question (+2 correct solves)!' : 'CORRECT! Solve it correctly one more time to Master it!')
              : 'INCORRECT. Review the detailed NCERT solution below.',
          },
        }));

        // Refresh mistakes list to update streak/mastery badge
        loadMistakes();
      }
    } catch (e) {
      console.error('Re-attempt submission error:', e);
    }
  };

  // Handle Remove from Mistake Notebook
  const handleRemoveMistake = async (mistakeId: string) => {
    try {
      await fetch(`/api/mistakes?id=${encodeURIComponent(mistakeId)}`, { method: 'DELETE' });
      setMistakes(prev => prev.filter(m => m.id !== mistakeId));
    } catch (e) {
      console.error('Delete mistake error:', e);
    }
  };

  // Handle Explicit "Mark as Mastered"
  const handleMarkAsMastered = async (mistake: MistakeRecord) => {
    try {
      const res = await fetch('/api/mistakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'student-guest',
          questionId: mistake.question_id,
          question: mistake.question_snapshot,
          isResolved: true,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setMistakes(prev =>
          prev.map(m => (m.question_id === mistake.question_id ? { ...m, is_mastered: true, is_resolved: true } : m))
        );
      }
    } catch (e) {
      console.error('Mark as mastered error:', e);
    }
  };

  // Handle Remove Bookmark
  const handleRemoveBookmark = async (questionId: string) => {
    try {
      await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'student-guest',
          questionId,
        }),
      });
      setBookmarks(prev => prev.filter(b => b.question_id !== questionId));
    } catch (e) {
      console.error('Remove bookmark error:', e);
    }
  };

  // Filtered Mistakes
  const filteredMistakes = useMemo(() => {
    return mistakes.filter(m => {
      if (selectedSubject !== 'All' && m.subject !== selectedSubject) return false;
      if (statusFilter === 'mastered' && !m.is_mastered) return false;
      if (statusFilter === 'pending' && m.is_mastered) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const text = m.question_snapshot?.question_text || '';
        const chap = m.chapter || '';
        if (!text.toLowerCase().includes(q) && !chap.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [mistakes, selectedSubject, statusFilter, searchQuery]);

  // Filtered Bookmarks
  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter(b => {
      if (selectedSubject !== 'All' && b.subject !== selectedSubject) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const text = b.question_snapshot?.question_text || '';
        const chap = b.chapter || '';
        if (!text.toLowerCase().includes(q) && !chap.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [bookmarks, selectedSubject, searchQuery]);

  const masteredTotal = mistakes.filter(m => m.is_mastered).length;
  const pendingTotal = mistakes.length - masteredTotal;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 font-semibold border border-rose-300 dark:border-rose-800 flex items-center gap-1">
              <BookmarkCheck className="w-3.5 h-3.5 text-rose-600" />
              Active Learning System
            </span>
            <span className="text-xs text-neutral-400">
              Personal Error Analysis & Starred Questions
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            Mistake Notebook & Bookmarks
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Re-attempt every question you missed in practice drills or mock exams. Solve correctly twice to achieve mastery!
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search questions or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs focus:ring-2 focus:ring-rose-500 outline-none"
          />
        </div>
      </div>

      {/* Main Tabs & Stats Counter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700/80 w-fit text-xs">
          <button
            onClick={() => setActiveTab('mistakes')}
            className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
              activeTab === 'mistakes'
                ? 'bg-white dark:bg-neutral-900 text-rose-600 dark:text-rose-400 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            Mistake Notebook
            <span className="px-1.5 py-0.2 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[10px]">
              {mistakes.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
              activeTab === 'bookmarks'
                ? 'bg-white dark:bg-neutral-900 text-amber-600 dark:text-amber-400 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            Starred & Bookmarked
            <span className="px-1.5 py-0.2 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px]">
              {bookmarks.length}
            </span>
          </button>
        </div>

        {/* Mistake Mastery Stats (Only shown in Mistakes tab) */}
        {activeTab === 'mistakes' && (
          <div className="flex items-center gap-3 bg-white dark:bg-neutral-900 p-2.5 px-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xs text-xs">
            <div>
              <div className="text-[10px] text-neutral-400 uppercase font-semibold">Total Mistakes</div>
              <div className="font-mono font-bold text-base text-neutral-900 dark:text-white">
                {mistakes.length}
              </div>
            </div>
            <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-700" />
            <div>
              <div className="text-[10px] text-neutral-400 uppercase font-semibold">Needs Practice</div>
              <div className="font-mono font-bold text-base text-rose-500">
                {pendingTotal}
              </div>
            </div>
            <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-700" />
            <div>
              <div className="text-[10px] text-neutral-400 uppercase font-semibold">Mastered (2/2)</div>
              <div className="font-mono font-bold text-base text-emerald-600">
                {masteredTotal}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filter Row */}
      <div className="bg-white dark:bg-neutral-900 p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Subject Pills */}
        <div className="flex items-center gap-2 overflow-x-auto">
          {(['All', 'Physics', 'Chemistry', 'Botany', 'Zoology'] as const).map(subj => (
            <button
              key={subj}
              onClick={() => setSelectedSubject(subj)}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-colors flex items-center gap-1.5 ${
                selectedSubject === subj
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200'
              }`}
            >
              {subj === 'Physics' && <Atom className="w-3.5 h-3.5" />}
              {subj === 'Chemistry' && <TestTubes className="w-3.5 h-3.5" />}
              {subj === 'Botany' && <Leaf className="w-3.5 h-3.5" />}
              {subj === 'Zoology' && <Dna className="w-3.5 h-3.5" />}
              <span>{subj}</span>
            </button>
          ))}
        </div>

        {/* Mistakes Status Filter (All / Needs Practice / Mastered) */}
        {activeTab === 'mistakes' && (
          <div className="flex items-center gap-1.5">
            <span className="text-neutral-400 font-semibold">Status:</span>
            {(['all', 'pending', 'mastered'] as const).map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg capitalize font-semibold transition-colors ${
                  statusFilter === st
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                    : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {st === 'pending' ? 'Needs Practice' : st === 'mastered' ? 'Mastered' : 'All'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* TAB 1: MISTAKE NOTEBOOK QUESTIONS */}
      {/* ============================================================== */}
      {activeTab === 'mistakes' && (
        <div className="space-y-4">
          {isLoadingMistakes ? (
            <div className="py-20 text-center">
              <div className="w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="mt-3 text-xs text-neutral-500">Loading your mistake notebook...</p>
            </div>
          ) : filteredMistakes.length === 0 ? (
            <div className="py-20 text-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto opacity-70" />
              <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200">
                Zero Mistakes Found!
              </h3>
              <p className="text-xs text-neutral-500 max-w-md mx-auto">
                {mistakes.length === 0
                  ? 'Whenever you answer any question incorrectly in Practice Mode or Mock Tests, it will automatically be saved here so you can re-attempt and master it!'
                  : 'All questions in this subject have been resolved or filtered out.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMistakes.map(m => {
                const q = m.question_snapshot;
                if (!q) return null;

                const userPick = selectedOptions[m.question_id];
                const feedback = reattemptFeedback[m.question_id];
                const showSolution = expandedSolutions[m.question_id];

                return (
                  <div
                    key={m.id}
                    className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs space-y-4"
                  >
                    {/* Top Metadata & Mastery Badges */}
                    <div className="flex items-center justify-between text-xs pb-3 border-b border-neutral-100 dark:border-neutral-800">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                          {m.subject}
                        </span>
                        <span className="text-neutral-500 text-[11px]">
                          &bull; {m.chapter}
                        </span>
                        <span className="text-rose-600 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/50 px-2 py-0.5 rounded text-[10px] font-bold font-mono">
                          Missed {m.wrong_count}x
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {m.is_mastered ? (
                          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1 border border-emerald-300 dark:border-emerald-800">
                            <Award className="w-3.5 h-3.5 text-emerald-600" />
                            MASTERED (Resolved)
                          </span>
                        ) : (
                          <>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              {m.correct_reattempts_count === 1 ? '1/2 Correct' : 'Unresolved'}
                            </span>
                            <button
                              onClick={() => handleMarkAsMastered(m)}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950/70 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 flex items-center gap-1 border border-emerald-300 dark:border-emerald-800 transition-colors shadow-2xs"
                              title="Mark question as mastered and resolved"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Mark as Mastered</span>
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => handleRemoveMistake(m.id)}
                          className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          title="Remove from notebook"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Question Text */}
                    <div className="text-sm sm:text-base font-medium text-neutral-900 dark:text-neutral-100 leading-relaxed">
                      <MathText text={q.question_text} block />
                    </div>

                    {/* Re-Attempt Options */}
                    <div className="space-y-2 pt-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1">
                        <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
                        Re-Attempt Options:
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {q.options.map((opt, optIdx) => {
                          const isChosen = userPick === optIdx;
                          const isCorrectKey = optIdx === q.correct_option;

                          let style = 'border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/60 hover:border-neutral-400';
                          if (userPick !== undefined) {
                            if (isCorrectKey) {
                              style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500';
                            } else if (isChosen && !isCorrectKey) {
                              style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 font-semibold ring-1 ring-rose-500';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleReattempt(m, optIdx)}
                              className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${style}`}
                            >
                              <span className="font-bold shrink-0">
                                ({String.fromCharCode(65 + optIdx)})
                              </span>
                              <span className="leading-relaxed">
                                <MathText text={opt} />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Instant Feedback Message */}
                    {feedback && (
                      <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                        feedback.isCorrect
                          ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                          : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
                      }`}>
                        {feedback.isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /> : <XCircle className="w-4 h-4 shrink-0 text-rose-600" />}
                        <span>{feedback.message}</span>
                      </div>
                    )}

                    {/* Expand Solution & Formula */}
                    <div className="pt-2 flex items-center justify-between text-xs border-t border-neutral-100 dark:border-neutral-800">
                      <button
                        onClick={() => setExpandedSolutions(prev => ({ ...prev, [m.question_id]: !prev[m.question_id] }))}
                        className="text-neutral-600 dark:text-neutral-300 font-semibold flex items-center gap-1.5 hover:text-emerald-600 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {showSolution ? 'Hide Solution' : 'View Step-by-Step NCERT Solution & Formula'}
                      </button>
                    </div>

                    {showSolution && (
                      <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800 space-y-3 text-xs">
                        <div className="space-y-1">
                          <span className="font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                            Detailed NCERT Solution:
                          </span>
                          <div className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                            <MathText text={q.detailed_solution} block />
                          </div>
                        </div>

                        {q.formula_or_trick && (
                          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-950 dark:text-amber-100 space-y-1">
                            <span className="font-bold flex items-center gap-1 text-amber-800 dark:text-amber-300">
                              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                              Shortcut Trick / Formula:
                            </span>
                            <div>
                              <MathText text={q.formula_or_trick} block />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: STARRED & BOOKMARKED QUESTIONS */}
      {/* ============================================================== */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-4">
          {isLoadingBookmarks ? (
            <div className="py-20 text-center">
              <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="mt-3 text-xs text-neutral-500">Loading your starred questions...</p>
            </div>
          ) : filteredBookmarks.length === 0 ? (
            <div className="py-20 text-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
              <Star className="w-12 h-12 text-amber-400 mx-auto opacity-70" />
              <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200">
                No Bookmarked Questions Yet
              </h3>
              <p className="text-xs text-neutral-500 max-w-md mx-auto">
                While practicing in Formula Drills, Clinical Cases, or Mock Tests, click the Star icon on any question to save it here for rapid last-minute revision!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookmarks.map(b => {
                const q = b.question_snapshot;
                if (!q) return null;

                const showSol = expandedSolutions[b.question_id];

                return (
                  <div
                    key={b.id}
                    className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs space-y-4"
                  >
                    <div className="flex items-center justify-between text-xs pb-3 border-b border-neutral-100 dark:border-neutral-800">
                      <div className="flex items-center gap-2">
                        <span className="font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          {b.subject}
                        </span>
                        <span className="text-neutral-500 text-[11px]">
                          &bull; {b.chapter}
                        </span>
                      </div>

                      <button
                        onClick={() => handleRemoveBookmark(b.question_id)}
                        className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        title="Remove bookmark"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="text-sm sm:text-base font-medium text-neutral-900 dark:text-neutral-100 leading-relaxed">
                      <MathText text={q.question_text} block />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, optIdx) => (
                        <div
                          key={optIdx}
                          className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/60 flex items-start gap-2"
                        >
                          <span className="font-bold shrink-0">
                            ({String.fromCharCode(65 + optIdx)})
                          </span>
                          <span className="leading-relaxed">
                            <MathText text={opt} />
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex items-center justify-between text-xs border-t border-neutral-100 dark:border-neutral-800">
                      <button
                        onClick={() => setExpandedSolutions(prev => ({ ...prev, [b.question_id]: !prev[b.question_id] }))}
                        className="text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1.5 hover:underline"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {showSol ? 'Hide Solution' : 'Reveal Correct Key & Solution'}
                      </button>
                    </div>

                    {showSol && (
                      <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 space-y-2 text-xs">
                        <div className="font-bold text-emerald-600">
                          Correct Option: ({String.fromCharCode(65 + q.correct_option)})
                        </div>
                        <div className="text-neutral-800 dark:text-neutral-200 leading-relaxed">
                          <MathText text={q.detailed_solution} block />
                        </div>
                        {q.formula_or_trick && (
                          <div className="mt-2 pt-2 border-t border-amber-200/60 dark:border-amber-900/40">
                            <span className="font-bold text-amber-800 dark:text-amber-300 block mb-1">Shortcut Formula:</span>
                            <MathText text={q.formula_or_trick} block />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
