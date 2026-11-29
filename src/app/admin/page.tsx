'use client';

import React, { useState, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { getAllStudentsAnalytics, ADMIN_PROFILE } from '@/lib/mockData';
import { StudentAnalytics } from '@/types/database';
import { 
  ShieldCheck, 
  Users, 
  Award, 
  AlertTriangle, 
  TrendingUp, 
  Search, 
  Filter, 
  ExternalLink, 
  X, 
  CheckCircle, 
  AlertCircle,
  Eye,
  Lock,
  ArrowUpDown,
  BookOpen,
  Calendar,
  Zap,
  Info
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, role, isLoading, switchUser } = useAuth();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rank' | 'score' | 'accuracy' | 'questions' | 'violations'>('rank');
  const [selectedStudent, setSelectedStudent] = useState<StudentAnalytics | null>(null);

  const cohortAnalytics = useMemo(() => getAllStudentsAnalytics(), []);

  // Filter & Sort
  const filteredStudents = useMemo(() => {
    return cohortAnalytics
      .filter(s =>
        s.profile.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.profile.email.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === 'score') return b.latestScore - a.latestScore;
        if (sortBy === 'accuracy') return b.overallAccuracy - a.overallAccuracy;
        if (sortBy === 'questions') return b.totalQuestionsSolved - a.totalQuestionsSolved;
        if (sortBy === 'violations') return b.totalViolations - a.totalViolations;
        return a.rank - b.rank;
      });
  }, [cohortAnalytics, searchQuery, sortBy]);

  // Cohort stats
  const cohortAvgScore = Math.round(cohortAnalytics.reduce((a, b) => a + b.latestScore, 0) / cohortAnalytics.length);
  const cohortHighestScore = Math.max(...cohortAnalytics.map(s => s.latestScore));
  const totalViolationsCount = cohortAnalytics.reduce((a, b) => a + b.totalViolations, 0);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Strict Role Check: Only role === 'admin' can access
  if (role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto my-16 p-8 bg-white dark:bg-neutral-900 rounded-xl border border-red-200 dark:border-red-900/50 shadow-md text-center">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
          Admin Access Required
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2 mb-6">
          The <code>/admin</code> comparative leaderboard and proctoring controls are strictly reserved for <code>role === &apos;admin&apos;</code>.
        </p>

        <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-lg text-left text-xs mb-6 border border-neutral-200 dark:border-neutral-700">
          <p className="font-semibold text-neutral-800 dark:text-neutral-200">Current Logged-in Account:</p>
          <p className="text-neutral-600 dark:text-neutral-400 mt-0.5">{user?.full_name} ({user?.email})</p>
          <p className="text-amber-600 dark:text-amber-400 font-medium mt-1">Role: {user?.role || 'Guest'}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <button
            onClick={() => {
              switchUser(ADMIN_PROFILE.id);
            }}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Switch to Admin ({ADMIN_PROFILE.full_name})
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2.5 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-lg font-medium text-xs sm:text-sm transition-colors"
          >
            Return to Student Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Admin Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-semibold border border-indigo-300 dark:border-indigo-800 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              Administrative Command Center
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-medium">
              Strict 10-Student Roster Active
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            NEET UG Comparative Cohort Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Real-time proctoring audit, subject accuracy analytics, and full score trajectory for all 10 students.
          </p>
        </div>

        {/* Admin Quick Info Pill */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 text-xs">
            <div className="text-neutral-500 dark:text-neutral-400">Admin Account</div>
            <div className="font-semibold text-neutral-900 dark:text-neutral-100">{user?.full_name || ADMIN_PROFILE.full_name}</div>
          </div>
        </div>
      </div>

      {/* Cohort Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Enrolled Students</span>
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {cohortAnalytics.length} / 10
            </span>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">100% Capped</span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
            Self-signup disabled
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Cohort Average Score</span>
            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {cohortAvgScore}
            </span>
            <span className="text-xs font-medium text-neutral-400">/ 720</span>
          </div>
          <div className="mt-1 text-[11px] text-blue-600 dark:text-blue-400 font-medium">
            All 10 eligible for Govt Medical
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Top Cohort Score</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {cohortHighestScore}
            </span>
            <span className="text-xs font-medium text-neutral-400">/ 720</span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
            Leader: {cohortAnalytics[0].profile.full_name}
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 text-xs font-medium">
            <span>Proctoring Flags Total</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-amber-600">
              {totalViolationsCount}
            </span>
            <span className="text-xs font-medium text-neutral-400">incidents</span>
          </div>
          <div className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
            Logged across 3 Full Mocks
          </div>
        </div>
      </div>

      {/* Leaderboard Table Container */}
      <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-hidden">
        
        {/* Table Filters & Search */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search student name or email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sort:
            </span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="text-xs px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            >
              <option value="rank">Rank (High to Low Score)</option>
              <option value="score">Latest Mock Score</option>
              <option value="accuracy">Overall Accuracy %</option>
              <option value="questions">Questions Solved</option>
              <option value="violations">Proctoring Flags (High to Low)</option>
            </select>
          </div>
        </div>

        {/* The Leaderboard Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4 text-center">Latest Score (/720)</th>
                <th className="py-3 px-4 text-center">Subject Breakdown (P / C / B / Z)</th>
                <th className="py-3 px-4 text-center">Accuracy %</th>
                <th className="py-3 px-4 text-center">Solved Qs</th>
                <th className="py-3 px-4 text-center">Proctoring Flags</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredStudents.map((item) => {
                const latestTest = item.recentMockScores[item.recentMockScores.length - 1];

                return (
                  <tr
                    key={item.profile.id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    {/* Rank */}
                    <td className="py-3 px-4 font-bold">
                      <div className="flex items-center gap-1.5">
                        {item.rank === 1 ? (
                          <span className="w-6 h-6 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center text-xs font-black shadow-xs">
                            1
                          </span>
                        ) : item.rank === 2 ? (
                          <span className="w-6 h-6 rounded-full bg-neutral-300 text-neutral-900 flex items-center justify-center text-xs font-black">
                            2
                          </span>
                        ) : item.rank === 3 ? (
                          <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-black">
                            3
                          </span>
                        ) : (
                          <span className="w-6 h-6 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500 flex items-center justify-center text-xs font-medium">
                            {item.rank}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Student Info */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {item.profile.full_name}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        {item.profile.email}
                      </div>
                    </td>

                    {/* Latest Mock Score */}
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-baseline gap-1 font-bold text-sm text-emerald-600 dark:text-emerald-400">
                        {item.latestScore}
                        <span className="text-[10px] text-neutral-400 font-normal">/ 720</span>
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        Mock #{item.recentMockScores.length}
                      </div>
                    </td>

                    {/* Subject Breakdown (P / C / B / Z) */}
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5 text-xs font-mono font-medium">
                        <span className="text-blue-600 dark:text-blue-400" title="Physics score">
                          {latestTest?.physics_score || 0}
                        </span>
                        <span className="text-neutral-300">/</span>
                        <span className="text-amber-600 dark:text-amber-400" title="Chemistry score">
                          {latestTest?.chemistry_score || 0}
                        </span>
                        <span className="text-neutral-300">/</span>
                        <span className="text-emerald-600 dark:text-emerald-400" title="Botany score">
                          {latestTest?.botany_score || 0}
                        </span>
                        <span className="text-neutral-300">/</span>
                        <span className="text-teal-600 dark:text-teal-400" title="Zoology score">
                          {latestTest?.zoology_score || 0}
                        </span>
                      </div>
                      <div className="text-[9px] text-neutral-400">
                        P:180 &bull; C:180 &bull; B:180 &bull; Z:180
                      </div>
                    </td>

                    {/* Overall Accuracy */}
                    <td className="py-3 px-4 text-center font-semibold text-neutral-800 dark:text-neutral-200">
                      {item.overallAccuracy}%
                    </td>

                    {/* Questions Solved */}
                    <td className="py-3 px-4 text-center font-medium text-neutral-700 dark:text-neutral-300">
                      {item.totalQuestionsSolved}
                    </td>

                    {/* Proctoring Violations */}
                    <td className="py-3 px-4 text-center">
                      {item.totalViolations === 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          0 Flags
                        </span>
                      ) : item.totalViolations <= 2 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          {item.totalViolations} Flags
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 animate-pulse">
                          <AlertCircle className="w-3 h-3 text-red-600" />
                          {item.totalViolations} Flags (Review)
                        </span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedStudent(item)}
                        className="px-3 py-1 rounded bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-medium inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Strict 10-User Access Policy Notice Box */}
      <div className="bg-neutral-50 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 text-xs text-neutral-600 dark:text-neutral-400 flex items-start gap-3">
        <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-neutral-800 dark:text-neutral-200">
            Strict 10-Student Policy & Supabase Security Architecture
          </p>
          <p>
            Public user registration is disabled. Only pre-created records in the <code>profiles</code> table with valid credentials can authenticate. Database Row Level Security (RLS) ensures students only read/write their own targets and mock scores, while Admins (<code>role === &apos;admin&apos;</code>) have full cross-cohort visibility.
          </p>
        </div>
      </div>

      {/* Drill-down Modal for Inspecting a Student */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">
                    Rank #{selectedStudent.rank} in Cohort
                  </span>
                  <span className="text-xs text-neutral-400">
                    ID: {selectedStudent.profile.id}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white mt-1">
                  {selectedStudent.profile.full_name}
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {selectedStudent.profile.email} &bull; NEET Target Year: {selectedStudent.profile.target_year || 2027}
                </p>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                <div className="text-[11px] text-neutral-500">Highest Score</div>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {selectedStudent.highestScore} / 720
                </div>
              </div>
              <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                <div className="text-[11px] text-neutral-500">Overall Accuracy</div>
                <div className="text-lg font-bold text-neutral-800 dark:text-neutral-200">
                  {selectedStudent.overallAccuracy}%
                </div>
              </div>
              <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                <div className="text-[11px] text-neutral-500">Total Flags</div>
                <div className={`text-lg font-bold ${
                  selectedStudent.totalViolations > 2 ? 'text-red-500' : 'text-emerald-500'
                }`}>
                  {selectedStudent.totalViolations}
                </div>
              </div>
            </div>

            {/* Mock Test Score History */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                All Mock Tests Taken
              </h3>
              <div className="space-y-2">
                {selectedStudent.recentMockScores.map((test) => (
                  <div
                    key={test.id}
                    className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {test.test_name}
                      </div>
                      <div className="text-[11px] text-neutral-500 mt-0.5">
                        P: {test.physics_score} | C: {test.chemistry_score} | B: {test.botany_score} | Z: {test.zoology_score}
                      </div>
                      {test.proctoring_notes && (
                        <div className="mt-1 text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {test.proctoring_notes}
                        </div>
                      )}
                    </div>

                    <div className="text-right sm:self-center">
                      <div className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                        {test.total_score} / 720
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        Violations: {test.proctoring_violations}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Subject Precision Bars */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                Subject Accuracy Profile
              </h3>
              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] font-medium mb-1">
                    <span className="text-blue-600 dark:text-blue-400">Physics</span>
                    <span>{selectedStudent.physicsAccuracy}%</span>
                  </div>
                  <div className="w-full bg-neutral-200 dark:bg-neutral-800 rounded-full h-1.5">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${selectedStudent.physicsAccuracy}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-medium mb-1">
                    <span className="text-amber-600 dark:text-amber-400">Chemistry</span>
                    <span>{selectedStudent.chemistryAccuracy}%</span>
                  </div>
                  <div className="w-full bg-neutral-200 dark:bg-neutral-800 rounded-full h-1.5">
                    <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${selectedStudent.chemistryAccuracy}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-medium mb-1">
                    <span className="text-emerald-600 dark:text-emerald-400">Botany</span>
                    <span>{selectedStudent.botanyAccuracy}%</span>
                  </div>
                  <div className="w-full bg-neutral-200 dark:bg-neutral-800 rounded-full h-1.5">
                    <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${selectedStudent.botanyAccuracy}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-medium mb-1">
                    <span className="text-teal-600 dark:text-teal-400">Zoology</span>
                    <span>{selectedStudent.zoologyAccuracy}%</span>
                  </div>
                  <div className="w-full bg-neutral-200 dark:bg-neutral-800 rounded-full h-1.5">
                    <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: `${selectedStudent.zoologyAccuracy}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-between items-center pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <button
                onClick={() => {
                  switchUser(selectedStudent.profile.id);
                  setSelectedStudent(null);
                  router.push('/dashboard');
                }}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Login As {selectedStudent.profile.full_name}
              </button>

              <button
                onClick={() => setSelectedStudent(null)}
                className="px-3.5 py-2 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
