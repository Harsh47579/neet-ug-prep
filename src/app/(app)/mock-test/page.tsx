'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { TestAttempt } from '@/types/database';
import { 
  ShieldCheck, 
  Award, 
  Clock, 
  AlertTriangle, 
  Play, 
  BookOpen, 
  Database,
  ArrowRight,
  ShieldAlert,
  Lock,
  Sparkles
} from 'lucide-react';

const MOCK_SETS = [
  { set: 1, title: 'All-India NTA Full Mock 1', difficulty: 'Moderate', focus: 'AIIMS & JIPMER Standard High-Yield PYQs' },
  { set: 2, title: 'All-India NTA Full Mock 2', difficulty: 'Hard', focus: 'Genetics, Organic Mechanisms & Ray Optics' },
  { set: 3, title: 'All-India NTA Full Mock 3', difficulty: 'Moderate', focus: 'NCERT Statement & Clinical Assertion-Reason' },
  { set: 4, title: 'All-India NTA Full Mock 4', difficulty: 'Balanced', focus: 'Thermodynamics, Plant Physiology & Electrodynamics' },
  { set: 5, title: 'All-India NTA Full Mock 5', difficulty: 'Hard', focus: 'Multi-Step Numerical Problems & Modern Physics' },
  { set: 6, title: 'All-India NTA Full Mock 6', difficulty: 'Moderate', focus: 'Human Physiology & Coordination Compounds' },
  { set: 7, title: 'All-India NTA Full Mock 7', difficulty: 'Balanced', focus: 'Equilibrium, Ecology & Electromagnetic Waves' },
  { set: 8, title: 'All-India NTA Full Mock 8', difficulty: 'Hard', focus: 'Calculus-based Kinematics & Biotechnology' },
  { set: 9, title: 'All-India NTA Full Mock 9', difficulty: 'Moderate', focus: 'Organic Carbonyls & Human Reproduction' },
  { set: 10, title: 'All-India NTA Full Mock 10', difficulty: 'All-India Final', focus: 'Comprehensive 720M National Rank Benchmark' },
];

