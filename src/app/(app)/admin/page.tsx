'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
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
  RefreshCw,
  Clock,
  Zap,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  FileText,
  Activity,
  Layers
} from 'lucide-react';

interface StudentAnalytics {
  profile: {
    id: string;
    full_name: string;
    email: string;
    created_at: string;
  };
  isOnline: boolean;
  lastSeenText: string;
  lastActiveAt: string;
  activeMinutes: number;
  activeTimeFormatted: string;
  practiceSolved: number;
  attemptsCount: number;
  latestScore: number;
  highestScore: number;
  avgScore: number;
  totalViolations: number;
  subjectAccuracy: {
    physics: number;
    chemistry: number;
    botany: number;
    zoology: number;
  };
  todoStats: {
    total: number;
    completed: number;
    rate: number;
    items: any[];
  };
  attempts: any[];
  recentMistakes: any[];
}

export default function AdminDashboardPage() {
  const { role, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [students, setStudents] = useState<StudentAnalytics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentAnalytics | null>(null);

  const loadCohortData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/cohort');
      const json = await res.json();
      if (json.success && Array.isArray(json.students)) {
        setStudents(json.students);
      }
    } catch (err) {
      console.warn('Error fetching cohort analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCohortData();
    const interval = setInterval(loadCohortData, 30000); // Poll fresh heartbeat status every 30s
    return () => clearInterval(interval);
  }, []);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase();
    return students.filter(s =>
      s.profile.full_name.toLowerCase().includes(q) ||
      s.profile.email.toLowerCase().includes(q)
    );
  }, [students, searchQuery]);

  const cohortMetrics = useMemo(() => {
    const totalStudents = students.length;
    const activeNow = students.filter(s => s.isOnline).length;
    const avgScore = students.length > 0
      ? Math.round(students.reduce((acc, s) => acc + s.avgScore, 0) / students.length)
      : 0;
    const highestScore = students.length > 0 ? Math.max(...students.map(s => s.highestScore), 0) : 0;
    const totalViolations = students.reduce((acc, s) => acc + s.totalViolations, 0);
    const totalPracticeSolved = students.reduce((acc, s) => acc + s.practiceSolved, 0);

    return { totalStudents, activeNow, avgScore, highestScore, totalViolations, totalPracticeSolved };
  }, [students]);

  if (authLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto flex items-center justify-center min-h-[50vh]">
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
          This dashboard contains student cohort usage analytics and is restricted to administrators.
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
            <span className="text-xs text-neutral-400">Live 10-Student Cohort View</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1.5 tracking-tight">
            Student Usage, Score & Proctoring Analytics
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Real-time active minutes, online heartbeats, subject accuracy, and anti-cheating incident audits.
          </p>
        </div>

        <button
          onClick={loadCohortData}
          disabled={isLoading}
          className="px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-bold flex items-center gap-2 transition-colors self-start md:self-auto shrink-0 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Analytics
        </button>
      </div>

      {/* Cohort Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Enrolled Students</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <span>{cohortMetrics.totalStudents}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold">
              {cohortMetrics.activeNow} Online Now
            </span>
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">Full 10-Student Cohort</div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Cohort Average Score</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">
            {cohortMetrics.avgScore} <span className="text-xs text-neutral-400 font-normal">/ 720</span>
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">Across All Proctored Sets</div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Highest Cohort Score</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-600">
            {cohortMetrics.highestScore} <span className="text-xs text-neutral-400 font-normal">/ 720</span>
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">Top Performer Benchmark</div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Proctoring Flags</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-600">
            {cohortMetrics.totalViolations}
          </div>
          <div className="text-[11px] text-neutral-400 mt-0.5">{cohortMetrics.totalPracticeSolved}+ Drills Solved</div>
        </div>
      </div>

      {/* Main Students Analytics Table */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-hidden">
        
        {/* Table Search & Meta */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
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
            Displaying {filtered.length} Students &bull; Click any student to drill down
          </div>
        </div>

        {/* Table Content */}
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="mt-2 text-xs text-neutral-500">Compiling real-time student activity and scores...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Users className="w-10 h-10 text-neutral-400 mx-auto opacity-50" />
            <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200">
              No Students Found
            </h3>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              No student profiles match &quot;{searchQuery}&quot;. Clear search to view all 10 cohort members.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-[11px] uppercase font-semibold">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Student & Status</th>
                  <th className="py-3 px-4 text-center">Time Spent</th>
                  <th className="py-3 px-4 text-center">Drills Solved</th>
                  <th className="py-3 px-4 text-center">Highest Score</th>
                  <th className="py-3 px-4 text-center">Avg Score</th>
                  <th className="py-3 px-4 text-center">Subject Precision</th>
                  <th className="py-3 px-4 text-center">Flags</th>
                  <th className="py-3 px-4 text-right">Drill-Down</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:border-neutral-800">
                {filtered.map((item, idx) => (
                  <tr 
                    key={item.profile.id} 
                    onClick={() => setSelectedStudent(item)}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold">#{idx + 1}</td>
                    
                    {/* Student Name & Online Badge */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-900 dark:text-white">
                          {item.profile.full_name}
                        </span>
                        {item.isOnline ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.2 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Online
                          </span>
                        ) : (
                          <span className="text-[10px] text-neutral-400">
                            {item.lastSeenText}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        {item.profile.email}
                      </div>
                    </td>

                    {/* Time Spent */}
                    <td className="py-3 px-4 text-center font-medium font-mono text-xs">
                      {item.activeTimeFormatted}
                    </td>

                    {/* Drills Solved */}
                    <td className="py-3 px-4 text-center font-mono text-xs font-semibold text-teal-600 dark:text-teal-400">
                      {item.practiceSolved} Qs
                    </td>

                    {/* Highest Score */}
                    <td className="py-3 px-4 text-center font-bold text-amber-600">
                      {item.highestScore > 0 ? `${item.highestScore}/720` : '—'}
                    </td>

                    {/* Avg Score */}
                    <td className="py-3 px-4 text-center font-semibold text-neutral-800 dark:text-neutral-200">
                      {item.avgScore > 0 ? `${item.avgScore}/720` : '—'}
                    </td>

                    {/* Subject Accuracy Mini Tags */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1 text-[10px] font-mono">
                        <span className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold" title="Physics Accuracy">
                          P:{item.subjectAccuracy.physics}%
                        </span>
                        <span className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold" title="Chemistry Accuracy">
                          C:{item.subjectAccuracy.chemistry}%
                        </span>
                        <span className="px-1 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold" title="Botany Accuracy">
                          B:{item.subjectAccuracy.botany}%
                        </span>
                        <span className="px-1 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold" title="Zoology Accuracy">
                          Z:{item.subjectAccuracy.zoology}%
                        </span>
                      </div>
                    </td>

                    {/* Proctoring Flags */}
                    <td className="py-3 px-4 text-center font-bold">
                      <span className={item.totalViolations > 0 ? 'text-amber-500 font-bold' : 'text-emerald-500'}>
                        {item.totalViolations}
                      </span>
                    </td>

                    {/* Action Button */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStudent(item);
                        }}
                        className="px-3 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Individual Student Detailed Drill-Down Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 max-w-2xl w-full p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                    {selectedStudent.profile.full_name}
                  </h3>
                  {selectedStudent.isOnline ? (
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Online Now
                    </span>
                  ) : (
                    <span className="text-[10px] text-neutral-400">
                      {selectedStudent.lastSeenText}
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">{selectedStudent.profile.email}</p>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="p-2 text-neutral-400 hover:text-neutral-700 dark:hover:text-white rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student Vital Performance Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 text-center">
                <div className="text-[10px] font-bold uppercase text-neutral-400">Total Time Active</div>
                <div className="text-base font-extrabold text-neutral-900 dark:text-white mt-1">
                  {selectedStudent.activeTimeFormatted}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 text-center">
                <div className="text-[10px] font-bold uppercase text-neutral-400">Practice Drills</div>
                <div className="text-base font-extrabold text-teal-600 dark:text-teal-400 mt-1">
                  {selectedStudent.practiceSolved} Solved
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 text-center">
                <div className="text-[10px] font-bold uppercase text-neutral-400">Highest Score</div>
                <div className="text-base font-extrabold text-amber-600 mt-1">
                  {selectedStudent.highestScore} / 720
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 text-center">
                <div className="text-[10px] font-bold uppercase text-neutral-400">Planner Rate</div>
                <div className="text-base font-extrabold text-emerald-600 mt-1">
                  {selectedStudent.todoStats.rate}%
                </div>
              </div>
            </div>

            {/* Test attempts history */}
            <div className="space-y-3">
              <div className="font-bold text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center justify-between">
                <span>Mock Test History ({selectedStudent.attempts.length})</span>
                <span className="text-[10px] text-neutral-400">NTA Standard 720 Marks</span>
              </div>

              {selectedStudent.attempts.length === 0 ? (
                <div className="py-6 text-center text-xs text-neutral-400 bg-neutral-50 dark:bg-neutral-800/40 rounded-xl">
                  No mock test submissions logged yet for this student.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedStudent.attempts.map((att, aIdx) => (
                    <div
                      key={att.id || aIdx}
                      className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-neutral-900 dark:text-white">
                            Mock Test Set #{att.mock_set_number}
                          </span>
                          <span className="text-[10px] text-neutral-400">
                            {att.created_at ? new Date(att.created_at).toLocaleDateString() : 'Recent'}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-500 mt-1 font-mono flex items-center gap-2">
                          <span>P: {att.physics_score}</span>
                          <span>&bull;</span>
                          <span>C: {att.chemistry_score}</span>
                          <span>&bull;</span>
                          <span>B: {att.botany_score}</span>
                          <span>&bull;</span>
                          <span>Z: {att.zoology_score}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <div className="text-right">
                          <div className="font-extrabold text-emerald-600 text-sm">
                            {att.score} / 720
                          </div>
                          <div className="text-[10px] text-neutral-400">
                            {att.violation_count > 0 ? (
                              <span className="text-amber-500 font-semibold">{att.violation_count} flags &bull; {att.submission_type}</span>
                            ) : (
                              <span className="text-emerald-500 font-medium">Clean submission</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Daily Planner & To-Dos */}
            <div className="space-y-3">
              <div className="font-bold text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center justify-between">
                <span>Daily Study Planner ({selectedStudent.todoStats.completed}/{selectedStudent.todoStats.total} Completed)</span>
                <span className="text-[10px] font-bold text-emerald-600">{selectedStudent.todoStats.rate}% Done</span>
              </div>

              <div className="space-y-2">
                {selectedStudent.todoStats.items.length === 0 ? (
                  <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 text-neutral-400 text-xs">
                    No active study targets logged for today.
                  </div>
                ) : (
                  selectedStudent.todoStats.items.map((todo: any, tIdx: number) => (
                    <div 
                      key={todo.id || tIdx}
                      className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 flex items-center gap-2.5 text-xs"
                    >
                      {todo.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-neutral-400 shrink-0" />
                      )}
                      <span className={`leading-snug ${todo.completed ? 'line-through text-neutral-400' : 'text-neutral-800 dark:text-neutral-200 font-medium'}`}>
                        {todo.text}
                      </span>
                      <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300 shrink-0">
                        {todo.category}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Close Button */}
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 text-right">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-5 py-2.5 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-xl text-xs font-bold transition-colors"
              >
                Close Inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
