'use client';

import React, { useState } from 'react';
import { 
  RotateCcw, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  BookOpen, 
  Sparkles,
  Loader2
} from 'lucide-react';
import { resetPracticeProgress } from '@/lib/questionService';

interface ResetPracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  selectedSubject: string;
  selectedChapter: string;
  questionCount: number;
  onResetComplete: (scope: 'filter' | 'all', message: string) => void;
}

export const ResetPracticeModal: React.FC<ResetPracticeModalProps> = ({
  isOpen,
  onClose,
  userId,
  selectedSubject,
  selectedChapter,
  questionCount,
  onResetComplete,
}) => {
  const isFilterActive = (selectedSubject && selectedSubject !== 'All') || (selectedChapter && selectedChapter !== 'All Chapters');
  const [scope, setScope] = useState<'filter' | 'all'>(isFilterActive ? 'filter' : 'all');
  const [isResetting, setIsResetting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentFilterLabel = selectedChapter && selectedChapter !== 'All Chapters'
    ? `${selectedSubject} • ${selectedChapter}`
    : selectedSubject && selectedSubject !== 'All'
    ? `All ${selectedSubject} Chapters`
    : `Current View (${questionCount} Questions)`;

  const handleConfirm = async () => {
    setIsResetting(true);
    setErrorMsg(null);

    try {
      const res = await resetPracticeProgress({
        userId: userId || 'student-guest',
        scope,
        subject: selectedSubject,
        chapter: selectedChapter,
      });

      if (res.success) {
        onResetComplete(scope, res.message || 'Practice progress reset successfully.');
        onClose();
      } else {
        setErrorMsg(res.error || 'Failed to reset practice progress.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden transition-all"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 border border-red-200 dark:border-red-900/50">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                Reset Practice Progress
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Re-solve questions from scratch
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isResetting}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body content */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
            Choose which practice attempts you wish to clear. Your Mock Test results and test history are <span className="font-semibold text-emerald-600 dark:text-emerald-400">strictly preserved</span>.
          </p>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Scope Options */}
          <div className="space-y-2.5">
            {/* Option 1: Reset Current Filter */}
            <label
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                scope === 'filter'
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-400 dark:border-amber-700 shadow-2xs'
                  : 'bg-white dark:bg-neutral-850 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
              }`}
            >
              <input
                type="radio"
                name="reset-scope"
                value="filter"
                checked={scope === 'filter'}
                onChange={() => setScope('filter')}
                className="mt-0.5 text-amber-600 focus:ring-amber-500"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    Reset Current Filter
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-semibold truncate max-w-[170px]">
                    {currentFilterLabel}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                  Clears answers and score only for this specific subject or chapter. Other topics remain untouched.
                </p>
              </div>
            </label>

            {/* Option 2: Reset All Practice Attempts */}
            <label
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                scope === 'all'
                  ? 'bg-red-50/70 dark:bg-red-950/30 border-red-400 dark:border-red-700 shadow-2xs'
                  : 'bg-white dark:bg-neutral-850 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
              }`}
            >
              <input
                type="radio"
                name="reset-scope"
                value="all"
                checked={scope === 'all'}
                onChange={() => setScope('all')}
                className="mt-0.5 text-red-600 focus:ring-red-500"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                    Reset All Practice Attempts
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 font-semibold">
                    Entire Bank
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                  Clears all practice history across Physics, Chemistry, Botany, and Zoology. You will start with 0 attempted questions.
                </p>
              </div>
            </label>
          </div>

          <div className="p-2.5 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/50 text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Immediately resets question choices, green/red feedback, and score so you can solve from Q1.</span>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2.5 p-4 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-950/20">
          <button
            type="button"
            onClick={onClose}
            disabled={isResetting}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isResetting}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 active:scale-98 transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            {isResetting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Resetting...</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Confirm Reset</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
