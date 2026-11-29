'use client';

import React, { useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { getStudentAnalytics, INITIAL_STUDENTS } from '@/lib/mockData';
import { PersonalProgressChart } from '@/components/PersonalProgressChart';
import { ToDosSection } from '@/components/ToDosSection';
import { KaTexFormula } from '@/components/KaTexFormula';
import { 
  Award, 
  Target, 
  CheckCircle, 
  AlertCircle, 
  BookOpen, 
  Flame, 
  Clock, 
  ArrowUpRight,
  ShieldAlert,
  Zap,
  Atom,
  TestTubes,
  Leaf,
  Dna
} from 'lucide-react';

export default function StudentDashboard() {
  const { user, role, isLoading } = useAuth();
  const router = useRouter();

  // If user is admin viewing student dashboard, show student 1's view by default with selector
  const activeStudentId = user?.role === 'student' ? user.id : INITIAL_STUDENTS[0].id;
  const analytics = useMemo(() => getStudentAnalytics(activeStudentId), [activeStudentId]);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 text-center">
        <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-100">Session Required</h2>
        <p className="text-sm text-neutral-500 mt-2 mb-4">Please log in to access your personal dashboard.</p>
        <button
          onClick={() => router.push('/login')}
          className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium text-sm"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-600 fill-emerald-600" />
              NEET UG 2027 Aspirant
            </span>
            {role === 'admin' && (
              <span className="text-xs px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-medium">
                Admin Previewing Student: {analytics.profile.full_name}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            Welcome, {user.role === 'student' ? user.full_name : analytics.profile.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Target: 720/720 | AIIMS New Delhi Benchmark &bull; 155 Days to NEET UG Exam
          </p>
        </div>

        {/* Quick Streak & Rank Pill */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
            <div>
              <div className="text-xs font-bold text-amber-900 dark:text-amber-200">14-Day Streak</div>
              <div className="text-[10px] text-amber-600 dark:text-amber-400">Consistent Problem Solving</div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
            <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">Rank #{analytics.rank}</div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400">In 10-Student Cohort</div>
            </div>
          </div>
        </div>
      </div>

      {/* Top 4 Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Latest Mock Score</span>
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {analytics.latestScore}
            </span>
            <span className="text-xs font-semibold text-neutral-400">/ 720</span>
          </div>
          <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5">
            <ArrowUpRight className="w-3 h-3" />
            Top 1% Percentile
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Overall Accuracy</span>
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {analytics.overallAccuracy}%
            </span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
            Across 4 Subjects
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Questions Solved (7d)</span>
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {analytics.totalQuestionsSolved}
            </span>
            <span className="text-xs font-semibold text-neutral-400">MCQs</span>
          </div>
          <div className="mt-1 text-[11px] text-blue-600 dark:text-blue-400 font-medium">
            Velocity: ~130 Qs/day
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Proctoring Record</span>
            <ShieldAlert className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className={`text-2xl font-bold ${
              analytics.totalViolations > 2 ? 'text-amber-600' : 'text-emerald-600 dark:text-emerald-400'
            }`}>
              {analytics.totalViolations}
            </span>
            <span className="text-xs font-medium text-neutral-400">flags</span>
          </div>
          <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            {analytics.totalViolations === 0 ? 'Flawless Integrity' : 'Minor Tab Switch'}
          </div>
        </div>
      </div>

      {/* KaTeX High-Yield Formula Flashcard (Lightning-fast equation rendering) */}
      <div className="bg-gradient-to-r from-emerald-900/10 via-neutral-100 to-emerald-900/10 dark:from-emerald-950/40 dark:via-neutral-900 dark:to-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800/60 p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h3 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wide">
              Fast KaTeX &bull; NEET High-Yield Formulas of the Day
            </h3>
          </div>
          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Zero-lag Math Engine</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Formula 1: Physics */}
          <div className="bg-white dark:bg-neutral-800/80 p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-700/80 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-semibold text-blue-600 dark:text-blue-400 mb-1.5">
              <span>PHYSICS: Photoelectric Effect</span>
              <span className="text-[10px] text-neutral-400">Modern Physics</span>
            </div>
            <div className="py-2 text-center overflow-x-auto text-neutral-800 dark:text-neutral-100">
              <KaTexFormula math="K_{max} = h\nu - \Phi_0 = hc \left(\frac{1}{\lambda} - \frac{1}{\lambda_0}\right)" block />
            </div>
          </div>

          {/* Formula 2: Chemistry */}
          <div className="bg-white dark:bg-neutral-800/80 p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-700/80 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-semibold text-amber-600 dark:text-amber-400 mb-1.5">
              <span>CHEMISTRY: Gibbs Free Energy</span>
              <span className="text-[10px] text-neutral-400">Thermodynamics</span>
            </div>
            <div className="py-2 text-center overflow-x-auto text-neutral-800 dark:text-neutral-100">
              <KaTexFormula math="\Delta G^\circ = \Delta H^\circ - T\Delta S^\circ = -RT \ln K_{eq}" block />
            </div>
          </div>

          {/* Formula 3: Biology / Genetics */}
          <div className="bg-white dark:bg-neutral-800/80 p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-700/80 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mb-1.5">
              <span>BIOLOGY: Hardy-Weinberg</span>
              <span className="text-[10px] text-neutral-400">Genetics & Evolution</span>
            </div>
            <div className="py-2 text-center overflow-x-auto text-neutral-800 dark:text-neutral-100">
              <KaTexFormula math="p^2 + 2pq + q^2 = 1 \quad \text{where } p + q = 1" block />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Personal Progress Chart + Daily To-Do Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Personal Progress Chart */}
        <div className="lg:col-span-7 space-y-6">
          <PersonalProgressChart
            progressHistory={analytics.progressHistory}
            mockScores={analytics.recentMockScores}
          />

          {/* Subject-Wise Accuracy Matrix */}
          <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-xs">
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100 mb-1 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              NEET Subject Accuracy Breakdown
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
              Individual precision metrics across the 4 core NEET disciplines (each 180 marks)
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Physics */}
              <div className="p-3 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50">
                <div className="flex items-center gap-1.5 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                  <Atom className="w-4 h-4" />
                  Physics
                </div>
                <div className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                  {analytics.physicsAccuracy}%
                </div>
                <div className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Avg 168 / 180 Marks
                </div>
              </div>

              {/* Chemistry */}
              <div className="p-3 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 text-xs font-semibold">
                  <TestTubes className="w-4 h-4" />
                  Chemistry
                </div>
                <div className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                  {analytics.chemistryAccuracy}%
                </div>
                <div className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Avg 172 / 180 Marks
                </div>
              </div>

              {/* Botany */}
              <div className="p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50">
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                  <Leaf className="w-4 h-4" />
                  Botany
                </div>
                <div className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                  {analytics.botanyAccuracy}%
                </div>
                <div className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Avg 177 / 180 Marks
                </div>
              </div>

              {/* Zoology */}
              <div className="p-3 rounded-lg bg-teal-50/50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-900/50">
                <div className="flex items-center gap-1.5 text-teal-700 dark:text-teal-300 text-xs font-semibold">
                  <Dna className="w-4 h-4" />
                  Zoology
                </div>
                <div className="mt-2 text-xl font-bold text-neutral-900 dark:text-white">
                  {analytics.zoologyAccuracy}%
                </div>
                <div className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Avg 175 / 180 Marks
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Daily To-Do & Target Tracker */}
        <div className="lg:col-span-5 space-y-6">
          <ToDosSection />

          {/* Recent Mock Test History Table */}
          <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-3 flex items-center justify-between">
              <span>Recent Full Mock Tests</span>
              <span className="text-[10px] text-emerald-600 font-medium">NTA Standard (720M)</span>
            </h3>

            <div className="space-y-2">
              {analytics.recentMockScores.map((test, index) => (
                <div
                  key={test.id}
                  className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/40 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-neutral-800 dark:text-neutral-200">
                      {test.test_name}
                    </div>
                    <div className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                      P: {test.physics_score} | C: {test.chemistry_score} | B: {test.botany_score} | Z: {test.zoology_score}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      {test.total_score} <span className="text-[10px] text-neutral-400 font-normal">/ 720</span>
                    </div>
                    <div className="text-[10px] text-neutral-500 dark:text-neutral-400">
                      Rank #{test.rank}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
