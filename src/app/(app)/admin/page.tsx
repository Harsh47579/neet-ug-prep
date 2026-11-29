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
  Layers,
  Play,
  Trash2,
  Send,
  ShieldAlert,
  Sparkles,
  Loader2,
  Check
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
  const { user, role, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [activeAdminTab, setActiveAdminTab] = useState<'proctored' | 'cohort'>('proctored');

  const [students, setStudents] = useState<StudentAnalytics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentAnalytics | null>(null);

  // Proctored Test Launch Form States
  const [testTitle, setTestTitle] = useState('All-India NEET-UG Proctored Mock Test #1');
  const [startMode, setStartMode] = useState<'now' | 'scheduled'>('now');
  const [scheduledDateTime, setScheduledDateTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(180);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [selectAllUsers, setSelectAllUsers] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationMsg, setGenerationMsg] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Live Proctored Tests Monitor State
  const [proctoredTests, setProctoredTests] = useState<any[]>([]);
  const [isLoadingTests, setIsLoadingTests] = useState(false);

  const loadProctoredTests = async () => {
    setIsLoadingTests(true);
    try {
      const res = await fetch('/api/admin/proctored-tests');
      const json = await res.json();
      if (json.success && Array.isArray(json.tests)) {
        setProctoredTests(json.tests);
      }
    } catch (e) {
      console.warn('Error loading proctored tests:', e);
    } finally {
      setIsLoadingTests(false);
    }
  };

  const handleCreateProctoredTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim() || isGenerating) return;

    setIsGenerating(true);
    setGenerationMsg(null);
    setGenerationError(null);

    try {
      const res = await fetch('/api/admin/create-proctored-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: testTitle.trim(),
          userIds: selectedUserIds,
          selectAll: selectAllUsers,
          startMode,
          scheduledStartAt: startMode === 'scheduled' ? scheduledDateTime : undefined,
          durationMinutes,
          adminUserId: user?.id,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setGenerationMsg(json.message);
        loadProctoredTests();
      } else {
        setGenerationError(json.error || 'Failed to generate test.');
      }
    } catch (err: any) {
      setGenerationError(err.message || 'Error communicating with test generation server.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteTest = async (testId: string) => {
    if (!confirm('Are you sure you want to delete this proctored test and all student assignments?')) return;
    try {
      await fetch(`/api/admin/proctored-tests?testId=${encodeURIComponent(testId)}`, { method: 'DELETE' });
      setProctoredTests(prev => prev.filter(t => t.id !== testId));
    } catch (e) {}
  };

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
    loadProctoredTests();
    const interval = setInterval(() => {
      loadCohortData();
      loadProctoredTests();
    }, 15000); // Poll cohort and proctored test statuses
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
          onClick={() => {
            loadCohortData();
            loadProctoredTests();
          }}
          disabled={isLoading || isLoadingTests}
          className="px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-bold flex items-center gap-2 transition-colors self-start md:self-auto shrink-0 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading || isLoadingTests ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Admin Mode Tab Switcher */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700/80 w-fit text-xs">
        <button
          type="button"
          onClick={() => setActiveAdminTab('proctored')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
            activeAdminTab === 'proctored'
              ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Launch Proctored Test & Live Monitor</span>
          <span className="px-1.5 py-0.2 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-mono">
            {proctoredTests.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveAdminTab('cohort')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
            activeAdminTab === 'cohort'
              ? 'bg-white dark:bg-neutral-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Cohort Intelligence & Leaderboard</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: LAUNCH PROCTORED TEST & LIVE MONITOR */}
      {/* ============================================================== */}
      {activeAdminTab === 'proctored' && (
        <div className="space-y-8">
          
          {/* Generation Alerts */}
          {generationMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="font-semibold">{generationMsg}</span>
              </div>
              <button onClick={() => setGenerationMsg(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {generationError && (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 text-xs text-red-800 dark:text-red-200 flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                <span className="font-semibold">{generationError}</span>
              </div>
              <button onClick={() => setGenerationError(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Form: Generate & Launch Proctored Test */}
          <form
            onSubmit={handleCreateProctoredTest}
            className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                    Create & Trigger 3-Hour Proctored NEET-UG Test
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Pulls 180 NCERT Moderate questions (45P + 45C + 45B + 45Z) with strict anti-cheating full-screen proctoring.
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>Auto-Top-Up via Gemini API</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              
              {/* Test Title Input */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="font-bold text-neutral-700 dark:text-neutral-300">
                  Proctored Test Title
                </label>
                <input
                  type="text"
                  required
                  value={testTitle}
                  onChange={e => setTestTitle(e.target.value)}
                  placeholder="e.g. All-India NEET-UG Live Proctored Mock Test #1"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* Start Mode Options */}
              <div className="space-y-2">
                <label className="font-bold text-neutral-700 dark:text-neutral-300">
                  Test Start Time Schedule
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStartMode('now')}
                    className={`py-2.5 px-3 rounded-xl font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      startMode === 'now'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Start Now (Instant)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStartMode('scheduled')}
                    className={`py-2.5 px-3 rounded-xl font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      startMode === 'scheduled'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Schedule for Later</span>
                  </button>
                </div>

                {startMode === 'scheduled' && (
                  <div className="pt-2 animate-in fade-in">
                    <input
                      type="datetime-local"
                      required={startMode === 'scheduled'}
                      value={scheduledDateTime}
                      onChange={e => setScheduledDateTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white text-xs outline-none"
                    />
                    <p className="text-[10px] text-neutral-400 mt-1">
                      Students will see a live countdown timer until this exact start moment arrives.
                    </p>
                  </div>
                )}
              </div>

              {/* Duration Settings */}
              <div className="space-y-2">
                <label className="font-bold text-neutral-700 dark:text-neutral-300">
                  Exam Duration
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="30"
                    max="300"
                    value={durationMinutes}
                    onChange={e => setDurationMinutes(Number(e.target.value))}
                    className="w-32 px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white font-mono font-bold text-xs"
                  />
                  <span className="text-neutral-500 font-semibold">Minutes (3 Hours NTA Standard)</span>
                </div>
                <p className="text-[10px] text-neutral-400">
                  Default: 180 Minutes (10,800 seconds) with autosave every 30 seconds.
                </p>
              </div>

              {/* Student Checklist Selection */}
              <div className="space-y-2 md:col-span-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-neutral-700 dark:text-neutral-300">
                    Assign Students ({selectAllUsers ? students.length : selectedUserIds.length} Selected)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectAllUsers) {
                        setSelectAllUsers(false);
                        setSelectedUserIds([]);
                      } else {
                        setSelectAllUsers(true);
                        setSelectedUserIds(students.map(s => s.profile.id));
                      }
                    }}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {selectAllUsers ? 'Deselect All' : 'Select All Students'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1">
                  {students.map(s => {
                    const isChecked = selectAllUsers || selectedUserIds.includes(s.profile.id);

                    return (
                      <label
                        key={s.profile.id}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-800'
                            : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={e => {
                            if (selectAllUsers) {
                              setSelectAllUsers(false);
                              setSelectedUserIds(students.filter(other => other.profile.id !== s.profile.id).map(o => o.profile.id));
                            } else {
                              if (e.target.checked) {
                                setSelectedUserIds(prev => [...prev, s.profile.id]);
                              } else {
                                setSelectedUserIds(prev => prev.filter(id => id !== s.profile.id));
                              }
                            }
                          }}
                          className="rounded text-indigo-600 focus:ring-indigo-500"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-neutral-900 dark:text-white truncate">
                            {s.profile.full_name}
                          </div>
                          <div className="text-[10px] text-neutral-400 truncate">
                            {s.profile.email}
                          </div>
                        </div>
                        {s.isOnline && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Online now" />
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Launch Button */}
            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={isGenerating}
                className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg hover:shadow-indigo-500/25 transition-all"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Assembling 180 NCERT Questions via Gemini...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Generate & Launch Proctored NEET Test</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Section 2: Live Proctored Tests Monitor Table */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800 gap-2">
              <div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  Live Proctored Tests Monitor
                </h3>
                <p className="text-xs text-neutral-500">
                  Track student test progression, real-time proctoring tab-switch flags, and final NTA scores out of 720.
                </p>
              </div>

              <div className="text-xs font-mono font-bold text-neutral-400">
                {proctoredTests.length} Total Tests Generated
              </div>
            </div>

            {proctoredTests.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-400 space-y-2">
                <ShieldAlert className="w-8 h-8 mx-auto text-neutral-300 dark:text-neutral-700" />
                <p className="font-semibold text-neutral-600 dark:text-neutral-300">
                  No proctored tests triggered yet.
                </p>
                <p className="text-[11px]">
                  Use the generator above to trigger your first live or scheduled 180-Q examination!
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {proctoredTests.map((t: any) => (
                  <div
                    key={t.id}
                    className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-850 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-700/60 gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white">
                            {t.title}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 font-bold">
                            180 Questions (720M)
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400 mt-0.5 flex items-center gap-2">
                          <span>Scheduled: {new Date(t.scheduled_start_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                          <span>&bull;</span>
                          <span>Duration: {t.duration_minutes || 180} mins</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDeleteTest(t.id)}
                          className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Test</span>
                        </button>
                      </div>
                    </div>

                    {/* Assigned Students Roster */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                        Assigned Students & Live Status ({t.assignments?.length || 0})
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {(t.assignments || []).map((asg: any) => {
                          let badge = (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300">
                              Pending Start
                            </span>
                          );

                          if (asg.status === 'in_progress') {
                            badge = (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 animate-pulse flex items-center gap-1">
                                <Circle className="w-2 h-2 fill-blue-600" /> Exam In Progress
                              </span>
                            );
                          } else if (asg.status === 'submitted') {
                            badge = (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                                <Check className="w-3 h-3 text-emerald-600" /> Completed
                              </span>
                            );
                          } else if (asg.status === 'auto_submitted_violation') {
                            badge = (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3 text-red-600" /> Auto-Terminated (3 Strikes)
                              </span>
                            );
                          }

                          return (
                            <div
                              key={asg.id || asg.user_id}
                              className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <div className="font-bold text-xs text-neutral-900 dark:text-white truncate">
                                  {asg.student_name}
                                </div>
                                {badge}
                              </div>

                              <div className="text-[11px] text-neutral-400 truncate">
                                {asg.student_email}
                              </div>

                              <div className="pt-2 border-t border-neutral-100 dark:border-neutral-700 flex items-center justify-between text-xs">
                                <div>
                                  <span className="text-[10px] text-neutral-400">Score: </span>
                                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                                    {asg.score !== null && asg.score !== undefined ? `${asg.score} / 720` : '—'}
                                  </span>
                                </div>

                                <div>
                                  <span className="text-[10px] text-neutral-400">Warnings: </span>
                                  <span className={`font-mono font-bold ${asg.tab_switches >= 3 ? 'text-red-600' : asg.tab_switches > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                                    {asg.tab_switches || 0}/3 Strikes
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: COHORT INTELLIGENCE & LEADERBOARD */}
      {/* ============================================================== */}
      {activeAdminTab === 'cohort' && (
        <div className="space-y-6">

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
        </div>
      )}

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
