'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { TestAttempt, StudyTarget } from '@/types/database';
import { KaTexFormula } from '@/components/KaTexFormula';
import { 
  Award, 
  Target, 
  CheckCircle, 
  Clock, 
  Zap, 
  Play, 
  BookOpen, 
  Plus, 
  Trash2, 
  Circle, 
  CheckCircle2, 
  Sparkles,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
  Atom,
  TestTubes,
  Leaf,
  Dna
} from 'lucide-react';

export default function StudentDashboardPage() {
  const { user, role, isLoading: authLoading, todos, isLoadingTodos, addTodo, toggleTodo, deleteTodo } = useAuth();
  const router = useRouter();

  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [isLoadingAttempts, setIsLoadingAttempts] = useState(true);

  // Todo input state
  const [todoText, setTodoText] = useState('');
  const [todoCategory, setTodoCategory] = useState<StudyTarget['category']>('Physics');
  const [isAddingTodo, setIsAddingTodo] = useState(false);

  // Fetch real test attempts for the logged-in student
  useEffect(() => {
    async function loadRealAttempts() {
      if (!user) return;
      setIsLoadingAttempts(true);

      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error } = await supabase
            .from('test_attempts')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (!error && data) {
            setAttempts(data as TestAttempt[]);
            setIsLoadingAttempts(false);
            return;
          }
        } catch (e) {
          console.warn('Supabase test attempts fetch error:', e);
        }
      }

      // Local storage fallback for attempts
      const local = JSON.parse(localStorage.getItem(`neet_attempts_${user.id}`) || '[]');
      setAttempts(local);
      setIsLoadingAttempts(false);
    }

    if (user) {
      loadRealAttempts();
    }
  }, [user]);

  // Derived real metrics from live attempts (NO hardcoded fake values)
  const stats = useMemo(() => {
    if (attempts.length === 0) {
      return {
        latestScore: 0,
        highestScore: 0,
        avgScore: 0,
        overallAccuracy: 0,
        totalQuestionsAttempted: 0,
        totalViolations: 0,
        latestPhysics: 0,
        latestChem: 0,
        latestBotany: 0,
        latestZoology: 0,
      };
    }

    const latest = attempts[0];
    const highestScore = Math.max(...attempts.map(a => a.score));
    const avgScore = Math.round(attempts.reduce((acc, a) => acc + a.score, 0) / attempts.length);
    const overallAccuracy = Math.round((attempts.reduce((acc, a) => acc + a.accuracy, 0) / attempts.length) * 10) / 10;
    const totalQuestionsAttempted = attempts.length * 180;
    const totalViolations = attempts.reduce((acc, a) => acc + a.violation_count, 0);

    return {
      latestScore: latest.score,
      highestScore,
      avgScore,
      overallAccuracy,
      totalQuestionsAttempted,
      totalViolations,
      latestPhysics: latest.physics_score,
      latestChem: latest.chemistry_score,
      latestBotany: latest.botany_score,
      latestZoology: latest.zoology_score,
    };
  }, [attempts]);

  // Handle Todo Submit
  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoText.trim()) return;
    setIsAddingTodo(true);
    await addTodo(todoText.trim(), todoCategory);
    setTodoText('');
    setIsAddingTodo(false);
  };

  const completedTodos = todos.filter(t => t.completed).length;
  const totalTodos = todos.length;
  const todoPercentage = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  if (authLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <div className="h-10 w-48 bg-neutral-200 dark:bg-neutral-800 rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-28 bg-neutral-100 dark:bg-neutral-800 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-600 fill-emerald-600" />
              NEET UG 2027 Aspirant Portal
            </span>
            {role === 'admin' && (
              <span className="text-xs px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-medium">
                Admin Mode Active
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            Welcome back, {user?.full_name || 'NEET Aspirant'}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Target: 720/720 &bull; Live Database Metrics & Personal Study Planner
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/mock-test"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Play className="w-4 h-4 fill-white" />
            Launch Proctored Mock Test
          </Link>
        </div>
      </div>

      {/* Top Real Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Latest Mock Score</span>
            <Target className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {stats.latestScore}
            </span>
            <span className="text-xs font-semibold text-neutral-400">/ 720</span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-500">
            {attempts.length > 0 ? `Across ${attempts.length} attempts` : 'No attempts logged'}
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Real Accuracy</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {stats.overallAccuracy}%
            </span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-500">
            {stats.highestScore > 0 ? `Highest: ${stats.highestScore}/720` : 'Awaiting first test'}
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Questions Attempted</span>
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {stats.totalQuestionsAttempted}
            </span>
            <span className="text-xs text-neutral-400">MCQs</span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-500">
            Full Mock Format
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Proctoring Record</span>
            <ShieldAlert className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className={`text-2xl font-bold ${stats.totalViolations > 0 ? 'text-amber-500' : 'text-emerald-600'}`}>
              {stats.totalViolations}
            </span>
            <span className="text-xs text-neutral-400">flags</span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-500">
            {stats.totalViolations === 0 ? 'Clean integrity' : 'Logged infractions'}
          </div>
        </div>
      </div>

      {/* Main Grid: Real Progress Trajectory + Daily To-Do List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 cols): Real Performance Trajectory */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  Live Mock Test Score Trajectory (/720)
                </h2>
                <p className="text-xs text-neutral-500">Fetched directly from Supabase test_attempts table</p>
              </div>

              <span className="text-xs font-mono text-emerald-600 font-semibold">
                Goal: 720
              </span>
            </div>

            {/* Real Attempts SVG Chart or Clean Empty State */}
            {isLoadingAttempts ? (
              <div className="h-48 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : attempts.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-400 flex items-center justify-center mx-auto">
                  <Play className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  No Mock Tests Attempted Yet
                </h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  Your score trajectory chart will render here as you complete proctored mock tests.
                </p>
                <Link
                  href="/mock-test"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Take First Mock Test
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative w-full h-48 flex items-end justify-around gap-2 pt-4 pb-6 px-2 border-b border-neutral-100 dark:border-neutral-800">
                  {attempts.slice(0, 10).reverse().map((att, idx) => {
                    const heightPct = Math.min(100, Math.max(15, (att.score / 720) * 100));
                    return (
                      <div key={att.id} className="flex-1 max-w-[50px] flex flex-col items-center group relative">
                        <span className="text-[10px] font-bold text-neutral-700 dark:text-neutral-200 mb-1">
                          {att.score}
                        </span>
                        <div
                          style={{ height: `${heightPct}%` }}
                          className="w-full rounded-t bg-emerald-600 hover:bg-emerald-500 transition-all cursor-pointer"
                          title={`Set ${att.mock_set_number}: ${att.score}/720`}
                        />
                        <span className="absolute -bottom-5 text-[9px] text-neutral-400 truncate">
                          Set {att.mock_set_number}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
                  <span>Score distribution (Physics, Chem, Botany, Zoology)</span>
                  <Link href="/mock-test" className="text-emerald-600 hover:underline">
                    View full attempt history &rarr;
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Subject Breakdown Cards */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              Latest Subject-wise Breakdown (180 Marks Each)
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50">
                <div className="flex items-center gap-1.5 text-blue-600 font-semibold">
                  <Atom className="w-3.5 h-3.5" />
                  Physics
                </div>
                <div className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                  {stats.latestPhysics} <span className="text-[10px] text-neutral-400 font-normal">/ 180</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                <div className="flex items-center gap-1.5 text-amber-600 font-semibold">
                  <TestTubes className="w-3.5 h-3.5" />
                  Chemistry
                </div>
                <div className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                  {stats.latestChem} <span className="text-[10px] text-neutral-400 font-normal">/ 180</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50">
                <div className="flex items-center gap-1.5 text-emerald-600 font-semibold">
                  <Leaf className="w-3.5 h-3.5" />
                  Botany
                </div>
                <div className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                  {stats.latestBotany} <span className="text-[10px] text-neutral-400 font-normal">/ 180</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-900/50">
                <div className="flex items-center gap-1.5 text-teal-600 font-semibold">
                  <Dna className="w-3.5 h-3.5" />
                  Zoology
                </div>
                <div className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                  {stats.latestZoology} <span className="text-[10px] text-neutral-400 font-normal">/ 180</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Live Supabase To-Do & Target Tracker */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-xs space-y-4">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  Daily Study Planner
                </h3>
                <p className="text-xs text-neutral-500">Live Supabase todos table CRUD</p>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {completedTodos}/{totalTodos} Done
                </span>
                <span className="text-[10px] text-neutral-400 block font-mono">
                  {todoPercentage}%
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${todoPercentage}%` }}
              />
            </div>

            {/* Add To-Do Form */}
            <form onSubmit={handleAddTodo} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Revise Optics, 40 Botany PYQs..."
                  value={todoText}
                  onChange={e => setTodoText(e.target.value)}
                  className="flex-1 text-xs px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <select
                  value={todoCategory}
                  onChange={e => setTodoCategory(e.target.value as any)}
                  className="text-xs px-2.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none"
                >
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Botany">Botany</option>
                  <option value="Zoology">Zoology</option>
                  <option value="General">General</option>
                </select>
                <button
                  type="submit"
                  disabled={isAddingTodo || !todoText.trim()}
                  className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* To-Do List Items */}
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {isLoadingTodos ? (
                <div className="space-y-2">
                  {[1, 2, 3].map(n => (
                    <div key={n} className="h-10 rounded-lg bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
                  ))}
                </div>
              ) : todos.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400">
                  <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-emerald-500 opacity-60" />
                  No targets scheduled for today. Add one above!
                </div>
              ) : (
                todos.map(item => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                      item.completed
                        ? 'bg-neutral-50 dark:bg-neutral-800/40 border-neutral-200 dark:border-neutral-800 opacity-70'
                        : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0 mr-2">
                      <button
                        onClick={() => toggleTodo(item.id, !item.completed)}
                        className="focus:outline-none shrink-0"
                      >
                        {item.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Circle className="w-4 h-4 text-neutral-400 hover:text-emerald-500" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <span className={`block truncate ${item.completed ? 'line-through text-neutral-400' : 'text-neutral-800 dark:text-neutral-200'}`}>
                          {item.text}
                        </span>
                        <span className="text-[10px] text-neutral-400">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteTodo(item.id)}
                      className="p-1 text-neutral-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
