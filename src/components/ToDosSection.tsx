'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { StudyTarget } from '@/types/database';
import { 
  CheckCircle2, 
  Circle, 
  Plus, 
  Trash2, 
  ListTodo, 
  Calendar,
  Sparkles,
  BookOpen
} from 'lucide-react';

const SUBJECT_COLORS: Record<StudyTarget['subject'], { bg: string; text: string; border: string }> = {
  Physics: { bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
  Chemistry: { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
  Botany: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
  Zoology: { bg: 'bg-teal-50 dark:bg-teal-950/40', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800' },
  General: { bg: 'bg-purple-50 dark:bg-purple-950/40', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' },
};

const QUICK_SUGGESTIONS = [
  { text: 'Revise Electrostatics & Gauss Law formulas', subject: 'Physics' as const },
  { text: 'Solve 45 Botany PYQs on Photosynthesis', subject: 'Botany' as const },
  { text: 'Practice 30 Organic Chemistry Mechanisms', subject: 'Chemistry' as const },
  { text: 'Human Physiology: Cardiac Cycle & ECG graphs', subject: 'Zoology' as const },
];

export const ToDosSection: React.FC = () => {
  const { targets, addTarget, toggleTarget, deleteTarget, isSupabaseLive } = useAuth();
  const [inputText, setInputText] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<StudyTarget['subject']>('Physics');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const completedCount = targets.filter(t => t.completed).length;
  const totalCount = targets.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredTargets = targets.filter(t => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const handleAdd = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    setIsSubmitting(true);
    await addTarget(inputText.trim(), selectedSubject);
    setInputText('');
    setIsSubmitting(false);
  };

  const handleQuickAdd = async (text: string, subject: StudyTarget['subject']) => {
    setIsSubmitting(true);
    await addTarget(text, subject);
    setIsSubmitting(false);
  };

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800 gap-3">
        <div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Daily Targets & Study Checklist
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {isSupabaseLive ? 'Synced to Supabase PostgreSQL' : 'Instant local persistence (synced to user session)'}
          </p>
        </div>

        {/* Progress badge */}
        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
              {completedCount} of {totalCount} Completed
            </div>
            <div className="text-[10px] text-neutral-500 dark:text-neutral-400">
              {progressPercent}% target reached
            </div>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-neutral-200 dark:border-neutral-700 flex items-center justify-center font-bold text-xs text-emerald-600 dark:text-emerald-400 relative">
            {progressPercent}%
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-2 mt-3 overflow-hidden">
        <div
          className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Input Form */}
      <form onSubmit={handleAdd} className="mt-4 space-y-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="e.g. Revise Optics Ray Diagrams, Solve 50 Chemical Kinetics Qs..."
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value as StudyTarget['subject'])}
              className="text-xs sm:text-sm px-3 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            >
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Botany">Botany</option>
              <option value="Zoology">Zoology</option>
              <option value="General">General / Mock</option>
            </select>

            <button
              type="submit"
              disabled={isSubmitting || !inputText.trim()}
              className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors shrink-0 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Add Target
            </button>
          </div>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 text-[11px] text-neutral-600 dark:text-neutral-400">
          <span className="shrink-0 flex items-center gap-1 text-neutral-400">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Quick:
          </span>
          {QUICK_SUGGESTIONS.map((sug, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleQuickAdd(sug.text, sug.subject)}
              className="shrink-0 px-2 py-0.5 rounded-full border border-neutral-200 dark:border-neutral-700 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors text-neutral-600 dark:text-neutral-300"
            >
              + {sug.subject}: {sug.text.slice(0, 24)}...
            </button>
          ))}
        </div>
      </form>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between mt-5 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs">
        <span className="text-neutral-500 dark:text-neutral-400 font-medium">
          Target Items ({filteredTargets.length})
        </span>
        <div className="flex items-center gap-1">
          {(['all', 'pending', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                filter === f
                  ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-900 dark:text-white'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Target Items List */}
      <div className="mt-3 space-y-2">
        {filteredTargets.length === 0 ? (
          <div className="py-8 text-center text-neutral-400 dark:text-neutral-500 text-xs sm:text-sm">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500 opacity-60" />
            No targets in this view. Keep up the high score momentum!
          </div>
        ) : (
          filteredTargets.map(target => {
            const colors = SUBJECT_COLORS[target.subject] || SUBJECT_COLORS.General;
            return (
              <div
                key={target.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                  target.completed
                    ? 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-800 opacity-70'
                    : 'bg-white dark:bg-neutral-800/90 border-neutral-200 dark:border-neutral-700 hover:border-emerald-300 dark:hover:border-emerald-700'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0 mr-2">
                  <button
                    onClick={() => toggleTarget(target.id)}
                    className="focus:outline-none shrink-0"
                    aria-label={target.completed ? 'Mark incomplete' : 'Mark completed'}
                  >
                    {target.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-neutral-400 hover:text-emerald-500 transition-colors" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs sm:text-sm font-medium truncate ${
                        target.completed
                          ? 'line-through text-neutral-400 dark:text-neutral-500'
                          : 'text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {target.text}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}
                      >
                        {target.subject}
                      </span>
                      <span className="text-[10px] text-neutral-400 flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5" />
                        Today
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deleteTarget(target.id)}
                  className="p-1.5 text-neutral-400 hover:text-red-500 dark:hover:text-red-400 rounded transition-colors"
                  aria-label="Delete target"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
