'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { Profile, TestAttempt } from '@/types/database';
import { 
  ShieldCheck, 
  Users, 
  Award, 
  AlertTriangle, 
  TrendingUp, 
  Search, 
  Eye, 
  X, 
  Lock, 
  CheckCircle, 
  AlertCircle,
  Database,
  RefreshCw
} from 'lucide-react';

interface StudentWithAttempts {
  profile: Profile;
  attempts: TestAttempt[];
  latestScore: number;
  highestScore: number;
  avgScore: number;
  overallAccuracy: number;
  totalViolations: number;
  attemptsCount: number;
}

export default function AdminDashboardPage() {
  const { user, role, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [students, setStudents] = useState<StudentWithAttempts[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentWithAttempts | null>(null);

  // Load real student profiles and attempts from Supabase
  const loadCohortData = async () => {
    setIsLoading(true);
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: profiles, error: pError } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'student')
          .order('created_at', { ascending: true });

        if (!pError && profiles) {
          // Fetch all attempts for these students
          const { data: attempts, error: aError } = await supabase
            .from('test_attempts')
            .select('*')
            .order('created_at', { ascending: false });

          const attemptsMap: Record<string, TestAttempt[]> = {};
          if (attempts) {
            attempts.forEach((att: TestAttempt) => {
              if (!attemptsMap[att.user_id]) attemptsMap[att.user_id] = [];
              attemptsMap[att.user_id].push(att);
            });
          }

          const aggregated: StudentWithAttempts[] = profiles.map((p: Profile) => {
            const studentAttempts = attemptsMap[p.id] || [];
            const latestScore = studentAttempts[0]?.score || 0;
            const highestScore = studentAttempts.length > 0 ? Math.max(...studentAttempts.map(a => a.score)) : 0;
            const avgScore = studentAttempts.length > 0
              ? Math.round(studentAttempts.reduce((acc, a) => acc + a.score, 0) / studentAttempts.length)
              : 0;
            const overallAccuracy = studentAttempts.length > 0
              ? Math.round((studentAttempts.reduce((acc, a) => acc + a.accuracy, 0) / studentAttempts.length) * 10) / 10
              : 0;
            const totalViolations = studentAttempts.reduce((acc, a) => acc + a.violation_count, 0);

            return {
              profile: p,
              attempts: studentAttempts,
              latestScore,
              highestScore,
              avgScore,
              overallAccuracy,
              totalViolations,
              attemptsCount: studentAttempts.length,
            };
          });

          // Sort by latest score descending
          aggregated.sort((a, b) => b.latestScore - a.latestScore);
          setStudents(aggregated);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Error fetching Supabase cohort data:', err);
      }
    }

    // Clean empty state if Supabase not configured or no records
    setStudents([]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadCohortData();
  }, [user]);

  // Filter students by search
  const filtered = useMemo(() => {
    return students.filter(s =>
      s.profile.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.profile.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  // Cohort summary metrics
  const cohortMetrics = useMemo(() => {
    const totalStudents = students.length;
    const attemptedStudents = students.filter(s => s.attemptsCount > 0);
    const avgScore = attemptedStudents.length > 0
      ? Math.round(attemptedStudents.reduce((acc, s) => acc + s.latestScore, 0) / attemptedStudents.length)
      : 0;
    const highestScore = students.length > 0 ? Math.max(...students.map(s => s.highestScore), 0) : 0;
    const totalViolations = students.reduce((acc, s) => acc + s.totalViolations, 0);

    return { totalStudents, avgScore, highestScore, totalViolations };
  }, [students]);

  if (authLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Strict Role Gate: Only role === 'admin'
  if (role !== 'admin') {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white dark:bg-neutral-900 rounded-2xl border border-red-200 dark:border-red-900 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Admin Access Required</h2>
        <p className="text-xs text-neutral-500">
          This dashboard queries live cohort records and is restricted to administrators.
        </p>
        <button
          onClick={() => router.push('/dashboard')}
          className="px-4 py-2 bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-lg text-xs font-semibold"
        >
          Return to Student Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 font-semibold border border-indigo-300 dark:border-indigo-800 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              Administrative Command Center
            </span>
            <span className="text-xs text-neutral-400">Live Supabase Database View</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            Comparative Cohort Leaderboard & Proctoring Records
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Real student scores, subject precision metrics, and anti-cheating incident audits.
          </p>
        </div>

        <button
          onClick={loadCohortData}
          disabled={isLoading}
          className="px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Supabase Data
        </button>
      </div>

      {/* Cohort Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Enrolled Students</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">
            {cohortMetrics.totalStudents} / 10
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">Strict Quota</div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Cohort Average Score</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">
            {cohortMetrics.avgScore} <span className="text-xs text-neutral-400 font-normal">/ 720</span>
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">Active Attempts</div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Highest Cohort Score</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-600">
            {cohortMetrics.highestScore} <span className="text-xs text-neutral-400 font-normal">/ 720</span>
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">Top Performer</div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Total Proctoring Flags</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-600">
            {cohortMetrics.totalViolations}
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">Across All Tests</div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-hidden">
        
        {/* Table Search */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search student by name or email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="text-xs text-neutral-400">
            Showing {filtered.length} Students
          </div>
        </div>

        {/* Table Content */}
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="mt-2 text-xs text-neutral-500">Querying live Supabase student profiles and attempts...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Database className="w-10 h-10 text-neutral-400 mx-auto opacity-50" />
            <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200">
              No Student Profiles Found in Supabase
            </h3>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Execute <code>supabase/seed.sql</code> or create student accounts in the Supabase Dashboard to populate the 10-student cohort.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-[11px] uppercase font-semibold">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4 text-center">Latest Score</th>
                  <th className="py-3 px-4 text-center">Highest Score</th>
                  <th className="py-3 px-4 text-center">Accuracy %</th>
                  <th className="py-3 px-4 text-center">Tests Taken</th>
                  <th className="py-3 px-4 text-center">Proctoring Flags</th>
                  <th className="py-3 px-4 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:border-neutral-800">
                {filtered.map((item, idx) => (
                  <tr key={item.profile.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="py-3 px-4 font-bold">#{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-neutral-900 dark:text-white">
                        {item.profile.full_name}
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        {item.profile.email}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-emerald-600">
                      {item.latestScore > 0 ? `${item.latestScore}/720` : '—'}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-neutral-800 dark:text-neutral-200">
                      {item.highestScore > 0 ? `${item.highestScore}/720` : '—'}
                    </td>
                    <td className="py-3 px-4 text-center font-medium">
                      {item.overallAccuracy > 0 ? `${item.overallAccuracy}%` : '—'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[11px] font-mono">
                        {item.attemptsCount}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-bold">
                      <span className={item.totalViolations > 0 ? 'text-amber-500' : 'text-emerald-500'}>
                        {item.totalViolations}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedStudent(item)}
                        className="px-3 py-1 rounded bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Student Details Inspection Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 max-w-xl w-full p-6 space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  {selectedStudent.profile.full_name}
                </h3>
                <p className="text-xs text-neutral-400">{selectedStudent.profile.email}</p>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-white rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Test attempts history */}
            <div className="space-y-3">
              <div className="font-bold text-xs uppercase tracking-wider text-neutral-400">
                Mock Test History ({selectedStudent.attempts.length})
              </div>

              {selectedStudent.attempts.length === 0 ? (
                <div className="py-6 text-center text-xs text-neutral-400">
                  No mock test submissions logged yet for this student.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedStudent.attempts.map((att) => (
                    <div
                      key={att.id}
                      className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-neutral-800 dark:text-neutral-200">
                          Mock Set #{att.mock_set_number}
                        </div>
                        <div className="text-[10px] text-neutral-400 mt-0.5 font-mono">
                          P: {att.physics_score} | C: {att.chemistry_score} | B: {att.botany_score} | Z: {att.zoology_score}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-bold text-emerald-600 text-sm">
                          {att.score} / 720
                        </div>
                        <div className="text-[10px] text-neutral-400">
                          Violations: {att.violation_count} &bull; {att.submission_type}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 text-right">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-lg text-xs font-semibold"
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