export default function MockTestSelectorPage() {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [isLoadingAttempts, setIsLoadingAttempts] = useState(true);

  // Assigned Proctored Test States
  const [assignedTest, setAssignedTest] = useState<any | null>(null);
  const [proctoredCountdown, setProctoredCountdown] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    isLive: boolean;
  }>({ hours: 0, minutes: 0, seconds: 0, isLive: false });

  // 10-Second polling for Assigned Proctored Tests
  useEffect(() => {
    if (!user?.id && !user?.email) return;
    async function checkAssignedTests() {
      try {
        const uId = user?.id || '';
        const uEmail = user?.email || '';
        const res = await fetch(`/api/student/assigned-tests?userId=${encodeURIComponent(uId)}&email=${encodeURIComponent(uEmail)}`);
        const json = await res.json();
        if (json.success && json.activeTest) {
          setAssignedTest(json.activeTest);
        } else {
          setAssignedTest(null);
        }
      } catch (e) {}
    }

    checkAssignedTests();
    const interval = setInterval(checkAssignedTests, 10000);
    return () => clearInterval(interval);
  }, [user?.id, user?.email]);

  // Second-by-second countdown for the assigned test
  useEffect(() => {
    if (!assignedTest?.scheduled_start_at) return;

    const updateTestTimer = () => {
      const startMs = new Date(assignedTest.scheduled_start_at).getTime();
      const nowMs = Date.now();
      const diff = startMs - nowMs;

      if (diff <= 0) {
        setProctoredCountdown({ hours: 0, minutes: 0, seconds: 0, isLive: true });
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setProctoredCountdown({ hours: h, minutes: m, seconds: s, isLive: false });
      }
    };

    updateTestTimer();
    const timer = setInterval(updateTestTimer, 1000);
    return () => clearInterval(timer);
  }, [assignedTest]);

  // Fetch real attempts for the student from Supabase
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

      const local = JSON.parse(localStorage.getItem(`neet_attempts_${user.id}`) || '[]');
      setAttempts(local);
      setIsLoadingAttempts(false);
    }

    if (user) {
      loadRealAttempts();
    }
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HIGH VISIBILITY ASSIGNED PROCTORED TEST CARD */}
      {assignedTest && (
        <div className={`rounded-2xl p-6 border shadow-xl transition-all ${
          proctoredCountdown.isLive
            ? 'bg-gradient-to-r from-red-600 via-rose-600 to-indigo-800 text-white border-red-400 ring-4 ring-red-500/25 animate-in fade-in slide-in-from-top-4'
            : 'bg-gradient-to-r from-indigo-950 via-indigo-900 to-purple-950 text-white border-indigo-500/50 shadow-indigo-950/30 animate-in fade-in'
        }`}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
                <ShieldAlert className="w-8 h-8 text-white animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    proctoredCountdown.isLive
                      ? 'bg-white text-red-700 animate-pulse'
                      : 'bg-amber-400 text-black font-extrabold'
                  }`}>
                    {proctoredCountdown.isLive ? '● Live Proctored NEET-UG Test Assigned by Admin' : 'Upcoming Scheduled Proctored Test'}
                  </span>
                  <span className="text-xs text-white/80 font-mono">180 Questions (720 Marks)</span>
                  <span className="text-xs text-white/60">&bull;</span>
                  <span className="text-xs text-white/80">3 Hours Strictly Proctored</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {assignedTest.title}
                </h2>
                <p className="text-xs text-white/85 max-w-2xl leading-relaxed">
                  Admin-triggered examination with mandatory full-screen lockdown, 3-strike tab-switch detection, and automatic mistake notebook logging.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto shrink-0 justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-white/15">
              {!proctoredCountdown.isLive && (
                <div className="text-left md:text-right">
                  <div className="text-[10px] uppercase font-bold text-white/70">Scheduled Start In</div>
                  <div className="font-mono text-base font-extrabold text-amber-300">
                    {proctoredCountdown.hours.toString().padStart(2, '0')}:
                    {proctoredCountdown.minutes.toString().padStart(2, '0')}:
                    {proctoredCountdown.seconds.toString().padStart(2, '0')}
                  </div>
                </div>
              )}

              {proctoredCountdown.isLive ? (
                <Link
                  href={`/proctored-test/${assignedTest.test_id}`}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-neutral-100 text-red-700 font-black text-sm flex items-center justify-center gap-2 shadow-2xl hover:scale-105 active:scale-95 transition-all text-center"
                >
                  <Play className="w-4 h-4 fill-red-700 text-red-700" />
                  <span>Enter 3-Hour Proctored Exam Hall</span>
                </Link>
              ) : (
                <button
                  disabled
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/20 text-white/70 font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed border border-white/20"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Unlocks at {new Date(assignedTest.scheduled_start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-semibold border border-indigo-300 dark:border-indigo-800 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              Mode 3: Proctored NEET UG Exam Engine
            </span>
            <span className="text-xs text-neutral-400">
              10 Full Mock Sets Available
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            Real NTA NEET UG Mock Examination (720 Marks)
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Exact 180 Questions (45 Physics, 45 Chemistry, 45 Botany, 45 Zoology) &bull; Strict 3-Hour Timer &bull; 3-Strike Anti-Cheating Protocol.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs shadow-2xs">
          <div>
            <div className="font-bold text-neutral-900 dark:text-white">Marking Scheme</div>
            <div className="text-neutral-400 text-[11px] font-mono">+4 Correct &bull; -1 Wrong &bull; 0 Unattempted</div>
          </div>
        </div>
      </div>

      {/* Proctoring Warning Card */}
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-amber-900 dark:text-amber-100">
            Mandatory Browser Proctoring Protocol:
          </p>
          <ul className="list-disc list-inside space-y-0.5 text-amber-800 dark:text-amber-300">
            <li>The exam requires mandatory <strong>Fullscreen Mode</strong> throughout the 3 hours.</li>
            <li>Tab switching, window minimization, or app defocusing triggers an immediate strike.</li>
            <li><strong>3-Strike Rule:</strong> On the 3rd violation, the exam auto-terminates immediately and is logged in Supabase.</li>
            <li>Right-click, text selection, copy-pasting, and DevTools inspection are locked.</li>
          </ul>
        </div>
      </div>

      {/* 10 Mock Sets Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          Select Mock Test Set (1 to 10)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MOCK_SETS.map((item) => {
            const attempt = attempts.find(a => a.mock_set_number === item.set);

            return (
              <div
                key={item.set}
                className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                      SET #{item.set}
                    </span>
                    <span className="text-xs text-neutral-400 font-medium">
                      {item.difficulty} Level
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-neutral-900 dark:text-white mt-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {item.focus}
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-xs text-neutral-600 dark:text-neutral-300 font-mono">
                    <span>180 Questions</span>
                    <span>&bull;</span>
                    <span>720 Marks</span>
                    <span>&bull;</span>
                    <span>180 Mins</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                  {attempt ? (
                    <div className="text-xs">
                      <span className="text-neutral-400">Last Score: </span>
                      <strong className="text-emerald-600 dark:text-emerald-400 text-sm">{attempt.score}/720</strong>
                      <span className="text-[10px] text-neutral-400 ml-1">({attempt.accuracy}%)</span>
                    </div>
                  ) : (
                    <span className="text-xs text-neutral-400">Not Attempted Yet</span>
                  )}

                  <Link
                    href={`/mock-test/${item.set}`}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-xs text-white flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    {attempt ? 'Retake Exam' : 'Start Exam'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Past Proctored Attempts Table */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-600" />
          Real Mock Attempt History (Live from Supabase test_attempts)
        </h3>

        {isLoadingAttempts ? (
          <div className="p-8 text-center text-xs text-neutral-400">
            <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading attempt history from Supabase...
          </div>
        ) : attempts.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400 space-y-1">
            <p className="font-semibold text-neutral-700 dark:text-neutral-300">No mock test attempts recorded yet.</p>
            <p>Select any Mock Set above to take your first test under anti-cheating proctoring.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-400 text-[11px] uppercase">
                  <th className="py-2.5 px-3">Set</th>
                  <th className="py-2.5 px-3 text-center">Score (/720)</th>
                  <th className="py-2.5 px-3 text-center">P / C / B / Z</th>
                  <th className="py-2.5 px-3 text-center">Accuracy</th>
                  <th className="py-2.5 px-3 text-center">Violations</th>
                  <th className="py-2.5 px-3 text-center">Submission Status</th>
                  <th className="py-2.5 px-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:border-neutral-800">
                {attempts.map(att => (
                  <tr key={att.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="py-2.5 px-3 font-semibold">Mock Set {att.mock_set_number}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-600">{att.score}</td>
                    <td className="py-2.5 px-3 text-center font-mono text-xs">
                      {att.physics_score} / {att.chemistry_score} / {att.botany_score} / {att.zoology_score}
                    </td>
                    <td className="py-2.5 px-3 text-center">{att.accuracy}%</td>
                    <td className="py-2.5 px-3 text-center font-bold">
                      <span className={att.violation_count > 0 ? 'text-amber-500' : 'text-emerald-500'}>
                        {att.violation_count}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        att.submission_type === 'proctoring_violation' ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' :
                        att.submission_type === 'time_up' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                        'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}>
                        {att.submission_type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right text-neutral-400 text-xs">
                      {new Date(att.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
