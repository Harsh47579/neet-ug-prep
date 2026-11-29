'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Subject, Question } from '@/types/database';
import { fetchQuestions, CHAPTERS_BY_SUBJECT } from '@/lib/questionService';
import { KaTexFormula } from '@/components/KaTexFormula';
import { 
  Zap, 
  Lightbulb, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  RotateCcw,
  Sparkles,
  ArrowRight,
  Filter
} from 'lucide-react';

export default function FormulaPracticePage() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [selectedChapter, setSelectedChapter] = useState<string>('All Chapters');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [showTricks, setShowTricks] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Running stats for session
  const [score, setScore] = useState({ correct: 0, attempted: 0 });

  // Load questions with paginated/filtered queries
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const res = await fetchQuestions({
        mode_type: 'formula_practice',
        subject: selectedSubject,
        chapter: selectedChapter,
        page: 1,
        pageSize: 50,
      });
      setQuestions(res.questions);
      setCurrentIndex(0);
      setIsLoading(false);
    }
    loadData();
  }, [selectedSubject, selectedChapter]);

  const currentQ = questions[currentIndex];
  const userChoice = currentQ ? selectedOptions[currentQ.id] : undefined;
  const isAnswered = userChoice !== undefined;
  const isCorrect = isAnswered && userChoice === currentQ?.correct_option;

  const handleSelectOption = (optIndex: number) => {
    if (!currentQ || isAnswered) return; // Prevent re-selection once attempted
    setSelectedOptions(prev => ({ ...prev, [currentQ.id]: optIndex }));

    setScore(prev => ({
      attempted: prev.attempted + 1,
      correct: optIndex === currentQ.correct_option ? prev.correct + 1 : prev.correct,
    }));
  };

  const toggleTrick = () => {
    if (!currentQ) return;
    setShowTricks(prev => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
  };

  const handleResetSession = () => {
    setSelectedOptions({});
    setShowTricks({});
    setScore({ correct: 0, attempted: 0 });
    setCurrentIndex(0);
  };

  const availableChapters = useMemo(() => {
    if (selectedSubject === 'All') {
      return ['All Chapters'];
    }
    return CHAPTERS_BY_SUBJECT[selectedSubject];
  }, [selectedSubject]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-semibold border border-amber-300 dark:border-amber-800 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              Mode 1: High-Speed Formula & Trick Practice
            </span>
            <span className="text-xs text-neutral-400">
              Paginated &bull; Zero Memory Bloat
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            NEET Formulas, Shortcuts & Instant Verification
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Solve PYQ formula problems, test shortcuts, and reveal mnemonic derivation tricks.
          </p>
        </div>

        {/* Live Session Counter */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs">
            <span className="text-neutral-500 dark:text-neutral-400">Session Accuracy</span>
            <div className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
              {score.attempted > 0 ? Math.round((score.correct / score.attempted) * 100) : 0}% ({score.correct}/{score.attempted})
            </div>
          </div>
          <button
            onClick={handleResetSession}
            title="Reset session"
            className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 overflow-x-auto">
          {(['All', 'Physics', 'Chemistry', 'Botany', 'Zoology'] as const).map(subj => (
            <button
              key={subj}
              onClick={() => {
                setSelectedSubject(subj);
                setSelectedChapter('All Chapters');
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                selectedSubject === subj
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {/* Chapter dropdown */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-neutral-400" />
          <select
            value={selectedChapter}
            onChange={e => setSelectedChapter(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          >
            {availableChapters.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Question Card */}
      {isLoading ? (
        <div className="py-24 text-center">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-xs text-neutral-500">Querying Question Bank...</p>
        </div>
      ) : questions.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <p className="text-neutral-500 text-sm">No formula questions found for this chapter filter.</p>
          <button
            onClick={() => { setSelectedSubject('All'); setSelectedChapter('All Chapters'); }}
            className="mt-3 px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 shadow-xs space-y-6">
          
          {/* Top meta pill */}
          <div className="flex items-center justify-between text-xs pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <span className="font-bold px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                {currentQ.subject}
              </span>
              <span className="text-neutral-400">
                &bull; {currentQ.chapter}
              </span>
              {currentQ.is_pyq && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                  {currentQ.pyq_year}
                </span>
              )}
            </div>

            <span className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded ${
              currentQ.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
              currentQ.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
              'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
            }`}>
              {currentQ.difficulty}
            </span>
          </div>

          {/* Question Text with KaTeX Formula */}
          <div className="text-base sm:text-lg font-medium text-neutral-900 dark:text-neutral-100 leading-relaxed">
            <KaTexFormula math={currentQ.question_text} />
          </div>

          {/* Options Grid (Instant Verification) */}
          <div className="space-y-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = userChoice === idx;
              const isRightAnswer = isAnswered && idx === currentQ.correct_option;
              const isWrongChoice = isSelected && !isRightAnswer;

              let btnStyle = 'border-neutral-200 dark:border-neutral-700 hover:border-emerald-500 bg-neutral-50 dark:bg-neutral-800/60';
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
                    <span>
                      <KaTexFormula math={opt} />
                    </span>
                  </div>

                  {isRightAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {isWrongChoice && (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Action Row: Show Formula & Trick Button + Navigation */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={toggleTrick}
              className="px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors"
            >
              <Lightbulb className="w-4 h-4 fill-amber-400" />
              <span>{showTricks[currentQ.id] ? 'Hide Formula & Shortcut Trick' : 'Show Formula & Short Trick'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(c => c - 1)}
                className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <button
                disabled={currentIndex === questions.length - 1}
                onClick={() => setCurrentIndex(c => c + 1)}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 text-white text-xs font-semibold flex items-center gap-1 shadow-xs"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Trick / Formula Box */}
          {showTricks[currentQ.id] && currentQ.formula_or_trick && (
            <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-950 dark:text-amber-200 space-y-2">
              <div className="font-bold flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                <Sparkles className="w-4 h-4 fill-amber-500" />
                High-Yield NEET Exam Trick & Key Formula:
              </div>
              <div className="leading-relaxed">
                <KaTexFormula math={currentQ.formula_or_trick} />
              </div>
            </div>
          )}

          {/* Detailed Solution after attempting */}
          {isAnswered && (
            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 space-y-2">
              <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Step-by-Step Solution:
              </div>
              <div className="leading-relaxed">
                <KaTexFormula math={currentQ.detailed_solution} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Switch to Other Modes */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <Link
          href="/practice/story"
          className="flex-1 p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500 text-left transition-all"
        >
          <div className="text-xs text-emerald-600 font-semibold">Mode 2 &rarr;</div>
          <div className="font-bold text-sm text-neutral-900 dark:text-white mt-1">Story & Case-Based Clinical Scenarios</div>
          <div className="text-xs text-neutral-400 mt-0.5">NCERT Assertion-Reason and patient diagnostic case questions</div>
        </Link>

        <Link
          href="/mock-test"
          className="flex-1 p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500 text-left transition-all"
        >
          <div className="text-xs text-indigo-600 font-semibold">Mode 3 &rarr;</div>
          <div className="font-bold text-sm text-neutral-900 dark:text-white mt-1">Proctored Full Mock Exams (720M)</div>
          <div className="text-xs text-neutral-400 mt-0.5">10 Sets with 3-Hour timer and strict browser proctoring</div>
        </Link>
      </div>
    </div>
  );
}
