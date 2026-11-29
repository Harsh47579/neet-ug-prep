'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { 
  Activity, 
  BookOpen, 
  Zap, 
  Stethoscope, 
  Play, 
  FileText, 
  Bot, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  HelpCircle, 
  Database,
  ArrowRight,
  Sparkles,
  Lock
} from 'lucide-react';

export default function HomePage() {
  const { user, role, isLoading, isSupabaseLive } = useAuth();
  const router = useRouter();

  // If already authenticated, automatically redirect directly to /dashboard or /admin
  useEffect(() => {
    if (!isLoading && user) {
      router.replace(role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [isLoading, user, role, router]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0c0d0e] text-neutral-900 dark:text-neutral-100 flex flex-col justify-between selection:bg-teal-500/20 antialiased">
      
      {/* TOP ACADEMIC PORTAL HEADER */}
      <header className="border-b border-slate-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-teal-700 dark:bg-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-xs group-hover:bg-teal-600 transition-colors">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <span>NEET UG</span>
                <span className="text-teal-700 dark:text-teal-400 font-semibold">CBT Portal</span>
                <span className="hidden sm:inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-neutral-700">
                  Target 2027
                </span>
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-neutral-800/80 border border-slate-200 dark:border-neutral-700/60 font-mono">
              <Database className={`w-3.5 h-3.5 ${isSupabaseLive ? 'text-teal-600 dark:text-teal-400' : 'text-amber-500'}`} />
              <span>{isSupabaseLive ? 'Supabase Live' : 'Local Persistence'}</span>
            </div>

            <ThemeToggle />

            <Link
              href="/login"
              className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-semibold text-xs tracking-wide transition-all shadow-xs flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Student / Admin Login</span>
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12 w-full">
        
        {/* HERO SECTION - Academic, Distraction-Free */}
        <section className="relative overflow-hidden rounded-3xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 shadow-sm p-8 sm:p-12 text-center md:text-left">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-teal-500/5 dark:bg-teal-400/5 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-80 h-80 rounded-full bg-indigo-500/5 dark:bg-indigo-400/5 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/80 text-teal-800 dark:text-teal-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>Standard NTA NEET UG Blueprint &bull; Strict 10-Student Cohort</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              NEET UG 2027 Practice & NTA-Pattern CBT Mock Portal
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl font-normal">
              1,800+ Curated PYQs, Formula & Trick Drills, Clinical Story-Based Questions, and 10 Proctored Full-Length Mock Tests (720 Marks). Designed specifically for focused, zero-lag medical entrance examination preparation.
            </p>

            {/* ONLY Primary CTA Button: Student / Admin Login */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3.5 pt-2">
              <Link
                href="/login"
                prefetch={true}
                className="px-6 py-3.5 rounded-xl bg-teal-700 hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-bold text-sm shadow-sm hover:shadow transition-all flex items-center gap-2"
              >
                <Lock className="w-4 h-4 text-teal-200" />
                <span>Student / Admin Login</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Trust Pill Bar */}
            <div className="pt-4 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>KaTeX 0.16 Math & Chemical Engine</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Zero-Lag Anti-Cheating Proctor</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Supabase SSR Authentication Guard</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 MEANINGFUL NEET ASPIRANT OVERVIEW CARDS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Core Examination Modules
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Four targeted preparation engines calibrated to NTA exam requirements (Authentication Required)
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider hidden sm:inline">
              Cohort Protected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1: Formula Drills */}
            <Link
              href="/login?redirectedFrom=/practice/formula"
              className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 hover:border-teal-500 dark:hover:border-teal-500 transition-all shadow-xs group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center font-bold">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                  Formula & Short-Trick Drills
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                  Chapter-wise Physics & Chemistry rapid practice with instant formula reveals, mnemonics, and numerical shortcuts.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between text-xs font-semibold text-amber-600 dark:text-amber-400">
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Sign In to Practice
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 2: Story & Clinical Cases */}
            <Link
              href="/login?redirectedFrom=/practice/story"
              className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 hover:border-teal-500 dark:hover:border-teal-500 transition-all shadow-xs group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center font-bold">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                  NCERT Story & Clinical Cases
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                  Assertion-Reason, statement-based, and scenario questions with step-by-step diagnostic solutions and NCERT citations.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Sign In to Solve
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 3: 10 Proctored Mock Tests */}
            <Link
              href="/login?redirectedFrom=/mock-test"
              className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 hover:border-teal-500 dark:hover:border-teal-500 transition-all shadow-xs group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800/60 flex items-center justify-center font-bold">
                  <Play className="w-5 h-5 fill-teal-700 dark:fill-teal-400" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                  10 Full-Length Mock Exams
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                  Exact 180-question NTA pattern (45 Physics, 45 Chemistry, 45 Botany, 45 Zoology | +4/-1 marking | 3-Hour strict timer).
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between text-xs font-semibold text-teal-700 dark:text-teal-400">
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Sign In to Attempt
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 4: Cheatsheets & AI Tutor */}
            <Link
              href="/login?redirectedFrom=/cheatsheets"
              className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 hover:border-teal-500 dark:hover:border-teal-500 transition-all shadow-xs group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/60 flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                  Cheatsheets & AI Tutor
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                  65+ high-yield cards (Reagents, Named Reactions, VSEPR, Mechanics, Meiosis) & Gemini 2.5 Flash Doubt Tutor.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-neutral-800/80 flex items-center justify-between text-xs font-semibold text-purple-600 dark:text-purple-400">
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Sign In to Revise
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </section>

        {/* 10-SET CBT MOCK SCHEDULE OVERVIEW */}
        <section className="p-6 sm:p-8 rounded-3xl bg-slate-100/80 dark:bg-neutral-850/60 border border-slate-200 dark:border-neutral-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                Full-Length Proctored Schedule
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                10 Authentic NTA NEET UG Mock Sets (720 Marks)
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 bg-white dark:bg-neutral-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-neutral-700">
              180 Qs &bull; 180 Mins &bull; +4/-1
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
              <div
                key={num}
                className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700/80 text-center space-y-1 shadow-2xs"
              >
                <div className="text-[10px] uppercase font-bold text-slate-400">Set {num}</div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {num <= 8 ? 'NTA Standard' : 'Grand Finale'}
                </div>
                <div className="text-[10px] text-teal-700 dark:text-teal-400 font-semibold flex items-center justify-center gap-1">
                  <Lock className="w-2.5 h-2.5" />
                  <span>Cohort Locked</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 dark:border-neutral-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-neutral-900">
        <p>NEET UG 2027 Medical Entrance Computer-Based Test (CBT) Preparation System.</p>
        <p className="mt-1 text-[11px] text-slate-400">Strictly adheres to the latest National Medical Commission (NMC) core syllabus.</p>
      </footer>
    </div>
  );
}
