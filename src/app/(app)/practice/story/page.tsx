'use client';

import React, { useState, useEffect } from 'react';
import { Subject, Question } from '@/types/database';
import { fetchQuestions } from '@/lib/questionService';
import { KaTexFormula } from '@/components/KaTexFormula';
import { 
  FileText, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  Stethoscope,
  Database
} from 'lucide-react';

export default function StoryPracticePage() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const res = await fetchQuestions({
        mode_type: 'story_based',
        subject: selectedSubject,
        page: 1,
        pageSize: 50,
      });
      setQuestions(res.questions);
      setCurrentIndex(0);
      setIsLoading(false);
    }
    loadData();
  }, [selectedSubject]);

  const currentQ = questions[currentIndex];
  const userChoice = currentQ ? selectedOptions[currentQ.id] : undefined;
  const isAnswered = userChoice !== undefined;

  const handleSelectOption = (optIndex: number) => {
    if (!currentQ || isAnswered) return;
    setSelectedOptions(prev => ({ ...prev, [currentQ.id]: optIndex }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-semibold border border-blue-300 dark:border-blue-800 flex items-center gap-1">
              <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
              Mode 2: Story & Case-Based Practice
            </span>
            <span className="text-xs text-neutral-400">
              Live Database Queries
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            NCERT Clinical Case Scenarios & Critical Deductions
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Master multi-step reasoning, patient diagnostic cases, and pedigree analysis matching modern NTA trends.
          </p>
        </div>
      </div>

      {/* Subject Filter Bar */}
      <div className="bg-white dark:bg-neutral-900 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs flex items-center gap-2 text-xs overflow-x-auto">
        {(['All', 'Botany', 'Zoology', 'Chemistry', 'Physics'] as const).map(subj => (
          <button
            key={subj}
            onClick={() => setSelectedSubject(subj)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              selectedSubject === subj
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200'
            }`}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Main Question Card */}
      {isLoading ? (
        <div className="py-24 text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-xs text-neutral-500">Querying Supabase case questions...</p>
        </div>
      ) : questions.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
          <Database className="w-10 h-10 text-neutral-400 mx-auto opacity-50" />
          <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200">
            No Case Studies Found in Database
          </h3>
          <p className="text-xs text-neutral-500 max-w-md mx-auto">
            Run the seeder script <code>node scripts/seedQuestions.js</code> to generate high-yield clinical case questions for Supabase.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 shadow-xs space-y-6">
          
          {/* Question Metadata */}
          <div className="flex items-center justify-between text-xs pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <span className="font-bold px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                Case Study {currentIndex + 1} of {questions.length}
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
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

            <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              {currentQ.difficulty} Case
            </span>
          </div>

          {/* Scenario */}
          <div className="p-5 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/50 text-sm sm:text-base text-neutral-900 dark:text-neutral-100 leading-relaxed whitespace-pre-line">
            <KaTexFormula math={currentQ.question_text} />
          </div>

          {/* Options */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              Choose the Most Appropriate Clinical / Analytical Deduction:
            </div>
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
                  className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm flex items-start justify-between gap-3 transition-all ${btnStyle}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-md bg-white dark:bg-neutral-700 border border-neutral-300 dark:border-neutral-600 flex items-center justify-center font-bold text-xs text-neutral-700 dark:text-neutral-200 shrink-0 mt-0.5">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-relaxed">
                      <KaTexFormula math={opt} />
                    </span>
                  </div>

                  {isRightAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  {isWrongChoice && (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Detailed Step-by-Step Solution */}
          {isAnswered && (
            <div className="p-5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 space-y-3">
              <div className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Step-by-Step Diagnostic & NCERT Breakdown:
              </div>
              <div className="leading-relaxed whitespace-pre-line">
                <KaTexFormula math={currentQ.detailed_solution} />
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(c => c - 1)}
              className="px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Case
            </button>

            <button
              disabled={currentIndex === questions.length - 1}
              onClick={() => setCurrentIndex(c => c + 1)}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-30 text-white text-xs font-semibold flex items-center gap-1 shadow-xs"
            >
              Next Case
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
